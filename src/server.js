// src/app.js (ou server.js)
require("dotenv").config();
require("./database/db");
const path = require("path");
const fs = require("fs");
const upload = require("./config/multer");
const layoutUpload = require("./config/layoutMulter");
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const verifyMasterToken = require("./middlewares/verifyMasterToken");
const verifyToken = require("./middlewares/verifyToken");

const videoUploadCtrl = require("./controllers/videoUpload");
const videoProcessCtrl = require("./controllers/videoProcess");
const videoListCtrl = require("./controllers/videoList");
const layoutCtrl = require("./controllers/layoutController");
const videoDownloadCtrl = require("./controllers/videoDownloadController");
const authCtrl = require("./controllers/authController");
const createUserCtrl = require("./controllers/createUserController");
const deleteUserCtrl = require("./controllers/deleteUserController");
const updateUserCtrl = require("./controllers/updateUserController");

const app = express();

const corsOptions = {
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

app.use(cors(corsOptions));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// expõe o io para dentro dos controllers
app.set("io", io);

// suas rotas normais
app.post("/auth", express.json(), authCtrl.login);

app.post(
  "/users",
  verifyMasterToken,
  express.json(),
  createUserCtrl.criarUsuario
);
app.delete(
  "/users/:id",
  verifyMasterToken,
  express.json(),
  deleteUserCtrl.deleteUser
);
app.put(
  "/users/:id",
  verifyMasterToken,
  express.json(),
  updateUserCtrl.atualizarUsuario
);

app.post(
  "/upload",
  verifyToken,
  upload.array("videos"),
  videoUploadCtrl.upload
);
app.post("/process", verifyToken, express.json(), videoProcessCtrl.process);
app.post(
  "/layout",
  verifyToken,
  layoutUpload.single("layout"),
  layoutCtrl.processLayout
);

app.get("/list-videos", verifyToken, express.json(), videoListCtrl.listVideos);
app.get(
  "/download-videos",
  verifyToken,
  videoDownloadCtrl.videoDownloadController
);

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
