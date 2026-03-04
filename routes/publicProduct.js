import { Router } from "express";
import { getProductsPublic, getHomeProducts } from "../controllers/product.js";

const router = Router();

router.get("/", getProductsPublic);
router.get("/home", getHomeProducts);

export default router;
