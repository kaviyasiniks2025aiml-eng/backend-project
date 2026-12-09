import mongoose from "mongoose";
import Food from "../models/Food.js";
import Order from "../models/Order.js";

export async function createOrder(req, res) {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Choose at least one menu item" });
    }

    const orderItems = [];
    for (const item of items) {
      if (!item || !mongoose.isValidObjectId(item.foodId)) {
        return res.status(400).json({ message: "Invalid food item" });
      }
      const food = await Food.findById(item.foodId);
      if (!food || !food.available) {
        return res.status(400).json({ message: "One of the selected foods is unavailable" });
      }
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        return res.status(400).json({ message: "Quantity must be between 1 and 50" });
      }
      orderItems.push({ foodId: food._id, name: food.name, price: food.price, quantity });
    }
    const totalAmount = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({
      userId: req.user._id,
      studentName: req.user.name,
      studentEmail: req.user.email,
      items: orderItems,
      totalAmount,
    });
    req.app.get("io").emit("order:new", order);
    res.status(201).json(order);
  } catch (error) {
    console.error("Could not place order:", error.message);
    res.status(500).json({ message: "Could not place order" });
  }
}

export async function getOrders(req, res) {
  try {
    const filter = req.user.role === "admin" ? {} : { userId: req.user._id };
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error("Could not load orders:", error.message);
    res.status(500).json({ message: "Could not load orders" });
  }
}

export async function updateOrderStatus(req, res) {
  try {
    const allowed = [
      "Placed",
      "Accepted",
      "Preparing",
      "Ready for Pickup",
      "Completed",
      "Cancelled",
    ];
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid order ID" });
    }
    if (!allowed.includes(req.body.status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found" });
    req.app.get("io").emit("order:updated", order);
    res.json(order);
  } catch (error) {
    console.error("Could not update order:", error.message);
    res.status(500).json({ message: "Could not update order" });
  }
}