import FormField from "../../components/FormField";
import { punjabDistricts } from "../../data/districts";
import { seasons, soils, waterLevels } from "../../data/cropData";

const selectClass =
  "min-h-12 w-full rounded-xl border border-[#DCE4D6] bg-[#F5F1E6] px-4 text-sm text-[#203B2B] outline-none focus:border-[#245B3F] focus:ring-2 focus:ring-[#A9C5A0]";

export default function CropSuggestionForm({
  formValues,
  onFieldChange,
  onDetectDistrict,
  detecting = false,
  locationMessage = "",
  onSubmit,
  error,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="mt-8 rounded-2xl border border-[#DCE4D6] bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="District" htmlFor="cs-district" required>
          <div className="flex gap-2">
            <select
              id="cs-district"
              name="district"
              value={formValues.district}
              onChange={(e) => onFieldChange("district", e.target.value)}
              className={selectClass}
            >
              <option value="">Select district</option>
              {punjabDistricts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onDetectDistrict}
              disabled={detecting}
              className="min-h-12 shrink-0 rounded-xl border border-[#DCE4D6] bg-[#F5F1E6] px-4 text-sm font-semibold text-[#203B2B] transition-colors hover:bg-[#E5EBDD] disabled:cursor-wait disabled:opacity-60"
            >
              {detecting ? "Detecting..." : "📍 Detect"}
            </button>
          </div>
          {locationMessage && (
            <p role="status" className="mt-2 text-xs font-medium text-[#557A4D]">
              {locationMessage}
            </p>
          )}
        </FormField>

        <FormField label="Season" htmlFor="cs-season" required>
          <select
            id="cs-season"
            name="season"
            value={formValues.season}
            onChange={(e) => onFieldChange("season", e.target.value)}
            className={selectClass}
          >
            <option value="">Select season</option>
            {seasons.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Soil Type" htmlFor="cs-soil">
          <select
            id="cs-soil"
            name="soil"
            value={formValues.soil}
            onChange={(e) => onFieldChange("soil", e.target.value)}
            className={selectClass}
          >
            {soils.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Water Availability" htmlFor="cs-water" required>
          <select
            id="cs-water"
            name="water"
            value={formValues.water}
            onChange={(e) => onFieldChange("water", e.target.value)}
            className={selectClass}
          >
            <option value="">Select water availability</option>
            {waterLevels.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        className="mt-6 min-h-12 w-full rounded-xl bg-[#245B3F] px-8 font-semibold text-white transition hover:bg-[#19442D] sm:w-auto"
      >
        Find Suitable Crops →
      </button>
    </form>
  );
}
