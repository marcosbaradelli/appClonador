const { spawn } = require("child_process");
const path = require("path");

exports.runDetection = (userId) => {
  const baseDir = path.resolve(__dirname, "..", "users-files", userId);
  const inputDir = path.join(baseDir, "videos");
  const outputFile = path.join(baseDir, "resultado_deteccao.json");

  return new Promise((resolve, reject) => {
    const py = spawn(process.env.PYTHON_PATH || "python", [
      path.resolve(__dirname, "../scripts/detectar_video_central.py"),
      "--input",
      inputDir,
      "--output",
      outputFile,
    ]);
    py.stdout.on("data", (d) => console.log("[PY]", d.toString()));
    py.stderr.on("data", (d) => console.error("[PY ERR]", d.toString()));
    py.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Python process exited with code ${code}`));
    });
  });
};
