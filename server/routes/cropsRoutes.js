import express from "express";
import mongoose from "mongoose";
import SearchedCrop from "../models/SearchedCrop.js";
import { optionalAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getActor(req) {
  if (req.user) {
    return {
      krishiId: req.user.krishiId,
      farmerName: req.user.name,
    };
  }
  return {
    krishiId: "GUEST",
    farmerName: "Guest Farmer",
  };
}

function normalizeStoredRecord(raw, idx = 0) {
  const modalNum = Number(raw?.modalPrice ?? raw?.Modal_Price);
  const minNum = Number(raw?.minPrice ?? raw?.Min_Price);
  const maxNum = Number(raw?.maxPrice ?? raw?.Max_Price);
  const market = String(raw?.market ?? raw?.Market ?? "Local Mandi").trim();
  const variety = String(raw?.variety ?? raw?.Variety ?? "Other").trim();
  const arrivalDate = String(raw?.arrivalDate ?? raw?.Arrival_Date ?? "").trim();

  return {
    id: String(raw?.id || `${market}-${variety}-${arrivalDate}-${idx}`),
    market,
    variety,
    arrivalDate,
    modalPrice: Number.isFinite(modalNum) ? modalNum : null,
    minPrice: Number.isFinite(minNum) ? minNum : null,
    maxPrice: Number.isFinite(maxNum) ? maxNum : null,
  };
}

function summarizeRecords(records, districtName) {
  if (!Array.isArray(records) || records.length === 0) {
    return {
      modalPrice: null,
      minPrice: null,
      maxPrice: null,
      market: `${districtName} Mandi`,
      arrivalDate: "Not reported",
      cleanRecords: [],
    };
  }

  const cleanRecords = records.slice(0, 15).map((r, i) => normalizeStoredRecord(r, i));
  const validModals = cleanRecords
    .map((r) => r.modalPrice)
    .filter((n) => Number.isFinite(n) && n >= 0);
  const validMins = cleanRecords
    .map((r) => r.minPrice)
    .filter((n) => Number.isFinite(n) && n >= 0);
  const validMaxs = cleanRecords
    .map((r) => r.maxPrice)
    .filter((n) => Number.isFinite(n) && n >= 0);

  const first = cleanRecords[0];

  return {
    modalPrice: validModals.length
      ? Math.round(validModals.reduce((sum, v) => sum + v, 0) / validModals.length)
      : null,
    minPrice: validMins.length ? Math.min(...validMins) : null,
    maxPrice: validMaxs.length ? Math.max(...validMaxs) : null,
    market: first?.market || `${districtName} Mandi`,
    arrivalDate: first?.arrivalDate || "Not reported",
    cleanRecords,
  };
}

function formatTrackedCrop(doc) {
  const rawList = Array.isArray(doc.rawRecords) ? doc.rawRecords : [];
  const matchingMarkets = rawList.map((r, i) => normalizeStoredRecord(r, i));
  const updatedTime = doc.lastSearchedAt
    ? new Date(doc.lastSearchedAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return {
    id: String(doc._id),
    krishiId: doc.krishiId,
    crop: doc.crop,
    commodityCode: doc.commodityCode || "",
    district: doc.district,
    market: doc.market || `${doc.district} Mandi`,
    modalPrice: doc.modalPrice ?? null,
    minPrice: doc.minPrice ?? null,
    maxPrice: doc.maxPrice ?? null,
    arrivalDate: doc.arrivalDate || "Not reported",
    lastUpdated:
      matchingMarkets.length > 0
        ? `Saved in MongoDB (${updatedTime})`
        : `Tracked in MongoDB (${updatedTime})`,
    matchingMarkets,
  };
}

// GET /api/crops — returns tracked crops for the authenticated farmer (or GUEST)
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { krishiId } = getActor(req);
    const docs = await SearchedCrop.find({ krishiId })
      .sort({ lastSearchedAt: -1 })
      .limit(50)
      .lean();

    res.json({
      success: true,
      krishiId,
      crops: docs.map(formatTrackedCrop),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch tracked crops.",
    });
  }
});

// POST /api/crops — adds or updates a tracked crop for the authenticated farmer (or GUEST)
router.post("/", optionalAuth, async (req, res) => {
  try {
    const {
      crop = "",
      commodityCode = "",
      district = "",
      records = [],
      mode = "upsert",
    } = req.body || {};

    const cleanCrop = String(crop).trim();
    const cleanDistrict = String(district).trim();
    const cleanCode = String(commodityCode).trim();

    if (!cleanCrop || !cleanDistrict) {
      return res.status(400).json({
        success: false,
        message: "Crop and district are required.",
      });
    }

    const { krishiId, farmerName } = getActor(req);

    const existing = await SearchedCrop.findOne({
      krishiId,
      crop: new RegExp(`^${escapeRegex(cleanCrop)}$`, "i"),
      district: new RegExp(`^${escapeRegex(cleanDistrict)}$`, "i"),
    });

    if (existing && mode === "manual") {
      return res.status(409).json({
        success: false,
        added: false,
        message: `${cleanCrop} (${cleanDistrict}) is already in Your Crops.`,
        crop: formatTrackedCrop(existing),
      });
    }

    const summary = summarizeRecords(records, cleanDistrict);

    let savedDoc;
    if (existing) {
      existing.searchCount = (existing.searchCount || 1) + 1;
      existing.lastSearchedAt = new Date();
      existing.farmerName = farmerName;
      if (cleanCode) existing.commodityCode = cleanCode;
      if (summary.cleanRecords.length > 0) {
        existing.modalPrice = summary.modalPrice;
        existing.minPrice = summary.minPrice;
        existing.maxPrice = summary.maxPrice;
        existing.market = summary.market;
        existing.arrivalDate = summary.arrivalDate;
        existing.rawRecords = summary.cleanRecords;
        existing.recordsCount = summary.cleanRecords.length;
      }
      savedDoc = await existing.save();
    } else {
      savedDoc = await SearchedCrop.create({
        krishiId,
        farmerName,
        crop: cleanCrop,
        commodityCode: cleanCode,
        district: cleanDistrict,
        modalPrice: summary.modalPrice,
        minPrice: summary.minPrice,
        maxPrice: summary.maxPrice,
        market: summary.market,
        arrivalDate: summary.arrivalDate,
        recordsCount: summary.cleanRecords.length,
        rawRecords: summary.cleanRecords,
        searchCount: 1,
        lastSearchedAt: new Date(),
      });
    }

    res.status(existing ? 200 : 201).json({
      success: true,
      added: !existing || mode !== "manual",
      crop: formatTrackedCrop(savedDoc),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to save tracked crop.",
    });
  }
});

// DELETE /api/crops/:id — deletes a user-owned tracked crop from MongoDB
router.delete("/:id", optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop record ID.",
      });
    }

    const { krishiId } = getActor(req);
    const deleted = await SearchedCrop.findOneAndDelete({ _id: id, krishiId });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Crop record not found for your account.",
      });
    }

    res.json({
      success: true,
      message: `Removed ${deleted.crop} from Your Crops.`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to delete tracked crop.",
    });
  }
});

export default router;
