exports.upload = (req, res) => {
  const files = req.files.map((f) => ({
    originalName: f.originalname,
    savedName: f.filename,
    path: f.path,
  }));
  res.json({ uploaded: files });
};
