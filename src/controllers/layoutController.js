const layoutPython = require("../services/layoutPython");

exports.processLayout = async (req, res) => {
  const file = req.file;

  if (!file) {
    return res.status(400).json({ error: "Nenhum arquivo enviado" });
  }

  await layoutPython.runDetectionLayout();

  res.json({
    originalName: file.originalname,
    savedName: file.filename,
    path: file.path,
  });
};
