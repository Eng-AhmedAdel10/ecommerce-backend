import { Router } from "express";
import {
  login,
  register,
  forgotPassword,
  resetPassword,
} from "../controllers/user.js";
import uploadProfile from "../middlewares/uploadProfile.js";

const router = Router();

router.post("/login", login);

router.post("/register", uploadProfile.single("profileImage"), register);

router.post("/forgot-password", forgotPassword);

router.post("/reset-password", resetPassword);

export default router;
