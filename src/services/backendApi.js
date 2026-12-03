// Client API helper for Express + MongoDB backend (/api/auth/* and /api/crops/*).
// In development, Vite proxies /api requests to http://localhost:5000.

const BACKEND_BASE = (import.meta.env?.VITE_BACKEND_URL || "").replace(/\/$/, "");
const AUTH_TOKEN_KEY = "krishi_auth_token";

export function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browser contexts
  }
}

export function clearAuthToken() {
  setAuthToken("");
}

async function apiRequest(path, { method = "GET", body, sendAuth = false } = {}) {
  const headers = { Accept: "application/json" };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (sendAuth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${BACKEND_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.success) {
    const fallbackMessage =
      response.status >= 500 && !data
        ? "Backend server is not responding on port 5000. Start the app with `npm run dev`."
        : `Request failed (HTTP ${response.status}).`;
    const err = new Error(data?.message || fallbackMessage);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export function signupFarmer(formData) {
  return apiRequest("/api/auth/signup", {
    method: "POST",
    body: formData,
  });
}

export function requestLoginOtp(krishiId) {
  return apiRequest("/api/auth/send-otp", {
    method: "POST",
    body: { krishiId },
  });
}

export function verifyLoginOtp({ krishiId, otp }) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: { krishiId, otp },
  });
}

export function fetchCurrentFarmer() {
  return apiRequest("/api/auth/me", {
    method: "GET",
    sendAuth: true,
  });
}

export function updateFarmerProfile(updatedData) {
  return apiRequest("/api/auth/profile", {
    method: "PUT",
    body: updatedData,
    sendAuth: true,
  });
}

export function fetchTrackedCrops() {
  return apiRequest("/api/crops", {
    method: "GET",
    sendAuth: true,
  });
}

export function saveTrackedCrop({
  crop,
  commodityCode = "",
  district,
  records = [],
  mode = "upsert",
}) {
  return apiRequest("/api/crops", {
    method: "POST",
    body: { crop, commodityCode, district, records, mode },
    sendAuth: true,
  });
}

export function removeTrackedCrop(id) {
  return apiRequest(`/api/crops/${encodeURIComponent(id)}`, {
    method: "DELETE",
    sendAuth: true,
  });
}
