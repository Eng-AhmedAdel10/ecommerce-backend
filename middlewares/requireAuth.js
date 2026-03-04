import jwt from "jsonwebtoken";
import User from "../models/user.js";

export const requireAuth = async (req, res, next) => {
  const { authorization } = req.headers;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(400).json({
      error: "Not Authorized",
      success: false,
    });
  }

  const token = authorization.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("_id role");

    if (!user) {
      return res.status(401).json({
        error: "User not authorized",
      });
    }

    req.userId = user._id;
    req.role = user.role;
    next();
  } catch (error) {
    return res.status(401).json({
      error: "Invalid Or Expired Token",
    });
  }
};
