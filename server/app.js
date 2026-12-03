import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { connectToDatabase, seedDemoFarmers } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import cropsRoutes from "./routes/cropsRoutes.js";

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: false,
  })
);
app.use(express.json({ limit: "1mb" }));

let demoSeeded = false;

// Ensure MongoDB is connected (and demo farmers exist) before handling API routes
app.use("/api", async (req, res, next) => {
  if (req.path === "/health") return next();
  try {
    await connectToDatabase();
    if (!demoSeeded) {
      await seedDemoFarmers();
      demoSeeded = true;
    }
    next();
  } catch (error) {
    res.status(503).json({
      success: false,
      message: error.message || "Database connection failed.",
    });
  }
});

app.get("/api/health", async (_req, res) => {
  try {
    if (mongoose.connection.readyState !== 1 && process.env.MONGODB_URI) {
      await connectToDatabase();
    }
  } catch {
    // Report disconnected state below
  }

  res.json({
    success: true,
    dbState: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    dbName: mongoose.connection.name || null,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/crops", cropsRoutes);

export default app;
