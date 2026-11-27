import { useCallback, useEffect, useState } from "react";
import { fetchDistrictCrops } from "../services/mandiApi";

/**
 * Custom hook that dynamically loads unique crops (keyed by Commodity_Code)
 * whenever the selected Punjab district changes.
 */
export function useDistrictCrops(district) {
  const [crops, setCrops] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | success | empty | error
  const [error, setError] = useState("");
  const [reloadNonce, setReloadNonce] = useState(0);

  const reload = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!district) {
      setCrops([]);
      setStatus("idle");
      setError("");
      return;
    }

    const controller = new AbortController();
    setStatus("loading");
    setError("");

    fetchDistrictCrops(district, { signal: controller.signal })
      .then((list) => {
        setCrops(list);
        setStatus(list.length > 0 ? "success" : "empty");
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setCrops([]);
        setStatus("error");
        setError(err.message || "Unable to load crops for this district.");
      });

    return () => controller.abort();
  }, [district, reloadNonce]);

  return { crops, status, error, reload };
}
