// Verified coordinates (latitude, longitude) for active Punjab APMC mandis,
// looked up against OpenStreetMap Nominatim (never guessed or invented).
// Mandis not present in this verified table are excluded from OSRM profit ranking
// with a clear explanation shown to the farmer.

function canonicalMarketKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s*\(\s*/g, "(")
    .replace(/\s*\)\s*/g, ")")
    .replace(/\s+/g, " ");
}

const rawVerifiedMandiCoordinates = {
  "jagraon apmc": { lat: 30.80417, lon: 75.475364, district: "Ludhiana" },
  "khanna apmc": { lat: 30.700625, lon: 76.222076, district: "Ludhiana" },
  "machhiwara apmc": { lat: 30.915461, lon: 76.199289, district: "Ludhiana" },
  "doraha apmc": { lat: 30.798873, lon: 76.037291, district: "Ludhiana" },
  "sahnewal apmc": { lat: 30.840206, lon: 75.983601, district: "Ludhiana" },
  "samrala apmc": { lat: 30.836876, lon: 76.191376, district: "Ludhiana" },
  "sidhwan bet apmc": { lat: 30.928648, lon: 75.473546, district: "Ludhiana" },
  "hathur apmc": { lat: 30.604723, lon: 75.430031, district: "Ludhiana" },
  "maloud apmc": { lat: 30.633518, lon: 75.935976, district: "Ludhiana" },

  "adampur apmc": { lat: 31.431072, lon: 75.716153, district: "Jalandhar" },
  "jalandhar city(jalandhar) apmc": { lat: 31.292231, lon: 75.567888, district: "Jalandhar" },
  "nakodar apmc": { lat: 31.126436, lon: 75.476138, district: "Jalandhar" },
  "phillaur apmc": { lat: 31.018294, lon: 75.783912, district: "Jalandhar" },
  "shahkot apmc": { lat: 31.083106, lon: 75.336671, district: "Jalandhar" },
  "bhogpur apmc": { lat: 31.553675, lon: 75.641914, district: "Jalandhar" },
  "goraya apmc": { lat: 31.120832, lon: 75.778705, district: "Jalandhar" },
  "mehatpur apmc": { lat: 31.050305, lon: 75.475945, district: "Jalandhar" },
  "lohian khas apmc": { lat: 31.165431, lon: 75.196492, district: "Jalandhar" },

  "hoshiarpur apmc": { lat: 31.532852, lon: 75.902548, district: "Hoshiarpur" },
  "garh shankar apmc": { lat: 31.215472, lon: 76.142689, district: "Hoshiarpur" },
  "garh shankar(mahalpur) apmc": { lat: 31.361805, lon: 76.038907, district: "Hoshiarpur" },
  "garhshankar(kotfatuhi) apmc": { lat: 31.27204, lon: 75.972134, district: "Hoshiarpur" },
  "mukerian apmc": { lat: 31.94205, lon: 75.612191, district: "Hoshiarpur" },
  "mukerian(talwara) apmc": { lat: 31.94791, lon: 75.863828, district: "Hoshiarpur" },
  "dasuya apmc": { lat: 31.814321, lon: 75.657303, district: "Hoshiarpur" },
  "tanda urmur apmc": { lat: 31.672798, lon: 75.637619, district: "Hoshiarpur" },

  "patiala apmc": { lat: 30.330199, lon: 76.400766, district: "Patiala" },
  "rajpura apmc": { lat: 30.477686, lon: 76.593766, district: "Patiala" },
  "samana apmc": { lat: 30.146833, lon: 76.187642, district: "Patiala" },
  "nabha apmc": { lat: 30.373995, lon: 76.152867, district: "Patiala" },
  "patran apmc": { lat: 29.955425, lon: 76.051697, district: "Patiala" },
  "ghanaur apmc": { lat: 30.331268, lon: 76.612, district: "Patiala" },

  "rayya apmc": { lat: 31.540009, lon: 75.232033, district: "Amritsar" },
  "attari apmc": { lat: 31.600851, lon: 74.60606, district: "Amritsar" },
  "jandiala guru apmc": { lat: 31.560856, lon: 75.027608, district: "Amritsar" },
  "chogawan apmc": { lat: 31.663463, lon: 75.122237, district: "Amritsar" },

  "patti apmc": { lat: 31.280236, lon: 74.855187, district: "Tarn Taran" },
  "harike apmc": { lat: 31.167477, lon: 74.944863, district: "Tarn Taran" },

  "fazilka apmc": { lat: 30.40321, lon: 74.031061, district: "Fazilka" },
  "abohar apmc": { lat: 30.145054, lon: 74.19566, district: "Fazilka" },
  "jalalabad apmc": { lat: 30.606598, lon: 74.258109, district: "Fazilka" },

  "kharar apmc": { lat: 30.748844, lon: 76.642899, district: "SAS Nagar" },
  "kurali apmc": { lat: 30.831454, lon: 76.578476, district: "SAS Nagar" },
  "lalru apmc": { lat: 30.47971, lon: 76.794429, district: "SAS Nagar" },

  "bhagta bhai ka apmc": { lat: 30.483455, lon: 75.095928, district: "Bathinda" },
  "bhucho apmc": { lat: 30.21011, lon: 75.09528, district: "Bathinda" },

  "bassi pathana apmc": { lat: 30.689641, lon: 76.404239, district: "Fatehgarh Sahib" },
  "khamano apmc": { lat: 30.822229, lon: 76.35942, district: "Fatehgarh Sahib" },
  "sirhind apmc": { lat: 30.625015, lon: 76.385397, district: "Fatehgarh Sahib" },

  "gurdaspur apmc": { lat: 32.041913, lon: 75.400168, district: "Gurdaspur" },
  "dinanagar apmc": { lat: 32.133848, lon: 75.471988, district: "Gurdaspur" },
  "dhariwal apmc": { lat: 31.952066, lon: 75.321736, district: "Gurdaspur" },
  "kalanaur apmc": { lat: 32.012734, lon: 75.149574, district: "Gurdaspur" },

  "bhulath apmc": { lat: 31.555755, lon: 75.488383, district: "Kapurthala" },
  "bhulath(nadala) apmc": { lat: 31.54824, lon: 75.429532, district: "Kapurthala" },

  "dhuri apmc": { lat: 30.370827, lon: 75.864737, district: "Sangrur" },
  "ahmedgarh apmc": { lat: 30.677212, lon: 75.825815, district: "Sangrur" },
  "dhanaula apmc": { lat: 30.284456, lon: 75.572548, district: "Barnala" },
  "boha apmc": { lat: 29.835637, lon: 75.523882, district: "Mansa" },
  "bareta apmc": { lat: 29.861582, lon: 75.691481, district: "Mansa" },
  "nihal singh wala apmc": { lat: 30.589667, lon: 75.280514, district: "Moga" },
  "kotkapura apmc": { lat: 30.584286, lon: 74.808913, district: "Faridkot" },
  "muktsar apmc": { lat: 30.4692, lon: 74.5182, district: "Sri Muktsar Sahib" },
  "zira apmc": { lat: 30.971299, lon: 74.98818, district: "Ferozpur" },
  "morinda apmc": { lat: 30.790846, lon: 76.498451, district: "Rupnagar" },
};

export const verifiedMandiCoordinates = Object.fromEntries(
  Object.entries(rawVerifiedMandiCoordinates).map(([k, v]) => [
    canonicalMarketKey(k),
    v,
  ])
);

/**
 * Looks up verified coordinates for a mandi name returned by data.gov.in.
 * Normalizes whitespace and spaces around parentheses, and falls back to "<name> apmc".
 */
export function getVerifiedMandiCoordinates(marketName) {
  const key = canonicalMarketKey(marketName);
  if (!key) return null;

  if (verifiedMandiCoordinates[key]) {
    return verifiedMandiCoordinates[key];
  }

  if (!key.endsWith(" apmc") && verifiedMandiCoordinates[`${key} apmc`]) {
    return verifiedMandiCoordinates[`${key} apmc`];
  }

  return null;
}
