// src/config/multer.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const baseDir = path.resolve(__dirname, "../users-files");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const userDir = path.resolve(baseDir, req.user.id.toString());

    fs.mkdirSync(userDir, { recursive: true });
    cb(null, userDir);
  },
  filename: (req, file, cb) => {
    cb(null, "layout.mp4");
  },
});

module.exports = multer({ storage });
