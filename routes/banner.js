import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import { adminOnly } from "../middlewares/adminOnly.js";
import uploadBanner from "../middlewares/uploadBanner.js";
import { uploadErrorHandler } from "../middlewares/uploadErrorHandler.js";
import {
  createBanner,
  getActiveBanners,
  updateBanner,
  deleteBanner,
  getAllBanners,
  getSingleBanner,
} from "../controllers/banner.js";

const router = Router();

router.post(
  "/",
  requireAuth,
  adminOnly,
  uploadBanner.array("image", 1),
  uploadErrorHandler,
  createBanner
);

router.get("/active", getActiveBanners);

router.patch(
  "/:id",
  requireAuth,
  adminOnly,
  uploadBanner.single("image"),
  updateBanner
);

router.delete("/:id", requireAuth, adminOnly, deleteBanner);
router.get("/", requireAuth, adminOnly, getAllBanners);
router.get("/:id", requireAuth, adminOnly, getSingleBanner);

export default router;
