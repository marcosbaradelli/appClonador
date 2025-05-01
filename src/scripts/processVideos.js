// processVideos.js
const fs = require("fs");
const path = require("path");
const ffmpeg = require("fluent-ffmpeg");

// FFmpeg e ffprobe via npm
const ffmpegPath = require("ffmpeg-static");
const ffprobePath = require("ffprobe-static").path;
ffmpeg.setFfmpegPath(ffmpegPath);
ffmpeg.setFfprobePath(ffprobePath);

async function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

async function processAll(
  videosDir,
  jsonPath,
  layoutCoordsPath,
  layoutPath,
  outputDir,
  io,
  socketId
) {
  const det = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  const layoutCoords = JSON.parse(fs.readFileSync(layoutCoordsPath, "utf8"));
  const files = fs
    .readdirSync(videosDir)
    .filter((f) => f.toLowerCase().endsWith(".mp4"));

  const tempDir = path.join(__dirname, "temp");
  await ensureDir(tempDir);
  await ensureDir(outputDir);

  const { x: lx, y: ly, width: lw, height: lh } = layoutCoords;
  console.log(
    `→ Retângulo verde no layout: x=${lx}, y=${ly}, w=${lw}, h=${lh}\n`
  );

  for (const fname of files) {
    const coords = det[fname];
    if (!coords) {
      console.warn(`⚠️ sem coords para ${fname}, pulando`);
      continue;
    }

    const cropW = coords.width - 10;
    const cropH = coords.height - 15;
    const cropX = coords.x + 5;
    const cropY = coords.y + 10;

    console.log(
      `→ ${fname}: crop(${cropX},${cropY},${cropW},${cropH}) → scale(${lw}×${lh}) → borda preta`
    );

    const inVid = path.join(videosDir, fname);
    const tempVid = path.join(tempDir, fname);
    const outVid = path.join(outputDir, fname);

    try {
      // Step 1: crop + scale + border, keep audio
      await new Promise((res, rej) => {
        ffmpeg(inVid)
          .videoFilters([
            `crop=${cropW}:${cropH}:${cropX}:${cropY}`,
            `scale=${lw}:${lh}`,
            `drawbox=0:0:${lw}:${lh}:black:5`,
          ])
          .outputOptions([
            "-c:v libx264",
            "-crf 23",
            "-preset medium",
            "-c:a copy",
          ])
          .on("start", (cmd) => console.log("  ", cmd))
          .on("error", (_, __, stderr) => rej(new Error(stderr.trim())))
          .on("end", () => {
            console.log("  ✔ temp gerado com áudio e borda");
            res();
          })
          .save(tempVid);
      });

      // Step 2: overlay tempVid on layout, keep temp audio
      console.log(`→ overlay em layout.mp4 na posição (${lx},${ly})`);
      await new Promise((res, rej) => {
        ffmpeg()
          .input(layoutPath)
          .input(tempVid)
          .complexFilter([
            {
              filter: "overlay",
              options: { x: lx, y: ly },
              inputs: ["0:v", "1:v"],
              outputs: ["vout"],
            },
          ])
          .outputOptions([
            "-map",
            "[vout]",
            "-map",
            "1:a?",
            "-c:v",
            "libx264",
            "-c:a",
            "copy",
            "-crf",
            "23",
            "-preset",
            "medium",
            "-y",
          ])
          .on("start", (cmd) => console.log("  ", cmd))
          .on("error", (_, __, stderr) => rej(new Error(stderr.trim())))
          .on("end", () => {
            console.log(`  ✔ ${fname} finalizado com áudio e borda`);

            if (io && socketId) {
              io.to(socketId).emit("videoProcessed", {
                filename: fname,
                message: "Vídeo processado",
              });
            }
            res();
          })
          .save(outVid);
      });
    } catch (err) {
      console.error(`❌ Erro processando ${fname}: ${err.message}`);
      if (io && socketId) {
        io.to(socketId).emit("videoError", {
          filename: fname,
          error: err.message,
        });
      }

      continue;
    }
  }

  console.log(
    "✨ Todos os vídeos foram processados com áudio preservado e borda preta."
  );
}

if (require.main === module) {
  const [, , videosDir, jsonPath, layoutCoordsPath, layoutPath, outputDir] =
    process.argv;
  if (
    !videosDir ||
    !jsonPath ||
    !layoutCoordsPath ||
    !layoutPath ||
    !outputDir
  ) {
    console.error(
      "Uso: node processVideos.js <videosDir> <resultado.json> <layout_coords.json> <layout.mp4> <outputDir>"
    );
    process.exit(1);
  }
  processAll(
    videosDir,
    jsonPath,
    layoutCoordsPath,
    layoutPath,
    outputDir
  ).catch((err) => console.error(err));
}

module.exports = processAll;
