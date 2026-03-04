import { Server } from "socket.io";
import { socketAuth } from "./middlewares/socketAuth.js";

let io;

export const initIo = (server) => {
  io = new Server(server, {
    cors: {
      origin: "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });

  io.use(socketAuth);

  io.on("connection", (socket) => {
    console.log("Admin connected:", socket.id);

    socket.join("admins");

    socket.on("disconnect", () => {
      clearTimeout(socket.expTimer);
      console.log("Admin disconnected:", socket.id);
    });
  });
};

export const getIo = () => {
  if (!io) throw new Error("Socket.io has not been initialized!");

  return io;
};
