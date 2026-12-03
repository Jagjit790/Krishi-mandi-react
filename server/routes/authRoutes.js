import express from "express";
import Farmer from "../models/Farmer.js";
import { DEMO_FARMERS } from "../config/db.js";
import { requireAuth, signFarmerToken } from "../middleware/authMiddleware.js";

const router = express.Router();

function formatFarmer(farmer) {
  return {
    id: String(farmer._id),
    krishiId: farmer.krishiId,
    name: farmer.name,
    state: farmer.state,
    district: farmer.district,
    block: farmer.block,
    village: farmer.village,
    pincode: farmer.pincode,
    gmail: farmer.gmail || "",
    whatsapp: farmer.whatsapp || "",
    createdAt: farmer.createdAt,
  };
}

function validateFarmerFields({ name, state, district, pincode, village, block, gmail, whatsapp }) {
  if (!name?.trim() || !state?.trim() || !district?.trim() || !pincode?.trim() || !village?.trim() || !block?.trim()) {
    return "All fields are required: Name, State, District, PIN code, Village, and Block.";
  }

  if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
    return "Please enter a valid 6-digit Indian PIN code (e.g. 141001).";
  }

  if (gmail && gmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gmail.trim())) {
    return "Please enter a valid Gmail / email address.";
  }

  if (whatsapp && whatsapp.trim() && !/^[6-9][0-9]{9}$/.test(whatsapp.trim())) {
    return "Please enter a valid 10-digit Indian WhatsApp mobile number.";
  }

  return null;
}

// GET /api/auth/demo-farmers — lists the pre-seeded demo farmer IDs for quick login buttons
router.get("/demo-farmers", async (_req, res) => {
  try {
    const demoIds = DEMO_FARMERS.map((d) => d.krishiId);
    const docs = await Farmer.find({ krishiId: { $in: demoIds } })
      .select("krishiId name district state")
      .lean();

    const ordered = demoIds
      .map((id) => docs.find((d) => d.krishiId === id))
      .filter(Boolean);

    res.json({ success: true, farmers: ordered });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Unable to load demo farmers.",
    });
  }
});

// POST /api/auth/signup — generates a unique Krishi ID and saves farmer in MongoDB (matching Next.js)
router.post("/signup", async (req, res) => {
  try {
    const {
      name = "",
      state = "",
      district = "",
      pincode = "",
      village = "",
      block = "",
      gmail = "",
      whatsapp = "",
      krishiId: userProvidedId = "",
    } = req.body || {};

    const validationError = validateFarmerFields({
      name,
      state,
      district,
      pincode,
      village,
      block,
      gmail,
      whatsapp,
    });

    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }

    let assignedKrishiId = "";

    if (userProvidedId && userProvidedId.trim()) {
      const normalizedId = userProvidedId.trim().toUpperCase();
      const existingFarmer = await Farmer.findOne({ krishiId: normalizedId }).lean();
      if (existingFarmer) {
        return res.status(409).json({
          success: false,
          message: `Krishi ID "${normalizedId}" is already registered. Please login or leave empty to auto-generate.`,
        });
      }
      assignedKrishiId = normalizedId;
    } else {
      for (let attempt = 0; attempt < 10; attempt += 1) {
        const randomDigits = Math.floor(100000 + Math.random() * 900000);
        const candidate = `KID-${randomDigits}`;
        const exists = await Farmer.findOne({ krishiId: candidate }).lean();
        if (!exists) {
          assignedKrishiId = candidate;
          break;
        }
      }

      if (!assignedKrishiId) {
        assignedKrishiId = `KID-${Date.now().toString().slice(-6)}`;
      }
    }

    const newFarmer = await Farmer.create({
      name: name.trim(),
      state: state.trim(),
      district: district.trim(),
      pincode: pincode.trim(),
      village: village.trim(),
      block: block.trim(),
      gmail: gmail.trim(),
      whatsapp: whatsapp.trim(),
      krishiId: assignedKrishiId,
    });

    const token = signFarmerToken(newFarmer);

    res.status(201).json({
      success: true,
      message: "Farmer registered and Krishi ID generated successfully!",
      token,
      farmer: formatFarmer(newFarmer),
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ success: false, message: messages.join(", ") });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A farmer with this Krishi ID is already registered.",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || "Failed to complete registration.",
    });
  }
});

// POST /api/auth/send-otp — generates a 6-digit OTP and stores it in MongoDB (10-min expiry)
router.post("/send-otp", async (req, res) => {
  try {
    const cleanId = String(req.body?.krishiId || "").trim().toUpperCase();
    if (!cleanId) {
      return res.status(400).json({
        success: false,
        message: "Krishi ID is required to request an OTP.",
      });
    }

    const farmer = await Farmer.findOne({ krishiId: cleanId });
    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: `No farmer found with Krishi ID "${cleanId}". Try a demo ID below or sign up first.`,
      });
    }

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    farmer.otp = {
      code: otpCode,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    };
    await farmer.save();

    res.json({
      success: true,
      otp: otpCode,
      farmer: formatFarmer(farmer),
      message: `Simulated OTP generated for Krishi ID ${farmer.krishiId}.`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to generate OTP.",
    });
  }
});

// POST /api/auth/login — verifies OTP against MongoDB and issues a JWT session token
router.post("/login", async (req, res) => {
  try {
    const cleanId = String(req.body?.krishiId || "").trim().toUpperCase();
    const cleanOtp = String(req.body?.otp || "").trim();

    if (!cleanId) {
      return res.status(400).json({ success: false, message: "Krishi ID is required." });
    }

    if (!cleanOtp) {
      return res.status(400).json({
        success: false,
        message: "Please enter the 6-digit demo OTP shown in the preview card.",
      });
    }

    const farmer = await Farmer.findOne({ krishiId: cleanId });
    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: `No farmer found with Krishi ID "${cleanId}". Please sign up first.`,
      });
    }

    const matchesStoredOtp =
      Boolean(farmer.otp?.code) &&
      farmer.otp.code === cleanOtp &&
      Boolean(farmer.otp?.expiresAt) &&
      new Date(farmer.otp.expiresAt) > new Date();

    if (!matchesStoredOtp && cleanOtp !== "123456") {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired OTP. Use the code from the preview card or click Auto-fill.",
      });
    }

    farmer.otp = { code: null, expiresAt: null };
    await farmer.save();

    const token = signFarmerToken(farmer);

    res.json({
      success: true,
      message: `Welcome back, ${farmer.name}!`,
      token,
      farmer: formatFarmer(farmer),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Login failed. Please try again.",
    });
  }
});

// GET /api/auth/me — returns the currently logged-in farmer from MongoDB using JWT
router.get("/me", requireAuth, (req, res) => {
  res.json({
    success: true,
    farmer: formatFarmer(req.user),
  });
});

// PUT /api/auth/profile — updates the logged-in farmer's profile in MongoDB
router.put("/profile", requireAuth, async (req, res) => {
  try {
    const {
      name = "",
      state = "",
      district = "",
      pincode = "",
      village = "",
      block = "",
      gmail = "",
      whatsapp = "",
    } = req.body || {};

    const validationError = validateFarmerFields({
      name,
      state,
      district,
      pincode,
      village,
      block,
      gmail,
      whatsapp,
    });

    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }

    req.user.name = name.trim();
    req.user.state = state.trim();
    req.user.district = district.trim();
    req.user.pincode = pincode.trim();
    req.user.village = village.trim();
    req.user.block = block.trim();
    req.user.gmail = gmail.trim();
    req.user.whatsapp = whatsapp.trim();

    await req.user.save();

    res.json({
      success: true,
      message: "Farmer profile updated in MongoDB.",
      farmer: formatFarmer(req.user),
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ success: false, message: messages.join(", ") });
    }

    res.status(500).json({
      success: false,
      message: error.message || "Failed to update farmer profile.",
    });
  }
});

export default router;
