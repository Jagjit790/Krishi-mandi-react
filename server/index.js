import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";
import { connectToDatabase, seedDemoFarmers } from "./config/db.js";

const PORT = Number(process.env.PORT) || 5000;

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
