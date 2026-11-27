import { useCallback, useState } from "react";
import { fetchMandiPrices } from "../services/mandiApi";
import { CropsContext } from "./contextObjects";

function summarizeLiveRecords(records, fallbackCrop, districtName, commodityCode = "") {
  const validModals = records
    .map((r) => r.modalPrice)
    .filter(Number.isFinite);
  const validMins = records.map((r) => r.minPrice).filter(Number.isFinite);
  const validMaxs = records.map((r) => r.maxPrice).filter(Number.isFinite);

  const first = records[0] || null;
  const timeLabel = new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return {
    crop: first?.commodity || fallbackCrop,
    commodityCode: first?.commodityCode || commodityCode,
    district: districtName,
    market: first?.market || `${districtName} Mandi`,
    modalPrice: validModals.length
      ? Math.round(
          validModals.reduce((sum, val) => sum + val, 0) / validModals.length
        )
      : null,
    minPrice: validMins.length ? Math.min(...validMins) : null,
    maxPrice: validMaxs.length ? Math.max(...validMaxs) : null,
    arrivalDate: first?.arrivalDate || "Not reported",
    lastUpdated:
      records.length > 0
        ? `Live data.gov.in fetched at ${timeLabel}`
        : `No recent data.gov.in records returned (${timeLabel})`,
    matchingMarkets: records.slice(0, 15),
  };
}

/**
 * Stores tracked crops in in-memory React state for the current session only
 * (does not persist across page reloads without a database backend).
 * Fetches live mandi prices from the Cloudflare Worker via mandiApi.js.
 */
export function CropsProvider({ children }) {
  const [trackedCrops, setTrackedCrops] = useState([]);

  const addTrackedCrop = useCallback(
    async ({ crop, commodityCode = "", district }) => {
      const cleanCrop = crop.trim();
      const cleanDistrict = district.trim();

      const alreadyExists = trackedCrops.some(
        (item) =>
          (commodityCode && item.commodityCode === commodityCode
            ? true
            : item.crop.toLowerCase() === cleanCrop.toLowerCase()) &&
          item.district.toLowerCase() === cleanDistrict.toLowerCase()
      );

      if (alreadyExists) {
        return {
          added: false,
          message: `${cleanCrop} (${cleanDistrict}) is already in Your Crops.`,
        };
      }

      const apiResult = await fetchMandiPrices({
        district: cleanDistrict,
        crop: cleanCrop,
        limit: 20,
        offset: 0,
      });

      const summary = summarizeLiveRecords(
        apiResult.records,
        cleanCrop,
        cleanDistrict,
        commodityCode
      );

      const newItem = {
        id: `tc-${Date.now()}`,
        ...summary,
      };

      setTrackedCrops((prev) => [newItem, ...prev]);

      return {
        added: true,
        message:
          apiResult.records.length > 0
            ? `Added ${newItem.crop} (${cleanDistrict}) with live data.gov.in prices.`
            : `Added ${newItem.crop} (${cleanDistrict}), though 0 recent price records were returned.`,
      };
    },
    [trackedCrops]
  );

  const deleteTrackedCrop = useCallback((id) => {
    setTrackedCrops((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const refreshTrackedCrop = useCallback(
    async (id) => {
      const target = trackedCrops.find((item) => item.id === id);
      if (!target) return;

      const apiResult = await fetchMandiPrices({
        district: target.district,
        crop: target.crop,
        limit: 20,
        offset: 0,
      });

      const refreshed = summarizeLiveRecords(
        apiResult.records,
        target.crop,
        target.district,
        target.commodityCode
      );

      setTrackedCrops((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...refreshed } : item))
      );
    },
    [trackedCrops]
  );

  return (
    <CropsContext.Provider
      value={{
        trackedCrops,
        addTrackedCrop,
        deleteTrackedCrop,
        refreshTrackedCrop,
      }}
    >
      {children}
    </CropsContext.Provider>
  );
}
