const path = require("path");
const pythonService = require("../services/pythonService");
const jsService = require("../services/jsService");

exports.process = async (req, res) => {
  const io = req.app.get("io");
  const { socketId } = req.body;
  res.json({ success: true });

  try {
    await pythonService.runDetection(req.user.id.toString());

    const baseDir = path.resolve(
      __dirname,
      "..",
      "users-files",
      req.user.id.toString()
    );

    const result = await jsService.process(io, socketId, baseDir);

    io.to(socketId).emit("processComplete", {
      success: true,
      output: result,
    });
  } catch (err) {
    console.error("Error during processing:", err);
    io.to(socketId).emit("processComplete", {
      success: false,
      error: err.message,
    });
  }
};
