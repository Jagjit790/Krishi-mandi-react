import { useState } from "react";
import { getCropSuggestions } from "../utils/cropSuggestionLogic";
import { getCurrentPunjabDistrict } from "../utils/locationHelper";
import InfoBanner from "../components/InfoBanner";
import EmptyState from "../components/EmptyState";
import CropSuggestionForm from "../features/crop-suggestions/CropSuggestionForm";
import CropSuggestionCard from "../features/crop-suggestions/CropSuggestionCard";

export default function CropSuggestionsPage() {
  const [formValues, setFormValues] = useState({
    district: "",
    season: "",
    soil: "auto",
    water: "",
  });

  const [detecting, setDetecting] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (field === "district" && locationMessage) {
      setLocationMessage("");
    }
    if (error) setError("");
  };

  const handleDetectDistrict = async () => {
    setError("");
    setLocationMessage("");
    setDetecting(true);

    try {
      const detectedDistrict = await getCurrentPunjabDistrict();
      setFormValues((prev) => ({
        ...prev,
        district: detectedDistrict,
      }));
      setLocationMessage(
        `Detected your nearest district: ${detectedDistrict}, Punjab.`
      );
    } catch (err) {
      setError(
        err.message || "Unable to detect your district. Please select it manually."
      );
    } finally {
      setDetecting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!formValues.district || !formValues.season || !formValues.water) {
      setError("Please select your district, season, and water availability.");
      setResult(null);
      return;
    }

    const computed = getCropSuggestions(formValues);
    setResult({
      ...computed,
      district: formValues.district,
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="max-w-3xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#557A4D]">
          Rule-Based Crop Guidance
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Crop Suggestions
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#607064] sm:text-lg">
          Tell us your district, season, soil type, and water availability. We
          evaluate predefined crop rules in JavaScript and explain why each crop fits.
        </p>
      </div>

      <InfoBanner
        title="Curated Agronomic Rules (Static Reference Data)"
        description="Crop suitability rules (season +40, soil +30, water +20/+8, district +10) use curated Punjab guidance rather than a live soil/weather API. Clicking 'Check live mandi prices' queries data.gov.in."
      />

      <CropSuggestionForm
        formValues={formValues}
        onFieldChange={handleFieldChange}
        onDetectDistrict={handleDetectDistrict}
        detecting={detecting}
        locationMessage={locationMessage}
        onSubmit={handleSubmit}
        error={error}
      />

      {result && (
        <section className="mt-10" aria-live="polite">
          <h2 className="text-2xl font-semibold tracking-tight text-[#203B2B]">
            {result.suggestions.length} crop options for {result.district}
          </h2>

          {result.soilAssumed && (
            <p className="mt-2 text-sm leading-6 text-[#607064]">
              You chose &ldquo;Not sure&rdquo; for soil, so we used{" "}
              <strong>{result.soilLabel.toLowerCase()}</strong> as the typical
              soil for {result.district}.
            </p>
          )}

          {result.suggestions.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon="🌱"
                title="No crops matched that season"
                description="Try selecting a different farming season."
              />
            </div>
          ) : (
            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              {result.suggestions.map((crop) => (
                <CropSuggestionCard
                  key={crop.id}
                  crop={crop}
                  district={result.district}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </section>
  );
}
