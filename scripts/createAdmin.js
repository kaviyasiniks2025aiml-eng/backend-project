import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";

dotenv.config();

async function createAdmin() {
  const name = process.env.ADMIN_NAME || "Canteen Admin";
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!process.env.MONGODB_URI || !email || !password) {
    throw new Error("Set MONGODB_URI, ADMIN_EMAIL, and ADMIN_PASSWORD in backend/.env");
  }
  if (Buffer.byteLength(password, "utf8") < 8 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("ADMIN_PASSWORD must be between 8 and 72 bytes");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const existing = await User.findOne({ email }).select("+passwordHash");
  if (existing) {
    if (existing.role !== "admin") {
      throw new Error("That email already belongs to a student; choose another admin email");
    }
    existing.name = name;
    existing.passwordHash = await bcrypt.hash(password, 12);
    await existing.save();
    console.log("Existing admin account credentials updated");
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({ name, email, passwordHash, role: "admin" });
  console.log(`Admin account created for ${email}`);
}

try {
  await createAdmin();
} catch (error) {
  console.error("Admin setup failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
