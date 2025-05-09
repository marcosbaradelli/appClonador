const layoutPython = require("../services/layoutPython");

exports.processLayout = async (req, res) => {
  const file = req.file;

  if (!file) {
    return res.status(400).json({ error: "Nenhum arquivo enviado" });
  }

  await layoutPython.runDetectionLayout(req.user.id.toString());

  res.json({
    originalName: file.originalname,
    savedName: file.filename,
    path: file.path,
  });
};
