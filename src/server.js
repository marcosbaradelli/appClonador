// src/app.js (ou server.js)
require("dotenv").config();
const path = require("path");
const fs = require("fs");
const upload = require("./config/multer");
const layoutUpload = require("./config/layoutMulter");
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const videoUploadCtrl = require("./controllers/videoUpload");
const videoProcessCtrl = require("./controllers/videoProcess");
const videoListCtrl = require("./controllers/videoList");
const layoutCtrl = require("./controllers/layoutController");
const videoDownloadCtrl = require("./controllers/videoDownloadController");

const app = express();

app.use(
  cors({
    origin: "*", // ou coloque a URL do seu front, ex: http://localhost:5173
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
    credentials: true,
  })
);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

// expõe o io para dentro dos controllers
app.set("io", io);

// suas rotas normais
app.post("/upload", upload.array("videos"), videoUploadCtrl.upload);
app.post("/process", express.json(), videoProcessCtrl.process);
app.post("/layout", layoutUpload.single("layout"), layoutCtrl.processLayout);

app.get("/list-videos", express.json(), videoListCtrl.listVideos);
app.get("/download-videos", videoDownloadCtrl.videoDownloadController);

// quando um cliente conecta, opcionalmente logue
io.on("connection", (socket) => {
  console.log(`Socket conectado: ${socket.id}`);
  socket.on("disconnect", () =>
    console.log(`Socket desconectou: ${socket.id}`)
  );
});

server.listen(process.env.PORT, () =>
  console.log(`Server rodando na porta ${process.env.PORT}`)
);
