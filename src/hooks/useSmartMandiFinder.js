import { useCallback, useEffect, useRef, useState } from "react";
import { fetchMandiPrices } from "../services/mandiApi";
import { fetchOsrmDrivingRoute } from "../services/osrmService";
import { getVerifiedMandiCoordinates } from "../data/verifiedMandiCoordinates";
import {
  getUniqueLatestMarkets,
  normalizeMarketKey,
} from "../utils/mandiCalculations";
import { parseCoordinateString } from "../utils/locationHelper";

/**
 * Custom hook preserving the exact Smart Mandi Finder workflow from Next.js:
 * 1. Fetch mandi prices from Cloudflare Worker (/api/mandi-prices)
 * 2. Deduplicate to latest record per market
 * 3. If GPS/coordinate origin is provided, calculate OSRM driving distance to verified mandis
 * 4. Report routeErrors clearly for mandis lacking verified coordinates or OSRM routes
 */
export function useSmartMandiFinder() {
  const [records, setRecords] = useState([]);
  const [routeDetails, setRouteDetails] = useState({});
  const [routeErrors, setRouteErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | success | empty | error
  const [message, setMessage] = useState("");

  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const searchMandis = useCallback(
    async ({ crop, district, origin, originCoordinates }) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus("loading");
      setMessage("");
      setRecords([]);
      setRouteDetails({});
      setRouteErrors({});

      try {
        const data = await fetchMandiPrices({
          crop: crop.trim(),
          district,
          limit: 50,
          offset: 0,
          signal: controller.signal,
        });

        const uniqueMarkets = getUniqueLatestMarkets(data.records);
        setRecords(uniqueMarkets);

        if (uniqueMarkets.length === 0) {
          setStatus("empty");
          setMessage(
            "No matching market prices were found. Try another crop or district."
          );
          return;
        }

        const startCoords =
          parseCoordinateString(originCoordinates) ||
          parseCoordinateString(origin);

        const routesForSearch = {};
        const errorsForSearch = {};

        if (startCoords) {
          await Promise.all(
            uniqueMarkets.map(async (marketRec) => {
              const marketKey = normalizeMarketKey(marketRec.market);
              const destCoords = getVerifiedMandiCoordinates(marketRec.market);

              if (!destCoords) {
                errorsForSearch[marketKey] =
                  `No verified coordinates are available for "${marketRec.market}". Enter your transport cost manually.`;
                return;
              }

              try {
                const route = await fetchOsrmDrivingRoute(
                  startCoords,
                  destCoords,
                  { signal: controller.signal }
                );
                routesForSearch[marketKey] = {
                  distanceKm: route.distanceKm,
                  durationMinutes: route.durationMinutes,
                  roundTripKm: route.distanceKm * 2,
                };
              } catch (routeErr) {
                if (routeErr.name === "AbortError") throw routeErr;
                errorsForSearch[marketKey] =
                  routeErr.message ||
                  "OSRM could not calculate a road route for this mandi.";
              }
            })
          );
        } else if (origin.trim()) {
          uniqueMarkets.forEach((marketRec) => {
            errorsForSearch[normalizeMarketKey(marketRec.market)] =
              "Click 'Use my current location' (or enter latitude, longitude) to calculate OSRM road distance.";
          });
        }

        setRouteDetails(routesForSearch);
        setRouteErrors(errorsForSearch);
        setStatus("success");

        const routeCount = Object.keys(routesForSearch).length;

        if (!origin.trim() && !originCoordinates) {
          setMessage(
            "Mandi prices loaded. Use your current location (or enter latitude, longitude) to calculate road distances and fuel costs. You can also enter a transport cost manually."
          );
        } else if (!startCoords) {
          setMessage(
            "Mandi prices loaded, but GPS coordinates are required for OSRM routing. Click 'Use my current location' or enter a transport cost manually for each mandi."
          );
        } else if (routeCount === 0) {
          setMessage(
            "Mandi prices loaded, but no usable OSRM road routes were found for the returned mandis. Enter a transport cost manually for each mandi to calculate estimated profit."
          );
        } else {
          setMessage(
            `Mandi prices loaded. Road routes found for ${routeCount} of ${uniqueMarkets.length} mandis. ${
              uniqueMarkets.length > routeCount
                ? "For mandis without routes, enter a transport cost manually."
                : ""
            }`
          );
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        setStatus("error");
        setMessage(
          err.message || "Something went wrong. Please try again."
        );
      }
    },
    []
  );

  return {
    records,
    routeDetails,
    routeErrors,
    status,
    message,
    setStatus,
    setMessage,
    searchMandis,
  };
}
