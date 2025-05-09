const fs = require("fs");
const path = require("path");
const archiver = require("archiver");

function clearDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) return;

  for (const entry of fs.readdirSync(dirPath)) {
    const fullPath = path.join(dirPath, entry);
    const stat = fs.lstatSync(fullPath);

    if (stat.isDirectory()) {
      clearDirectory(fullPath);
      fs.rmdirSync(fullPath);
    } else {
      fs.unlinkSync(fullPath);
    }
  }
}

function videoDownloadController(req, res) {
  const folderPath = path.resolve(
    __dirname,
    "..",
    "users-files",
    req.user.id.toString(),
    "output"
  );

  res.setHeader("Content-Type", "application/zip");
  res.setHeader("Content-Disposition", "attachment; filename=videos.zip");

  const archive = archiver("zip", { zlib: { level: 9 } });
  archive.on("error", (err) => {
    console.error("Erro no Archiver:", err);
    res.status(500).send({ error: "Falha ao compactar vídeos." });
  });

  archive.pipe(res);

  fs.readdirSync(folderPath).forEach((file) => {
    const filePath = path.join(folderPath, file);
    if (fs.statSync(filePath).isFile()) {
      archive.file(filePath, { name: file });
    }
  });

  archive.finalize();

  res.on("finish", () => {
    try {
      clearDirectory(
        path.resolve(
          __dirname,
          "..",
          "users-files",
          req.user.id.toString(),
          "output"
        )
      );
      clearDirectory(
        path.resolve(
          __dirname,
          "..",
          "users-files",
          req.user.id.toString(),
          "videos"
        )
      );
      clearDirectory(
        path.resolve(
          __dirname,
          "..",
          "users-files",
          req.user.id.toString(),
          "temp"
        )
      );
      console.log("Pastas scripts/videos, output e temp limpas.");
    } catch (cleanErr) {
      console.error("Erro ao limpar pastas:", cleanErr);
    }
  });
}

module.exports = { videoDownloadController };
