import { Router } from "express";
import { createOrder, getOrders, updateOrderStatus } from "../controllers/orderController.js";
import { authenticate, requireRole } from "../middleware/authenticate.js";

const router = Router();

router.get("/", authenticate, getOrders);
router.post("/", authenticate, requireRole("student"), createOrder);
router.patch("/:id/status", authenticate, requireRole("admin"), updateOrderStatus);

export default router;