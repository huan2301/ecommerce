import express from "express";
import { createOrder, getMyOrders, getOrderById, cancelOrder } from "../controllers/orderController.js";

const router = express.Router();
router.post("/", createOrder);
router.get("/", getMyOrders);
router.get("/:id", getOrderById);
router.patch("/:id/cancel", cancelOrder);
export default router;