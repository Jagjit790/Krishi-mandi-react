// Pre-seeded sample farmer accounts for the frontend-only demo authentication.
// Note: This is an academic demonstration with no real backend or security guarantees.

export const initialSampleFarmers = [
  {
    id: "farmer-1",
    krishiId: "KID-10293",
    name: "Gurpreet Singh",
    state: "Punjab",
    district: "Ludhiana",
    block: "Jagraon",
    village: "Baddowal",
    pincode: "141001",
    gmail: "gurpreet.farmer@gmail.com",
    whatsapp: "9876543210",
  },
  {
    id: "farmer-2",
    krishiId: "KID-20455",
    name: "Harpreet Kaur",
    state: "Punjab",
    district: "Hoshiarpur",
    block: "Dasuya",
    village: "Urmar Tanda",
    pincode: "144204",
    gmail: "harpreet.kaur@gmail.com",
    whatsapp: "9814012345",
  },
];

// Starter tracked crops so Your Crops demonstrates list rendering immediately
export const initialTrackedCrops = [
  {
    id: "tc-1",
    crop: "Wheat",
    district: "Ludhiana",
    market: "Jagraon Mandi",
    modalPrice: 2460,
    minPrice: 2280,
    maxPrice: 2540,
    arrivalDate: "24/11/2026",
    lastUpdated: "Sample demo entry",
  },
  {
    id: "tc-2",
    crop: "Potato",
    district: "Jalandhar",
    market: "Nakodar Mandi",
    modalPrice: 1430,
    minPrice: 1120,
    maxPrice: 1580,
    arrivalDate: "24/11/2026",
    lastUpdated: "Sample demo entry",
  },
];
