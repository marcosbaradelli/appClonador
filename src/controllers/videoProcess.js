const pythonService = require("../services/pythonService");
const jsService = require("../services/jsService");

exports.process = async (req, res) => {
  const io = req.app.get("io");
  const { socketId } = req.body;
  res.json({ success: true });

  try {
    await pythonService.runDetection();
    const result = await jsService.process(io, socketId);

    io.to(socketId).emit("processComplete", {
      success: true,
      output: result,
    });
  } catch (err) {
    io.to(socketId).emit("processComplete", {
      success: false,
      error: err.message,
    });
  }
};
