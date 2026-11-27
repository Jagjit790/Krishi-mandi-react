// Reusable OSRM (Open Source Routing Machine) driving-route service.
// Passes coordinates in longitude,latitude order as required by OSRM.

const OSRM_BASE_URL = "https://router.project-osrm.org/route/v1/driving";
const routeCache = new Map();

function buildRouteKey(start, end) {
  return `${start.lon.toFixed(4)},${start.lat.toFixed(4)}->${end.lon.toFixed(4)},${end.lat.toFixed(4)}`;
}

/**
 * Fetches driving distance (km) and duration (minutes) between two coordinates via OSRM.
 * Throws a clear error if OSRM returns no route or network request fails.
 */
export async function fetchOsrmDrivingRoute(start, end, { signal } = {}) {
  if (
    !start ||
    !end ||
    !Number.isFinite(Number(start.lat)) ||
    !Number.isFinite(Number(start.lon)) ||
    !Number.isFinite(Number(end.lat)) ||
    !Number.isFinite(Number(end.lon))
  ) {
    throw new Error("Valid start and destination coordinates are required.");
  }

  const cacheKey = buildRouteKey(start, end);
  if (routeCache.has(cacheKey)) {
    return routeCache.get(cacheKey);
  }

  // OSRM requires longitude,latitude order
  const coords = `${start.lon},${start.lat};${end.lon},${end.lat}`;
  const url = `${OSRM_BASE_URL}/${coords}?overview=false`;

  const response = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  const data = await response.json().catch(() => null);
  const route = data?.routes?.[0];

  if (
    !response.ok ||
    !data ||
    data.code !== "Ok" ||
    !route ||
    !Number.isFinite(route.distance) ||
    route.distance <= 0
  ) {
    throw new Error(
      data?.message || "OSRM could not find a driving route to this mandi."
    );
  }

  const result = {
    distanceKm: route.distance / 1000,
    durationMinutes: Number.isFinite(route.duration)
      ? Math.round(route.duration / 60)
      : null,
  };

  routeCache.set(cacheKey, result);
  return result;
}
