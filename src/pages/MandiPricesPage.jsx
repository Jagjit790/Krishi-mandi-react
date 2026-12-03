import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { punjabDistricts } from "../data/districts";
import { useDistrictCrops } from "../hooks/useDistrictCrops";
import { useMandiPrices } from "../hooks/useMandiPrices";
import { useTrackedCrops } from "../hooks/useTrackedCrops";
import {
  buildMandiComparison,
  buildPriceTrend,
} from "../utils/mandiCalculations";
import {
  formatDisplayDate,
  formatPrice,
  parseArrivalDate,
} from "../utils/formatters";
import { detectNearestPunjabDistrict } from "../utils/locationHelper";
import LocationSelector from "../features/mandi-prices/LocationSelector";
import CropSelector from "../features/mandi-prices/CropSelector";
import PriceOverview from "../features/mandi-prices/PriceOverview";
import MandiComparison from "../features/mandi-prices/MandiComparison";
import PriceTrendChart from "../features/mandi-prices/PriceTrendChart";
import MarketRecords from "../features/mandi-prices/MarketRecords";

export default function MandiPricesPage() {
  const [searchParams] = useSearchParams();
  const initialDistrict = searchParams.get("district") || "";
  const initialCropQuery = searchParams.get("crop") || "";
  const initialCodeQuery = searchParams.get("code") || "";

  const [district, setDistrict] = useState(initialDistrict);
  const [selectedCropCode, setSelectedCropCode] = useState(initialCodeQuery);
  const [locationMessage, setLocationMessage] = useState("");
  const [validationError, setValidationError] = useState("");
  const autoSearchedRef = useRef(false);
  const savedSearchKeyRef = useRef("");

  const { saveSearchedCrop } = useTrackedCrops();

  const {
    crops,
    status: cropsStatus,
    error: cropsError,
  } = useDistrictCrops(district);

  const {
    records,
    total,
    status,
    error,
    activeQuery,
    hasMore,
    searchPrices,
    loadMore,
    retry,
    reset,
  } = useMandiPrices();

  // Support query links like /mandi-prices?district=Ludhiana&crop=Wheat
  useEffect(() => {
    if (autoSearchedRef.current) return;
    if (!initialDistrict) return;

    if (initialCodeQuery && crops.length > 0) {
      const byCode = crops.find((c) => c.code === initialCodeQuery);
      if (byCode) {
        autoSearchedRef.current = true;
        setSelectedCropCode(byCode.code);
        searchPrices({ district: initialDistrict, crop: byCode.name });
        return;
      }
    }

    if (initialCropQuery) {
      if (cropsStatus === "success") {
        const byName = crops.find(
          (c) => c.name.toLowerCase() === initialCropQuery.toLowerCase()
        );
        if (byName) setSelectedCropCode(byName.code);
        autoSearchedRef.current = true;
        searchPrices({
          district: initialDistrict,
          crop: byName?.name || initialCropQuery,
        });
      } else if (cropsStatus === "empty" || cropsStatus === "error") {
        autoSearchedRef.current = true;
        searchPrices({ district: initialDistrict, crop: initialCropQuery });
      }
    }
  }, [
    crops,
    cropsStatus,
    initialCodeQuery,
    initialCropQuery,
    initialDistrict,
    searchPrices,
  ]);

  function handleDistrictChange(nextDistrict) {
    setDistrict(nextDistrict);
    setSelectedCropCode("");
    setValidationError("");
    setLocationMessage("");
    reset();
  }

  function handleSearch(event) {
    event.preventDefault();
    const selectedCropObj = crops.find((c) => c.code === selectedCropCode);

    if (!district || !selectedCropObj) {
      setValidationError("Please select both a crop and a district.");
      return;
    }

    setValidationError("");
    setLocationMessage("");
    searchPrices({ district, crop: selectedCropObj.name });
  }

  function handleLocationSearch() {
    if (!navigator.geolocation) {
      setLocationMessage(
        "Location is not supported by this browser. Please select your district manually."
      );
      return;
    }

    setLocationMessage("Detecting your district...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const detectedDistrict = detectNearestPunjabDistrict(
          latitude,
          longitude
        );

        if (!detectedDistrict) {
          setLocationMessage(
            "Your detected location is outside Punjab. Please select your district manually."
          );
          return;
        }

        handleDistrictChange(detectedDistrict);
        setLocationMessage(
          `Your location was detected: ${detectedDistrict}, Punjab.`
        );
      },
      (geoError) => {
        if (geoError.code === 1) {
          setLocationMessage(
            "Location permission denied. Please select your district manually."
          );
        } else {
          setLocationMessage(
            "Unable to get your location. Please try again or select your district manually."
          );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 300000,
      }
    );
  }

  const selectedCrop =
    activeQuery?.crop || records[0]?.commodity || "";

  const cropRecords = useMemo(() => {
    if (!selectedCrop) return records;
    return records.filter(
      (record) =>
        record.commodity?.toLowerCase() === selectedCrop.toLowerCase()
    );
  }, [records, selectedCrop]);

  const mandiComparisons = useMemo(
    () => buildMandiComparison(cropRecords),
    [cropRecords]
  );

  const trendData = useMemo(
    () => buildPriceTrend(cropRecords),
    [cropRecords]
  );

  const trendMax = useMemo(
    () => Math.max(1, ...trendData.map((item) => item.price)),
    [trendData]
  );

  const latestDate = useMemo(
    () =>
      cropRecords
        .map((record) => parseArrivalDate(record.arrivalDate))
        .filter(Boolean)
        .sort((a, b) => b - a)[0] || null,
    [cropRecords]
  );

  const latestCropRecords = useMemo(
    () =>
      latestDate
        ? cropRecords.filter((record) => {
            const date = parseArrivalDate(record.arrivalDate);
            return date && date.getTime() === latestDate.getTime();
          })
        : [],
    [cropRecords, latestDate]
  );

  // Automatically save each successful crop search to Your Crops (session watchlist)
  useEffect(() => {
    if (status === "idle" || status === "loading") {
      savedSearchKeyRef.current = "";
      return;
    }

    if (
      status !== "success" ||
      !activeQuery?.district ||
      !activeQuery?.crop ||
      cropRecords.length === 0
    ) {
      return;
    }

    const nextKey = `${activeQuery.district}|${selectedCrop}|${cropRecords.length}`;
    if (savedSearchKeyRef.current === nextKey) return;

    savedSearchKeyRef.current = nextKey;
    saveSearchedCrop({
      crop: selectedCrop,
      commodityCode: selectedCropCode || cropRecords[0]?.commodityCode || "",
      district: activeQuery.district,
      records: cropRecords,
    });
  }, [
    status,
    activeQuery,
    cropRecords,
    selectedCrop,
    selectedCropCode,
    saveSearchedCrop,
  ]);

  const cropsMessage =
    district && cropsStatus === "error"
      ? cropsError
      : district && cropsStatus === "empty"
        ? "No crops found in recent mandi records for this district."
        : "";

  const effectiveStatus = validationError ? "error" : status;
  const effectiveMessage = validationError || error;

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="max-w-3xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-[#557A4D]">
          Your crops. Your market. Your choice.
        </p>

        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Mandi Prices
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-7 text-[#607064] sm:text-lg">
          Compare reported agricultural market prices and explore markets across
          Punjab to make more informed selling decisions.
        </p>
      </div>

      {/* Location section */}
      <LocationSelector
        district={district}
        districts={punjabDistricts}
        onDistrictChange={handleDistrictChange}
        onLocationSearch={handleLocationSearch}
        locationMessage={locationMessage}
      />

      {/* Search section */}
      <form onSubmit={handleSearch} className="mt-8">
        <label htmlFor="crop-search" className="mb-3 block text-lg font-semibold">
          Which crop are you looking for?
        </label>

        <CropSelector
          selectedCropCode={selectedCropCode}
          onCropCodeChange={(code) => {
            setSelectedCropCode(code);
            setValidationError("");
          }}
          crops={crops}
          cropsStatus={cropsStatus}
          district={district}
          status={status}
        />
      </form>

      {district && cropsStatus === "loading" && (
        <p className="mt-3 text-sm text-[#607064]" role="status">
          Fetching available crops for {district}...
        </p>
      )}

      {cropsMessage && (
        <p className="mt-3 text-sm text-[#607064]" role="status">
          {cropsMessage}
        </p>
      )}

      {/* Farmer Dashboard */}
      <section className="mt-12 space-y-8">
        {/* Your area */}
        <div className="rounded-2xl border border-[#DCE4D6] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📍</span>

            <div>
              <p className="text-sm text-[#607064]">Your area</p>

              <h2 className="text-xl font-bold">{district || "Punjab"}</h2>
            </div>
          </div>
        </div>

        {effectiveStatus === "idle" && (
          <div className="rounded-2xl border border-dashed border-[#B8C9B2] bg-white p-10 text-center">
            <span className="text-4xl">🌱</span>

            <h3 className="mt-4 text-lg font-semibold">
              Your mandi dashboard is waiting
            </h3>

            <p className="mt-2 text-sm text-[#607064]">
              Select your location or crop and search to see reported market
              prices.
            </p>
          </div>
        )}

        {effectiveStatus === "loading" && (
          <div className="rounded-2xl bg-white p-8 text-center">
            <p className="text-[#607064]">
              Loading mandi prices for your area...
            </p>
          </div>
        )}

        {(effectiveStatus === "error" || effectiveStatus === "empty") && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE4D6] bg-white p-5 text-[#607064]"
          >
            <span>
              {effectiveMessage ||
                "No matching records were returned. Try another crop or district."}
            </span>
            {status === "error" && !validationError && (
              <button
                type="button"
                onClick={retry}
                className="rounded-full bg-[#245B3F] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#19442D]"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {(effectiveStatus === "success" || effectiveStatus === "loadingMore") &&
          cropRecords.length > 0 && (
            <>
              {/* Today's mandi prices */}
              <div>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-wider text-[#557A4D]">
                      Market overview
                    </p>

                    <h2 className="mt-2 text-3xl font-bold">
                      Today&apos;s mandi prices
                    </h2>

                    <p className="mt-2 text-sm text-[#607064]">
                      Latest available government-reported prices.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to="/your-crops"
                      className="rounded-full border border-[#C8D6BF] bg-[#F5F9F2] px-3 py-2 text-xs font-semibold text-[#245B3F] transition hover:bg-[#EAF2E6]"
                    >
                      ✓ Saved to Your Crops →
                    </Link>
                    <span className="rounded-full bg-[#E5EBDD] px-3 py-2 text-xs font-semibold text-[#245B3F]">
                      {district || "Punjab markets"}
                    </span>
                  </div>
                </div>

                <PriceOverview
                  selectedCrop={selectedCrop}
                  latestDate={latestDate}
                  latestCropRecords={latestCropRecords}
                  formatDate={formatDisplayDate}
                  formatPrice={formatPrice}
                />
              </div>

              {/* Compare mandis */}
              <MandiComparison
                selectedCrop={selectedCrop}
                district={district}
                mandiComparisons={mandiComparisons}
                formatPrice={formatPrice}
                formatDate={formatDisplayDate}
              />

              {/* Price trend */}
              <PriceTrendChart
                selectedCrop={selectedCrop}
                trendData={trendData}
                trendMax={trendMax}
                formatPrice={formatPrice}
                formatDate={formatDisplayDate}
              />

              {/* Market records */}
              <MarketRecords
                cropRecords={cropRecords}
                selectedCrop={selectedCrop}
                formatPrice={formatPrice}
                totalLoadedFromServer={records.length}
                totalMatching={total}
                hasMore={hasMore}
                isLoadingMore={effectiveStatus === "loadingMore"}
                onLoadMore={loadMore}
              />

              <p className="text-xs leading-5 text-[#718071]">
                Source: Government of India Open Government Data platform
                (loaded {records.length.toLocaleString("en-IN")} of{" "}
                {total.toLocaleString("en-IN")} matching records). Prices
                reflect the returned records and their reported arrival dates.
                The latest available record may not be from today.
              </p>
            </>
          )}
      </section>

      <p className="mt-8 text-center text-xs leading-5 text-[#718071]">
        Market prices are based on available government-reported data. Reported
        prices and arrival dates may vary by market.
      </p>
    </section>
  );
}
