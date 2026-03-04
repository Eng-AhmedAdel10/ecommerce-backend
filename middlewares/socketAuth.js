import jwt from "jsonwebtoken";
import User from "../models/user.js";

export const socketAuth = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) return next(new Error("Unauthorized"));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("_is role");

    if (!user || user.role !== "admin") return next(new Error("Forbidden"));

    socket.user = user;

    const timeLeft = decoded.exp * 1000 - Date.now();

    if (timeLeft <= 0) return next(new Error("token expired"));

    socket.expTimer = setTimeout(() => {
      socket.emit("auth_error", { error: "token expired" });
      socket.disconnect(true);
    }, timeLeft);

    next();
  } catch (error) {
    next(new Error("Invalid token"));
  }
};
