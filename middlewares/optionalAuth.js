import jwt from "jsonwebtoken";
import User from "../models/user.js";

export const optionalAuth = async (req, res, next) => {
  const { authorization } = req.headers;

  if (!authorization?.startsWith("Bearer ")) {
    req.userId = null;
    return next();
  }

  const token = authorization.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log(token);

    const user = await User.findById(decoded.id).select("_id");

    req.userId = user?._id || null;

    next();
  } catch (error) {
    console.log(error);
    req.userId = null;
    next();
  }
};
