
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

import authRoutes from "./routes/authRoutes.js";
import foodRoutes from "./routes/foodRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5001;

const defaultAllowedOrigins = [
  "https://final-project-iota-sand.vercel.app",
  "https://final-project-g6ph3w5w6-kaviya-b256.vercel.app",
];
const allowedOrigins = [
  ...new Set([
    ...defaultAllowedOrigins,
    ...(process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
      .filter(Boolean),
  ]),
];

// CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    // Allow Postman and requests without Origin
    if (!origin) {
      return callback(null, true);
    }

    // Allow localhost on any port
    const isLocalhost =
      /^http:\/\/localhost:\d+$/.test(origin) ||
      /^http:\/\/127\.0\.0\.1:\d+$/.test(origin);

    // Allow deployed frontend
    const isDeployed = allowedOrigins.includes(origin);

    if (isLocalhost || isDeployed) {
      return callback(null, true);
    }

    console.log("Blocked CORS origin:", origin);
    return callback(new Error("Not allowed by CORS"));
  },

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS"
  ],

  credentials: true
};

// Express middleware
app.use(cors(corsOptions));
app.use(express.json());

// Create Socket.IO server
const io = new Server(server, {
  cors: corsOptions
});

app.set("io", io);

// Home route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "College Canteen API is running",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected"
  });
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend is working",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected"
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/orders", orderRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
    requestedURL: req.originalUrl
  });
});

// Socket.IO connection
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Start backend server
async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing in backend .env");
    }
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in backend .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully");

    server.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
