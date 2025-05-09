// src/services/jsService.js
const path = require("path");
const fs = require("fs");
const processAll = require("../scripts/processVideos"); // export { process: processAll }

exports.process = async (io, socketId, baseDir) => {
  const videosDir = path.join(baseDir, "videos");
  const jsonPath = path.join(baseDir, "resultado_deteccao.json");
  const layoutCoordsPath = path.join(baseDir, "layout_coords.json");
  const layoutPath = path.join(baseDir, "layout.mp4");
  const outputDir = path.join(baseDir, "output");

  console.log("jsService vai rodar processAll com:", {
    videosDir,
    jsonPath,
    layoutCoordsPath,
    layoutPath,
    outputDir,
  });

  await processAll(
    videosDir,
    jsonPath,
    layoutCoordsPath,
    layoutPath,
    outputDir,
    io,
    socketId
  );

  return fs.readdirSync(outputDir);
};
