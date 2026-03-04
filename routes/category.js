import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import { adminOnly } from "../middlewares/adminOnly.js";
import { createCategory } from "../controllers/category.js";
import { updateCategory } from "../controllers/category.js";
import { deleteCategory } from "../controllers/category.js";
import { getCategory } from "../controllers/category.js";

const router = Router();

router.get("/", getCategory);
router.post("/", requireAuth, adminOnly, createCategory);
router.put("/:id", requireAuth, adminOnly, updateCategory);
router.delete("/:id", requireAuth, adminOnly, deleteCategory);

export default router;
