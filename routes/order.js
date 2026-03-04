import { Router } from "express";
import { optionalAuth } from "../middlewares/optionalAuth.js";
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAdminOrder,
  trackOrder,
  updateOrderStatus,
} from "../controllers/order.js";
import { requireAuth } from "../middlewares/requireAuth.js";
import { adminOnly } from "../middlewares/adminOnly.js";

const router = Router();

router.route("/track").get(trackOrder).post(trackOrder);
router.post("/", optionalAuth, createOrder);
router.get("/my", requireAuth, getMyOrders);
router.get("/", requireAuth, adminOnly, getAdminOrder);
router.post("/:id/status", requireAuth, adminOnly, updateOrderStatus);
router.get("/:id", requireAuth, getOrderById);

export default router;
