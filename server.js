import "./config/env.js";
import express from "express";
import cors from "cors";
import { connectdb } from "./config/db.js";
import users from "./routes/users.js";
import path from "path";
import { fileURLToPath } from "url";
import profile from "./routes/profile.js";
import adminProduct from "./routes/adminProduct.js";
import publicProduct from "./routes/publicProduct.js";
import category from "./routes/category.js";
import cart from "./routes/cart.js";
import cookieParser from "cookie-parser";
import { visitor } from "./middlewares/visitor.js";
import order from "./routes/order.js";
import http from "http";
import { initIo } from "./socket.js";
import banner from "./routes/banner.js";
import announcements from "./routes/announcements.js";

const app = express();
app.use(express.json());

app.use(cookieParser());

app.use(cors());

const server = http.createServer(app);
initIo(server);

const __fileName = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__fileName);
app.use(express.static(__dirname));

app.use(visitor);
app.use("/api/v1", users);
app.use("/api/v1", profile);
app.use("/api/v1/admin", adminProduct);
app.use("/api/v1/products", publicProduct);
app.use("/api/v1/category", category);
app.use("/api/v1/cart", cart);
app.use("/api/v1/orders", order);
app.use("/api/v1/banners", banner);

connectdb();

const port = process.env.PORT || 5000;

server.listen(port, () => {
  console.log(`server running on ${port}`);
});
