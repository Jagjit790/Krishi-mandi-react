// Shared formatting and display helper functions

export function formatPrice(value) {
  if (value === null || value === undefined || value === "" || !Number.isFinite(Number(value))) {
    return "—";
  }
  return `₹${Math.round(Number(value)).toLocaleString("en-IN")}`;
}

export function formatRupees(value) {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    !Number.isFinite(Number(value))
  ) {
    return "Unavailable";
  }
  return `₹${Math.round(Number(value)).toLocaleString("en-IN")}`;
}

// Parses DD/MM/YYYY into a JavaScript Date object
export function parseArrivalDate(value) {
  if (!value) return null;
  const parts = String(value).trim().split("/");
  if (parts.length !== 3) return null;

  const [day, month, year] = parts.map(Number);
  const date = new Date(year, month - 1, day);

  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

export function formatDisplayDate(date) {
  if (!date) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getCropEmoji(name) {
  if (!name) return "🌱";
  const lower = name.toLowerCase();
  if (lower.includes("wheat")) return "🌾";
  if (lower.includes("rice") || lower.includes("paddy") || lower.includes("basmati")) return "🌾";
  if (lower.includes("potato")) return "🥔";
  if (lower.includes("onion")) return "🧅";
  if (lower.includes("tomato")) return "🍅";
  if (lower.includes("cotton")) return "☁️";
  if (lower.includes("maize")) return "🌽";
  if (lower.includes("mustard")) return "🌼";
  if (lower.includes("sugarcane")) return "🎋";
  return "🌱";
}
