import mongoose from "mongoose";
import Food from "../models/Food.js";

export async function getFoods(req, res) {
  try {
    const foods = await Food.find().sort({ createdAt: -1 });
    res.json(foods);
  } catch (error) {
    console.error("Could not load foods:", error.message);
    res.status(500).json({ message: "Could not load foods" });
  }
}

export async function createFood(req, res) {
  try {
    const { name, price, description, category, image, available } = req.body;
    if (typeof name !== "string" || !name.trim() || price === undefined) {
      return res.status(400).json({ message: "name and price are required" });
    }
    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({ message: "price must be a non-negative number" });
    }
    const food = await Food.create({
      name: name.trim(),
      price: parsedPrice,
      description,
      category,
      image,
      available,
    });
    res.status(201).json(food);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

export async function updateFood(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid food ID" });
    }
    const allowedFields = ["name", "price", "description", "category", "image", "available"];
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => allowedFields.includes(key))
    );
    if (updates.price !== undefined) {
      updates.price = Number(updates.price);
      if (!Number.isFinite(updates.price) || updates.price < 0) {
        return res.status(400).json({ message: "price must be a non-negative number" });
      }
    }
    const food = await Food.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!food) return res.status(404).json({ message: "Food not found" });
    res.json(food);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

export async function deleteFood(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid food ID" });
    }
    const food = await Food.findByIdAndDelete(req.params.id);
    if (!food) return res.status(404).json({ message: "Food not found" });
    res.json({ message: "Food deleted successfully" });
  } catch (error) {
    console.error("Could not delete food:", error.message);
    res.status(500).json({ message: "Could not delete food" });
  }
}