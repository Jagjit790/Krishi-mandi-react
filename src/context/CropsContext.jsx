import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { fetchMandiPrices } from "../services/mandiApi";
import {
  fetchTrackedCrops,
  removeTrackedCrop,
  saveTrackedCrop,
} from "../services/backendApi";
import { CropsContext } from "./contextObjects";

function upsertCropInList(list, savedCrop) {
  const withoutDuplicate = list.filter((item) => item.id !== savedCrop.id);
  return [savedCrop, ...withoutDuplicate];
}

/**
 * Syncs user-specific tracked crops with the Express + MongoDB backend
 * while continuing to fetch live market prices from Cloudflare Worker (mandiApi.js).
 */
export function CropsProvider({ children }) {
  const { currentUser, authLoading } = useAuth();
  const [trackedCrops, setTrackedCrops] = useState([]);
  const [cropsLoading, setCropsLoading] = useState(true);
  const [cropsError, setCropsError] = useState("");

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;
    setCropsLoading(true);
    setCropsError("");

    fetchTrackedCrops()
      .then((data) => {
        if (!cancelled) {
          setTrackedCrops(Array.isArray(data.crops) ? data.crops : []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCropsError(err.message || "Unable to load saved crops from server.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCropsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, currentUser?.krishiId]);

  const addTrackedCrop = useCallback(
    async ({ crop, commodityCode = "", district }) => {
      const cleanCrop = crop.trim();
      const cleanDistrict = district.trim();

      const apiResult = await fetchMandiPrices({
        district: cleanDistrict,
        crop: cleanCrop,
        limit: 20,
        offset: 0,
      });

      try {
        const res = await saveTrackedCrop({
          crop: apiResult.records[0]?.commodity || cleanCrop,
          commodityCode: apiResult.records[0]?.commodityCode || commodityCode,
          district: cleanDistrict,
          records: apiResult.records,
          mode: "manual",
        });

        setTrackedCrops((prev) => upsertCropInList(prev, res.crop));

        return {
          added: true,
          message:
            apiResult.records.length > 0
              ? `Saved ${res.crop.crop} (${cleanDistrict}) with live data.gov.in prices.`
              : `Saved ${res.crop.crop} (${cleanDistrict}), though 0 recent price records were returned.`,
        };
      } catch (err) {
        if (err.status === 409) {
          return {
            added: false,
            message:
              err.message || `${cleanCrop} (${cleanDistrict}) is already in Your Crops.`,
          };
        }
        throw err;
      }
    },
    []
  );

  const saveSearchedCrop = useCallback(
    async ({ crop, commodityCode = "", district, records = [] }) => {
      const cleanCrop = String(crop || "").trim();
      const cleanDistrict = String(district || "").trim();
      if (!cleanCrop || !cleanDistrict || !Array.isArray(records) || records.length === 0) {
        return;
      }

      try {
        const res = await saveTrackedCrop({
          crop: records[0]?.commodity || cleanCrop,
          commodityCode: records[0]?.commodityCode || commodityCode,
          district: cleanDistrict,
          records,
          mode: "upsert",
        });

        setTrackedCrops((prev) => upsertCropInList(prev, res.crop));
      } catch {
        // Keep Mandi Prices UI responsive even if backend persistence fails
      }
    },
    []
  );

  const deleteTrackedCrop = useCallback(async (id) => {
    await removeTrackedCrop(id);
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

      const res = await saveTrackedCrop({
        crop: target.crop,
        commodityCode: target.commodityCode,
        district: target.district,
        records: apiResult.records,
        mode: "upsert",
      });

      setTrackedCrops((prev) => upsertCropInList(prev, res.crop));
    },
    [trackedCrops]
  );

  return (
    <CropsContext.Provider
      value={{
        trackedCrops,
        cropsLoading,
        cropsError,
        addTrackedCrop,
        saveSearchedCrop,
        deleteTrackedCrop,
        refreshTrackedCrop,
      }}
    >
      {children}
    </CropsContext.Provider>
  );
}
