import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/profile.js";
import { requireAuth } from "../middlewares/requireAuth.js";
import uploadProfileImage from "../middlewares/uploadProfileImage.js";

const router = Router();

router.get("/profile", requireAuth, getProfile);
router.put("/profile", uploadProfileImage, updateProfile);

export default router;
