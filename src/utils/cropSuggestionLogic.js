import { cropCatalog, districtSoilHint, seasons, soils } from "../data/cropData.js";

const WATER_RANK = { low: 1, medium: 2, high: 3 };
const WATER_TEXT = {
  low: "little",
  medium: "moderate",
  high: "plenty of",
};

function shortLabel(list, value) {
  const match = list.find((item) => item.value === value);
  return match ? match.label.split(" (")[0] : value;
}

function getFitLabel(score) {
  if (score >= 80) return "Strong match";
  if (score >= 60) return "Good match";
  return "Limited match";
}

/**
 * Simple rule-based crop suggestion logic.
 * Max score = 100 (Season 40 + Soil 30 + Water 20 + District 10).
 */
export function getCropSuggestions({ district, season, soil, water }) {
  const usedSoil = soil === "auto" ? districtSoilHint[district] || "loam" : soil;
  const soilName = shortLabel(soils, usedSoil).toLowerCase();
  const seasonName = shortLabel(seasons, season);

  const suggestions = cropCatalog
    .filter((crop) => crop.seasons.includes(season))
    .map((crop) => {
      let score = 40; // Season matches
      const reasons = [`Grown in the ${seasonName} season`];
      const cautions = [];

      // 1. Check soil suitability
      if (crop.soils.includes(usedSoil)) {
        score += 30;
        reasons.push(`Suits ${soilName} soil`);
      } else {
        const idealSoils = crop.soils
          .map((s) => shortLabel(soils, s).toLowerCase())
          .join(" or ");
        cautions.push(
          `${soilName} soil is not ideal. This crop prefers ${idealSoils} soil.`
        );
      }

      // 2. Check water availability
      const waterGap = WATER_RANK[crop.water] - WATER_RANK[water];
      if (waterGap <= 0) {
        score += 20;
        reasons.push(
          crop.water === "low"
            ? "Needs very little irrigation"
            : `Your water supply covers its ${crop.water} water requirement`
        );
      } else if (waterGap === 1) {
        score += 8;
        cautions.push("Needs slightly more water than selected. Plan extra irrigation.");
      } else {
        cautions.push(
          `Needs ${WATER_TEXT[crop.water]} water, which is more than your available supply.`
        );
      }

      // 3. Check district suitability
      if (crop.bestDistricts.includes(district)) {
        score += 10;
        reasons.push(`Commonly grown in ${district}`);
      }

      return {
        ...crop,
        score,
        fit: getFitLabel(score),
        reasons,
        cautions,
      };
    })
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  return {
    usedSoil,
    soilLabel: shortLabel(soils, usedSoil),
    soilAssumed: soil === "auto",
    suggestions,
  };
}
