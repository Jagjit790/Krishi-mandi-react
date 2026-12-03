// Browser geolocation helper: maps Punjab GPS coordinates to the nearest Punjab district
// without external Nominatim requests (which browsers block via 403/User-Agent rules).

const PUNJAB_BOUNDS = {
  minLat: 29.5,
  maxLat: 32.65,
  minLon: 73.8,
  maxLon: 76.95,
};

// Official district headquarters coordinates for Punjab's 23 districts
const PUNJAB_DISTRICT_CENTERS = [
  { district: "Amritsar", lat: 31.634, lon: 74.8723 },
  { district: "Barnala", lat: 30.3745, lon: 75.5487 },
  { district: "Bathinda", lat: 30.211, lon: 74.9455 },
  { district: "Faridkot", lat: 30.6769, lon: 74.7583 },
  { district: "Fatehgarh Sahib", lat: 30.6435, lon: 76.397 },
  { district: "Fazilka", lat: 30.402, lon: 74.028 },
  { district: "Ferozpur", lat: 30.9257, lon: 74.6131 },
  { district: "Gurdaspur", lat: 32.0419, lon: 75.4053 },
  { district: "Hoshiarpur", lat: 31.5143, lon: 75.9115 },
  { district: "Jalandhar", lat: 31.326, lon: 75.5762 },
  { district: "Kapurthala", lat: 31.3801, lon: 75.38 },
  { district: "Ludhiana", lat: 30.901, lon: 75.8573 },
  { district: "Malerkotla", lat: 30.5305, lon: 75.8794 },
  { district: "Mansa", lat: 29.9885, lon: 75.4017 },
  { district: "Moga", lat: 30.8165, lon: 75.1717 },
  { district: "Pathankot", lat: 32.2643, lon: 75.6421 },
  { district: "Patiala", lat: 30.3398, lon: 76.3869 },
  { district: "Rupnagar", lat: 30.9661, lon: 76.5231 },
  { district: "Sangrur", lat: 30.2458, lon: 75.8421 },
  { district: "SAS Nagar", lat: 30.7046, lon: 76.7179 },
  { district: "Shaheed Bhagat Singh Nagar", lat: 31.1259, lon: 76.1186 },
  { district: "Sri Muktsar Sahib", lat: 30.4762, lon: 74.5122 },
  { district: "Tarn Taran", lat: 31.4517, lon: 74.928 },
];

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function detectNearestPunjabDistrict(lat, lon) {
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < PUNJAB_BOUNDS.minLat ||
    lat > PUNJAB_BOUNDS.maxLat ||
    lon < PUNJAB_BOUNDS.minLon ||
    lon > PUNJAB_BOUNDS.maxLon
  ) {
    return null;
  }

  let closest = null;
  let minDistance = Infinity;

  for (const entry of PUNJAB_DISTRICT_CENTERS) {
    const dist = haversineKm(lat, lon, entry.lat, entry.lon);
    if (dist < minDistance) {
      minDistance = dist;
      closest = entry.district;
    }
  }

  return closest;
}

export function parseCoordinateString(value) {
  const match = String(value || "").match(
    /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/
  );
  if (!match) return null;
  const lat = Number(match[1]);
  const lon = Number(match[2]);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return null;
  }
  return { lat, lon };
}

/**
 * Resolves the user's nearest Punjab district using browser geolocation and
 * local Punjab district center coordinates.
 */
export function getCurrentPunjabDistrict() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(
        new Error(
          "Your browser cannot detect location. Please select your district."
        )
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const detectedDistrict = detectNearestPunjabDistrict(
          latitude,
          longitude
        );

        if (!detectedDistrict) {
          reject(
            new Error(
              "Your detected location appears to be outside Punjab. Please select your district manually."
            )
          );
          return;
        }

        resolve(detectedDistrict);
      },
      (geoError) => {
        if (geoError.code === 1) {
          reject(
            new Error(
              "Location permission was denied. Please select your district."
            )
          );
          return;
        }
        reject(
          new Error(
            "Unable to detect your district right now. Please select it manually."
          )
        );
      },
      {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 300000,
      }
    );
  });
}
