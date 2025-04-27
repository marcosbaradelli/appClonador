// src/services/jsService.js
const path = require("path");
const fs = require("fs");
const processAll = require("../scripts/processVideos"); // export { process: processAll }

exports.process = async (io, socketId) => {
  const scriptsDir = path.resolve(__dirname, "..", "scripts");
  const videosDir = path.join(scriptsDir, "videos");
  const jsonPath = path.join(scriptsDir, "resultado_deteccao.json");
  const layoutCoordsPath = path.join(scriptsDir, "layout_coords.json");
  const layoutPath = path.join(scriptsDir, "layout.mp4");
  const outputDir = path.join(scriptsDir, "output");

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
