import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import { adminOnly } from "../middlewares/adminOnly.js";
import uploadProduct from "../middlewares/uploadProduct.js";
import { uploadErrorHandler } from "../middlewares/uploadErrorHandler.js";
import { createProduct } from "../controllers/product.js";
import { updateProduct } from "../controllers/product.js";
import { deleteProduct } from "../controllers/product.js";
import { getProductsAdmin } from "../controllers/product.js";

const router = Router();

router.get("/", requireAuth, adminOnly, getProductsAdmin);
router.post(
  "/",
  requireAuth,
  adminOnly,
  uploadProduct.array("images", 5),
  uploadErrorHandler,
  createProduct
);
router.put(
  "/:id",
  requireAuth,
  adminOnly,
  uploadProduct.array("images", 5),
  uploadErrorHandler,
  updateProduct
);
router.delete(
  "/:id",
  requireAuth,
  adminOnly,
  uploadProduct.array("images", 5),
  uploadErrorHandler,
  deleteProduct
);

export default router;
