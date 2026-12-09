import { Router } from "express";
import { getFoods, createFood, updateFood, deleteFood } from "../controllers/foodController.js";
import { authenticate, requireRole } from "../middleware/authenticate.js";

const router = Router();

router.get("/", getFoods);
router.post("/", authenticate, requireRole("admin"), createFood);
router.put("/:id", authenticate, requireRole("admin"), updateFood);
router.delete("/:id", authenticate, requireRole("admin"), deleteFood);

export default router;