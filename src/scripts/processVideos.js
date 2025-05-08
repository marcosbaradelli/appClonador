// processVideosOptimized.js
const fs = require("fs");
const path = require("path");
const ffmpeg = require("fluent-ffmpeg");
const os = require("os");

// FFmpeg e ffprobe via npm
const ffmpegPath = require("ffmpeg-static");
const ffprobePath = require("ffprobe-static").path;
ffmpeg.setFfmpegPath(ffmpegPath);
ffmpeg.setFfprobePath(ffprobePath);

// Ensure directory exists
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
  // Dynamic import for p-limit (ESM) inside async function
  const { default: pLimit } = await import("p-limit");

  const det = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  const layoutCoords = JSON.parse(fs.readFileSync(layoutCoordsPath, "utf8"));
  const files = fs
    .readdirSync(videosDir)
    .filter((f) => f.toLowerCase().endsWith(".mp4"));

  await ensureDir(outputDir);

  const { x: lx, y: ly, width: lw, height: lh } = layoutCoords;
  console.log(`→ Layout area: x=${lx}, y=${ly}, w=${lw}, h=${lh}`);

  // Determine concurrency based on CPU cores
  const concurrency = Math.max(os.cpus().length - 1, 1);
  const limit = pLimit(concurrency);

  // Process videos in parallel with controlled concurrency
  await Promise.all(
    files.map((fname) =>
      limit(async () => {
        const coords = det[fname];
        if (!coords) {
          console.warn(`⚠️ sem coords para ${fname}, pulando`);
          return;
        }

        const cropW = coords.width - 10;
        const cropH = coords.height - 15;
        const cropX = coords.x + 5;
        const cropY = coords.y + 10;

        console.log(
          `→ ${fname}: crop(${cropX},${cropY},${cropW},${cropH}) → scale(${lw}×${lh}) → border → overlay`
        );

        const inVid = path.join(videosDir, fname);
        const outVid = path.join(outputDir, fname);

        try {
          // Single-pass: crop, scale, border, overlay, keep audio
          await new Promise((resolve, reject) => {
            ffmpeg(layoutPath)
              .input(inVid)
              .complexFilter([
                {
                  filter: "crop",
                  options: `${cropW}:${cropH}:${cropX}:${cropY}`,
                  inputs: "1:v",
                  outputs: "cropout",
                },
                {
                  filter: "scale",
                  options: `${lw}:${lh}`,
                  inputs: "cropout",
                  outputs: "scaleout",
                },
                {
                  filter: "drawbox",
                  options: `0:0:${lw}:${lh}:black:5`,
                  inputs: "scaleout",
                  outputs: "boxed",
                },
                {
                  filter: "overlay",
                  options: { x: lx, y: ly },
                  inputs: ["0:v", "boxed"],
                  outputs: "vout",
                },
              ])
              .outputOptions([
                "-map",
                "[vout]", // use filtered video
                "-map",
                "1:a?", // map audio from second input if present
                "-c:v libx264",
                "-preset ultrafast", // faster encoding
                "-crf 28", // reduce quality slightly for speed
                "-threads 0", // let ffmpeg decide threads
                "-c:a copy",
                "-y",
              ])
              .on("start", (cmd) => console.log("  ", cmd))
              .on("error", (_, __, stderr) => reject(new Error(stderr.trim())))
              .on("end", () => {
                console.log(`  ✔ ${fname} concluído`);
                if (io && socketId) {
                  io.to(socketId).emit("videoProcessed", {
                    filename: fname,
                    message: "Vídeo processado",
                  });
                }
                resolve();
              })
              .save(outVid);
          });
        } catch (err) {
          console.error(`❌ Erro processando ${fname}: ${err.message}`);

          if (fs.existsSync(outVid)) {
            try {
              fs.unlinkSync(outVid);
              console.log(`Arquivo ${outVid} removido após o erro.`);
            } catch (unlinkErr) {
              console.error(
                `Falha ao remover arquivo ${outVid}: ${unlinkErr.message}`
              );
            }
          }

          if (io && socketId) {
            io.to(socketId).emit("videoError", {
              filename: fname,
              error: err.message,
            });
          }
        }
      })
    )
  );

  console.log(
    "✨ Todos os vídeos foram processados com áudio preservado e borda preta em paralelo."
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
      "Uso: node processVideosOptimized.js <videosDir> <resultado.json> <layout_coords.json> <layout.mp4> <outputDir>"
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
