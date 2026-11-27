import { useState } from "react";
import { punjabDistricts } from "../../data/districts";
import { useDistrictCrops } from "../../hooks/useDistrictCrops";
import FormField from "../../components/FormField";

const controlClass =
  "min-h-12 w-full rounded-xl border border-[#DCE4D6] bg-[#F9F8F2] px-4 text-sm text-[#203B2B] outline-none focus:border-[#245B3F] focus:ring-2 focus:ring-[#A9C5A0] disabled:cursor-not-allowed disabled:bg-gray-100";

export default function TrackCropForm({
  defaultDistrict = "Ludhiana",
  onAddCrop,
}) {
  const [district, setDistrict] = useState(defaultDistrict);
  const [selectedCropCode, setSelectedCropCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const {
    crops,
    status: cropsStatus,
    error: cropsError,
    reload: reloadCrops,
  } = useDistrictCrops(district);

  const handleDistrictChange = (nextDistrict) => {
    setDistrict(nextDistrict);
    setSelectedCropCode("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const selectedCrop = crops.find((c) => c.code === selectedCropCode);
    if (!district || !selectedCrop) {
      setError("Please select a district and an available crop.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await onAddCrop({
        crop: selectedCrop.name,
        commodityCode: selectedCrop.code,
        district,
      });

      if (!result.added) {
        setError(result.message);
        return;
      }

      setSelectedCropCode("");
    } catch (err) {
      setError(err.message || "Unable to fetch live prices for this crop.");
    } finally {
      setSubmitting(false);
    }
  };

  const cropPlaceholder =
    cropsStatus === "loading"
      ? "Loading crops for district..."
      : cropsStatus === "error"
        ? "Unable to load crops"
        : crops.length === 0
          ? "No recent crops available"
          : `Select a crop (${crops.length} available)`;

  return (
    <section className="mt-8 rounded-3xl border border-[#DCE4D6] bg-white p-5 shadow-sm sm:p-6">
      <h2 className="flex items-center gap-2 text-base font-bold text-[#203B2B]">
        <span>🔍</span> Add &amp; Track Live Crop Prices
      </h2>
      <p className="mt-1 text-xs text-[#607064]">
        Select a Punjab district and crop to fetch live government prices via
        Cloudflare Worker and store it in your session watchlist.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <FormField label="District" htmlFor="track-district-select" required>
            <select
              id="track-district-select"
              value={district}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className={controlClass}
            >
              {punjabDistricts.map((d) => (
                <option key={d} value={d}>
                  {d} District
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="sm:col-span-5">
          <FormField
            label="Crop (by Commodity Code)"
            htmlFor="track-crop-select"
            required
          >
            <select
              id="track-crop-select"
              value={selectedCropCode}
              onChange={(e) => {
                setSelectedCropCode(e.target.value);
                setError("");
              }}
              disabled={
                cropsStatus === "loading" ||
                cropsStatus === "error" ||
                crops.length === 0
              }
              className={controlClass}
            >
              <option value="">{cropPlaceholder}</option>
              {crops.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.name}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="flex items-end sm:col-span-3">
          <button
            type="submit"
            disabled={submitting || cropsStatus === "loading"}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#245B3F] px-5 font-semibold text-white shadow-sm transition hover:bg-[#19442D] disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? (
              <span>Fetching Live Price...</span>
            ) : (
              <>
                <span>Track Crop</span>
                <span>+</span>
              </>
            )}
          </button>
        </div>
      </form>

      {cropsStatus === "error" && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          <span>{cropsError}</span>
          <button
            type="button"
            onClick={reloadCrops}
            className="font-semibold underline"
          >
            Retry Crops
          </button>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          {error}
        </p>
      )}
    </section>
  );
}
