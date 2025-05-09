const fs = require("fs");
const path = require("path");

exports.listVideos = (req, res) => {
  const videosDir = path.join(
    __dirname,
    "..",
    "users-files",
    req.user.id.toString(),
    "videos"
  );

  fs.readdir(videosDir, (err, files) => {
    if (err) {
      console.error("Erro ao ler diretório de vídeos:", err);
      return res.status(500).json({ error: "Não foi possível listar vídeos" });
    }

    // filtra só extensões de vídeo comuns
    const videoFiles = files.filter((f) => /\.(mp4|mov|avi|mkv)$/i.test(f));

    const videos = videoFiles.map((file) => {
      const filePath = path.join(videosDir, file);
      const stats = fs.statSync(filePath);

      return {
        name: file,
        url: `${req.protocol}://${req.get(
          "host"
        )}/videos/files/${encodeURIComponent(file)}`,
        size: stats.size,
        createdAt: stats.birthtime,
      };
    });

    res.json(videos);
  });
};
