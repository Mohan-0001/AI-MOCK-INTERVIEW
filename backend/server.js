import 'dotenv/config';
import express from "express";
import http from "http";
import { Server } from "socket.io";
import { startLiveSession } from "./liveSession.js";

console.log("GEMINI_API_KEY:", process.env.GEMINI_API_KEY);
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

io.on("connection", async (socket) => {
  console.log("Client connected");
  startLiveSession(socket);
});

const port = process.env.PORT || 3001;
server.listen(port, () => {
  console.log("Server running on port", port);
});
