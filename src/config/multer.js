// src/config/multer.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadBaseDir = path.resolve(__dirname, "../users-files");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.resolve(
      uploadBaseDir,
      req.user.id.toString(),
      "videos"
    );

    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + path.extname(file.originalname);
    cb(null, unique);
  },
});

module.exports = multer({ storage });
