import { Router } from "express";
import { addToCart } from "../controllers/cart.js";
import { getCart } from "../controllers/cart.js";
import { optionalAuth } from "../middlewares/optionalAuth.js";

const router = Router();

router.post("/", optionalAuth, addToCart);
router.get("/", optionalAuth, getCart);

export default router;
