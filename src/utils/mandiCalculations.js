import { parseArrivalDate } from "./formatters.js";
import { districtApiNames } from "../data/districts.js";

// Normalize district spellings (e.g. "Tarn Taran" <-> "Tarntaran")
export function matchesDistrictName(recordDistrict, selectedDistrict) {
  if (!selectedDistrict) return true;
  const rec = String(recordDistrict || "").trim().toLowerCase();
  const sel = String(selectedDistrict || "").trim().toLowerCase();
  const mapped = String(districtApiNames[selectedDistrict] || "").trim().toLowerCase();
  return rec === sel || (mapped && rec === mapped);
}

export function normalizeMarketKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

// Order and filter loaded mandi records immutably
export function filterAndSortMandiRecords({
  records,
  district = "",
  crop = "",
  sortBy = "date-desc",
}) {
  const filtered = records.filter((record) => {
    const matchesDistrict = matchesDistrictName(record.district, district);
    const matchesCrop =
      !crop || record.commodity.toLowerCase() === crop.toLowerCase();
    return matchesDistrict && matchesCrop;
  });

  return [...filtered].sort((a, b) => {
    const priceA = Number.isFinite(a.modalPrice) ? a.modalPrice : -1;
    const priceB = Number.isFinite(b.modalPrice) ? b.modalPrice : -1;

    if (sortBy === "price-desc") return priceB - priceA;
    if (sortBy === "price-asc") {
      if (priceA < 0 && priceB < 0) return 0;
      if (priceA < 0) return 1;
      if (priceB < 0) return -1;
      return priceA - priceB;
    }
    if (sortBy === "market-asc") return a.market.localeCompare(b.market);

    const dateA = parseArrivalDate(a.arrivalDate)?.getTime() || 0;
    const dateB = parseArrivalDate(b.arrivalDate)?.getTime() || 0;
    return dateB - dateA || priceB - priceA;
  });
}

// Build latest reported modal price comparison for each mandi (matches Next.js MandiPriceSearch.js)
export function buildMandiComparison(records) {
  const mandiMap = new Map();

  records.forEach((record) => {
    const market = record.market || "Unknown market";
    const price = Number(record.modalPrice);
    const date = parseArrivalDate(record.arrivalDate);

    if (!Number.isFinite(price) || !date) return;

    const existing = mandiMap.get(market);

    if (!existing) {
      mandiMap.set(market, {
        market,
        district: record.district || "",
        arrivalDate: date,
        total: price,
        count: 1,
      });
      return;
    }

    if (date > existing.arrivalDate) {
      existing.arrivalDate = date;
      existing.total = price;
      existing.count = 1;
    } else if (date.getTime() === existing.arrivalDate.getTime()) {
      existing.total += price;
      existing.count += 1;
    }
  });

  return Array.from(mandiMap.values())
    .map((item) => ({
      market: item.market,
      district: item.district,
      price: Math.round(item.total / item.count),
      arrivalDate: item.arrivalDate,
    }))
    .sort((a, b) => b.price - a.price);
}

// Build average modal price by arrival date (up to 7 dates, matches Next.js)
export function buildPriceTrend(records) {
  const trendMap = new Map();

  records.forEach((record) => {
    const date = parseArrivalDate(record.arrivalDate);
    const price = Number(record.modalPrice);

    if (!date || !Number.isFinite(price)) return;

    const key = date.toISOString().slice(0, 10);
    const existing = trendMap.get(key) || { date, total: 0, count: 0 };

    existing.total += price;
    existing.count += 1;
    trendMap.set(key, existing);
  });

  return Array.from(trendMap.values())
    .map((item) => ({
      date: item.date,
      price: Math.round(item.total / item.count),
    }))
    .sort((a, b) => a.date - b.date)
    .slice(-7);
}

// Keep the newest available valid record for each unique market (matches Next.js smart-mandi-finder)
export function getUniqueLatestMarkets(records) {
  const validRecords = (records || []).filter((record) => {
    const price = Number(record.modalPrice);
    return record.market && Number.isFinite(price) && price > 0;
  });

  const marketMap = new Map();

  for (const record of validRecords) {
    const key = normalizeMarketKey(record.market);
    const previous = marketMap.get(key);
    const currentDate = parseArrivalDate(record.arrivalDate)?.getTime() || 0;
    const prevDate = previous
      ? parseArrivalDate(previous.arrivalDate)?.getTime() || 0
      : -1;

    if (!previous || currentDate > prevDate) {
      marketMap.set(key, record);
    }
  }

  return Array.from(marketMap.values());
}

// Exact profit & fuel calculation matching original Next.js app/smart-mandi-finder/page.js
export function calculateSmartMandiResults({
  records,
  quantity,
  cultivationCost,
  sellingExpenses,
  mileage,
  dieselPrice,
  routeDetails = {},
  routeErrors = {},
  transportCosts = {},
}) {
  const qty = Number(quantity);
  const cultivation = Number(cultivationCost);
  const selling = Number(sellingExpenses);
  const fuelPrice = Number(dieselPrice);
  const kmPerLitre = Number(mileage);

  return records
    .map((record) => {
      const price = Number(record.modalPrice);
      const key = normalizeMarketKey(record.market);
      const route = routeDetails[key];

      const hasRoute = Boolean(
        route &&
          Number.isFinite(Number(route.distanceKm)) &&
          Number(route.distanceKm) > 0
      );

      const distanceKm = hasRoute ? Number(route.distanceKm) : null;

      const roundTripKm = hasRoute
        ? Number.isFinite(Number(route.roundTripKm)) &&
          Number(route.roundTripKm) > 0
          ? Number(route.roundTripKm)
          : distanceKm * 2
        : null;

      const automaticFuelCost =
        hasRoute &&
        roundTripKm !== null &&
        kmPerLitre > 0 &&
        Number.isFinite(fuelPrice) &&
        fuelPrice >= 0
          ? (roundTripKm / kmPerLitre) * fuelPrice
          : null;

      const manualValue = transportCosts[record.market];
      const manualNumber = Number(manualValue);

      const hasManualOverride =
        manualValue !== undefined &&
        String(manualValue).trim() !== "" &&
        Number.isFinite(manualNumber) &&
        manualNumber >= 0;

      const transport = hasManualOverride ? manualNumber : automaticFuelCost;
      const grossRevenue = qty * price;

      const hasUsableTransport =
        transport !== null && Number.isFinite(transport) && transport >= 0;

      const profit = hasUsableTransport
        ? grossRevenue - cultivation - transport - selling
        : null;

      return {
        ...record,
        price,
        transport,
        automaticFuelCost,
        roundTripKm,
        distanceKm,
        durationMinutes: hasRoute ? Number(route.durationMinutes ?? 0) : null,
        grossRevenue,
        profit,
        hasRoute,
        hasManualOverride,
        routeError: routeErrors[key] || "",
      };
    })
    .sort((a, b) => {
      if (a.profit === null && b.profit === null) return 0;
      if (a.profit === null) return 1;
      if (b.profit === null) return -1;
      return b.profit - a.profit;
    });
}
