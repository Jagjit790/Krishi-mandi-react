import mongoose from "mongoose";
import Farmer from "../models/Farmer.js";

let cached = global.krishiMongoose;

if (!cached) {
  cached = global.krishiMongoose = { conn: null, promise: null };
}

const DEMO_FARMERS = [
  {
    krishiId: "KID-10293",
    name: "Gurpreet Singh",
    state: "Punjab",
    district: "Ludhiana",
    block: "Jagraon",
    village: "Baddowal",
    pincode: "141001",
    gmail: "gurpreet.farmer@gmail.com",
    whatsapp: "9876543210",
  },
  {
    krishiId: "KID-20455",
    name: "Harpreet Kaur",
    state: "Punjab",
    district: "Hoshiarpur",
    block: "Dasuya",
    village: "Urmar Tanda",
    pincode: "144204",
    gmail: "harpreet.kaur@gmail.com",
    whatsapp: "9814012345",
  },
];

/**
 * Connects to the shared Krishi Saathi MongoDB Atlas database (replicating Next.js lib/mongodb.js).
 */
export async function connectToDatabase() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error(
      "MONGODB_URI is not configured in environment variables."
    );
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    };

    cached.promise = mongoose
      .connect(mongoUri, opts)
      .then((mongooseInstance) => mongooseInstance);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

/**
 * Ensures the two academic demo farmers exist in the shared farmers collection
 * without modifying any existing farmer documents.
 */
export async function seedDemoFarmers() {
  for (const demo of DEMO_FARMERS) {
    await Farmer.updateOne(
      { krishiId: demo.krishiId },
      { $setOnInsert: demo },
      { upsert: true }
    );
  }
}

export { DEMO_FARMERS };
