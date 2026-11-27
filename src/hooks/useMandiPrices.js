import { useCallback, useEffect, useRef, useState } from "react";
import { fetchMandiPrices } from "../services/mandiApi";

const PAGE_SIZE = 50;

/**
 * Custom hook that manages live Mandi Prices fetching, AbortController cancellation,
 * pagination (Load More), loading/empty/error states, and retry support.
 */
export function useMandiPrices() {
  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [source, setSource] = useState("data.gov.in");
  const [status, setStatus] = useState("idle"); // idle | loading | loadingMore | success | empty | error
  const [error, setError] = useState("");
  const [activeQuery, setActiveQuery] = useState(null);

  const abortControllerRef = useRef(null);

  // Cancel any pending network request on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const searchPrices = useCallback(async ({ district = "", crop = "" }) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const query = { district, crop };
    setActiveQuery(query);
    setStatus("loading");
    setError("");
    setRecords([]);
    setTotal(0);

    try {
      const result = await fetchMandiPrices({
        district,
        crop,
        limit: PAGE_SIZE,
        offset: 0,
        signal: controller.signal,
      });

      setSource(result.source);
      setTotal(result.total);
      setRecords(result.records);
      setStatus(result.records.length > 0 ? "success" : "empty");
    } catch (err) {
      if (err.name === "AbortError") return;
      setError(err.message || "Failed to fetch mandi prices.");
      setStatus("error");
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!activeQuery || status === "loading" || status === "loadingMore") return;
    if (records.length >= total) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus("loadingMore");
    setError("");

    try {
      const result = await fetchMandiPrices({
        district: activeQuery.district,
        crop: activeQuery.crop,
        limit: PAGE_SIZE,
        offset: records.length,
        signal: controller.signal,
      });

      setTotal(result.total);
      setRecords((prev) => [...prev, ...result.records]);
      setStatus("success");
    } catch (err) {
      if (err.name === "AbortError") return;
      setError(err.message || "Unable to load additional mandi records.");
      setStatus("error");
    }
  }, [activeQuery, records.length, status, total]);

  const retry = useCallback(() => {
    if (activeQuery) {
      searchPrices(activeQuery);
    }
  }, [activeQuery, searchPrices]);

  const reset = useCallback(() => {
    abortControllerRef.current?.abort();
    setRecords([]);
    setTotal(0);
    setError("");
    setActiveQuery(null);
    setStatus("idle");
  }, []);

  return {
    records,
    total,
    source,
    pageSize: PAGE_SIZE,
    status,
    error,
    activeQuery,
    hasMore: records.length < total,
    searchPrices,
    loadMore,
    retry,
    reset,
  };
}
