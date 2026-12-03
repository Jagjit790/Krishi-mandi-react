import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { connectToDatabase, seedDemoFarmers } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import cropsRoutes from "./routes/cropsRoutes.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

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

// Ensure MongoDB is connected before handling API requests
app.use("/api", async (req, res, next) => {
  if (req.path === "/health") return next();
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    res.status(503).json({
      success: false,
      message: error.message || "Database connection failed.",
    });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    dbState: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    dbName: mongoose.connection.name || null,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/crops", cropsRoutes);

async function startServer() {
  try {
    await connectToDatabase();
    await seedDemoFarmers();
    console.log(
      `Connected to MongoDB database "${mongoose.connection.name}" and verified demo farmers.`
    );
  } catch (error) {
    console.error("Initial MongoDB connection warning:", error.message);
  }

  app.listen(PORT, () => {
    console.log(`Krishi Saathi Express server listening on http://localhost:${PORT}`);
  });
}

startServer();
