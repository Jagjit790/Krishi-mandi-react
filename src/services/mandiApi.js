import { districtApiNames } from "../data/districts.js";
import { parseArrivalDate } from "../utils/formatters.js";

const DEFAULT_WORKER_URL = "https://gov-api-proxy.singhjagjit3914.workers.dev";
const WORKER_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || DEFAULT_WORKER_URL
).replace(/\/$/, "");

const CROPS_LOOKBACK_DAYS = 60;
const districtCropsCache = new Map();

function toFinitePrice(value) {
  if (value === null || value === undefined || String(value).trim() === "") {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

export function mapDistrictForApi(district) {
  const clean = String(district || "").trim();
  if (!clean) return "";
  return districtApiNames[clean] || clean;
}

export function normalizeMandiRecord(raw, index = 0) {
  const market = String(raw?.Market || "Unknown Market").trim();
  const commodity = String(raw?.Commodity || "Unknown Crop").trim();
  const commodityCode = String(raw?.Commodity_Code ?? "").trim();
  const variety = String(raw?.Variety || "Other").trim();
  const grade = String(raw?.Grade || "").trim();
  const district = String(raw?.District || "").trim();
  const arrivalDate = String(raw?.Arrival_Date || "").trim();

  return {
    id: `${market}-${commodityCode || commodity}-${variety}-${arrivalDate}-${index}`,
    district,
    market,
    commodity,
    commodityCode,
    variety,
    grade,
    state: String(raw?.State || "Punjab").trim(),
    minPrice: toFinitePrice(raw?.Min_Price),
    modalPrice: toFinitePrice(raw?.Modal_Price),
    maxPrice: toFinitePrice(raw?.Max_Price),
    arrivalDate,
    raw,
  };
}

/**
 * Fetches mandi price records from the Cloudflare Worker (/api/mandi-prices)
 * and normalizes the raw data.gov.in JSON response into { success, source, total, records, ... }.
 * Never attaches x-proxy-secret or private API keys.
 */
export async function fetchMandiPrices({
  district = "",
  crop = "",
  limit = 50,
  offset = 0,
  signal,
} = {}) {
  const apiDistrict = mapDistrictForApi(district);
  const cleanCrop = String(crop || "").trim();
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 500);
  const safeOffset = Math.max(Number(offset) || 0, 0);

  const url = new URL(`${WORKER_BASE_URL}/api/mandi-prices`);
  if (apiDistrict) url.searchParams.set("district", apiDistrict);
  if (cleanCrop) url.searchParams.set("crop", cleanCrop);
  url.searchParams.set("state", "Punjab");
  url.searchParams.set("limit", String(safeLimit));
  url.searchParams.set("offset", String(safeOffset));
  url.searchParams.set("sort[Arrival_Date]", "desc");

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data || data.status === "error" || data.error) {
    throw new Error(
      data?.error ||
        data?.message ||
        `Unable to load mandi prices (HTTP ${response.status}).`
    );
  }

  if (!Array.isArray(data.records)) {
    throw new Error("The mandi proxy returned an unexpected response structure.");
  }

  const normalizedRecords = data.records.map((rec, idx) =>
    normalizeMandiRecord(rec, safeOffset + idx)
  );

  const total = Number.isFinite(Number(data.total))
    ? Number(data.total)
    : normalizedRecords.length;

  return {
    success: true,
    source: data.source || "data.gov.in",
    state: "Punjab",
    filters: {
      district: district || "All districts",
      crop: cleanCrop || "All crops",
    },
    total,
    count: normalizedRecords.length,
    limit: Number(data.limit) || safeLimit,
    offset: Number(data.offset) || safeOffset,
    records: normalizedRecords,
  };
}

/**
 * Fetches up to `maxPages` sequentially when broader market coverage is needed
 * (e.g. Smart Mandi Finder across multiple markets in a district).
 */
export async function fetchMandiPricePages({
  district = "",
  crop = "",
  maxPages = 2,
  pageSize = 100,
  signal,
} = {}) {
  const firstPage = await fetchMandiPrices({
    district,
    crop,
    limit: pageSize,
    offset: 0,
    signal,
  });

  let allRecords = [...firstPage.records];
  let currentOffset = firstPage.records.length;
  let pagesFetched = 1;

  while (
    pagesFetched < maxPages &&
    currentOffset < firstPage.total &&
    firstPage.records.length === pageSize
  ) {
    const nextPage = await fetchMandiPrices({
      district,
      crop,
      limit: pageSize,
      offset: currentOffset,
      signal,
    });

    if (nextPage.records.length === 0) break;

    allRecords = [...allRecords, ...nextPage.records];
    currentOffset += nextPage.records.length;
    pagesFetched += 1;

    if (nextPage.records.length < pageSize) break;
  }

  return {
    ...firstPage,
    count: allRecords.length,
    pagesFetched,
    records: allRecords,
  };
}

/**
 * Dynamically derives unique crops available in a Punjab district from the
 * Cloudflare Worker's /api/mandi-prices endpoint (reusing the original Next.js
 * /api/mandi-crops logic: recent 60-day window, deduplicated by Commodity_Code).
 */
export async function fetchDistrictCrops(district, { signal } = {}) {
  const cleanDistrict = String(district || "").trim();
  if (!cleanDistrict) return [];

  const cacheKey = cleanDistrict.toLowerCase();
  if (districtCropsCache.has(cacheKey)) {
    return districtCropsCache.get(cacheKey);
  }

  const page = await fetchMandiPrices({
    district: cleanDistrict,
    limit: 500,
    offset: 0,
    signal,
  });

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - CROPS_LOOKBACK_DAYS);

  const recentByCode = new Map();
  const fallbackByCode = new Map();

  for (const rec of page.records) {
    const code = rec.commodityCode;
    const name = rec.commodity;
    if (!code || !name || name === "Unknown Crop") continue;

    if (!fallbackByCode.has(code)) {
      fallbackByCode.set(code, { code, name });
    }

    const arrival = parseArrivalDate(rec.arrivalDate);
    if (!arrival || arrival >= cutoff) {
      if (!recentByCode.has(code)) {
        recentByCode.set(code, { code, name });
      }
    }
  }

  const sourceMap = recentByCode.size > 0 ? recentByCode : fallbackByCode;
  const crops = Array.from(sourceMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
  );

  districtCropsCache.set(cacheKey, crops);
  return crops;
}
