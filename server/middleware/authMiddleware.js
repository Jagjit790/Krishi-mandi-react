import jwt from "jsonwebtoken";
import Farmer from "../models/Farmer.js";

function getJwtSecret() {
  return process.env.JWT_SECRET || "krishi-saathi-dev-jwt-secret";
}

export function signFarmerToken(farmer) {
  return jwt.sign(
    {
      id: String(farmer._id),
      krishiId: farmer.krishiId,
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
}

function extractBearerToken(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return null;
  return header.slice(7).trim() || null;
}

/**
 * Requires a valid JWT Bearer token and attaches the MongoDB farmer document to req.user.
 */
export async function requireAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in first.",
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const farmer = await Farmer.findById(decoded.id).select("-otp");

    if (!farmer) {
      return res.status(401).json({
        success: false,
        message: "Session is no longer valid. Please log in again.",
      });
    }

    req.user = farmer;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session token. Please log in again.",
    });
  }
}

/**
 * Attaches req.user when a valid JWT is provided; otherwise leaves req.user = null.
 */
export async function optionalAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const farmer = await Farmer.findById(decoded.id).select("-otp");
    req.user = farmer || null;
  } catch {
    req.user = null;
  }

  next();
}
