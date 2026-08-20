import express from "express";
import { getCart, addToCart, updateCartItem, clearCart } from "../controllers/cartController.js";

const router = express.Router();
router.get("/", getCart);
router.post("/", addToCart);
router.put("/", updateCartItem);
router.delete("/", clearCart);
export default router;