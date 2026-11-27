// Predefined sample mandi price records (INR per quintal / 100 kg).
// NOTE: This is academic sample/demo data for offline learning, NOT live government mandi prices.

export const sampleMandiPrices = [
  // Ludhiana - Wheat (multiple markets & dates for comparison and trend chart)
  { id: "m-1", district: "Ludhiana", market: "Ludhiana Grain Market", commodity: "Wheat", variety: "PBW-343", minPrice: 2290, modalPrice: 2425, maxPrice: 2510, arrivalDate: "24/11/2026" },
  { id: "m-2", district: "Ludhiana", market: "Jagraon Mandi", commodity: "Wheat", variety: "HD-3086", minPrice: 2310, modalPrice: 2460, maxPrice: 2540, arrivalDate: "24/11/2026" },
  { id: "m-3", district: "Ludhiana", market: "Khanna Mandi", commodity: "Wheat", variety: "HD-2967", minPrice: 2280, modalPrice: 2395, maxPrice: 2480, arrivalDate: "24/11/2026" },
  { id: "m-4", district: "Ludhiana", market: "Ludhiana Grain Market", commodity: "Wheat", variety: "PBW-343", minPrice: 2270, modalPrice: 2390, maxPrice: 2475, arrivalDate: "22/11/2026" },
  { id: "m-5", district: "Ludhiana", market: "Jagraon Mandi", commodity: "Wheat", variety: "HD-3086", minPrice: 2295, modalPrice: 2415, maxPrice: 2495, arrivalDate: "20/11/2026" },
  { id: "m-6", district: "Ludhiana", market: "Khanna Mandi", commodity: "Wheat", variety: "HD-2967", minPrice: 2250, modalPrice: 2370, maxPrice: 2440, arrivalDate: "18/11/2026" },

  // Ludhiana - Maize & Paddy
  { id: "m-7", district: "Ludhiana", market: "Ludhiana Grain Market", commodity: "Maize", variety: "Yellow", minPrice: 1920, modalPrice: 2080, maxPrice: 2180, arrivalDate: "24/11/2026" },
  { id: "m-8", district: "Ludhiana", market: "Samrala Mandi", commodity: "Maize", variety: "Hybrid", minPrice: 1960, modalPrice: 2130, maxPrice: 2220, arrivalDate: "24/11/2026" },
  { id: "m-9", district: "Ludhiana", market: "Samrala Mandi", commodity: "Maize", variety: "Hybrid", minPrice: 1900, modalPrice: 2040, maxPrice: 2140, arrivalDate: "21/11/2026" },
  { id: "m-10", district: "Ludhiana", market: "Khanna Mandi", commodity: "Paddy (Common)", variety: "PR-126", minPrice: 2200, modalPrice: 2320, maxPrice: 2360, arrivalDate: "24/11/2026" },
  { id: "m-11", district: "Ludhiana", market: "Jagraon Mandi", commodity: "Paddy (Common)", variety: "PR-121", minPrice: 2220, modalPrice: 2345, maxPrice: 2390, arrivalDate: "24/11/2026" },

  // Jalandhar - Potato, Wheat, Maize
  { id: "m-12", district: "Jalandhar", market: "Jalandhar Sabzi Mandi", commodity: "Potato", variety: "Kufri Jyoti", minPrice: 1180, modalPrice: 1380, maxPrice: 1520, arrivalDate: "24/11/2026" },
  { id: "m-13", district: "Jalandhar", market: "Nakodar Mandi", commodity: "Potato", variety: "Kufri Pukhraj", minPrice: 1220, modalPrice: 1430, maxPrice: 1580, arrivalDate: "24/11/2026" },
  { id: "m-14", district: "Jalandhar", market: "Phillaur Mandi", commodity: "Potato", variety: "Local", minPrice: 1120, modalPrice: 1310, maxPrice: 1460, arrivalDate: "24/11/2026" },
  { id: "m-15", district: "Jalandhar", market: "Jalandhar Sabzi Mandi", commodity: "Potato", variety: "Kufri Jyoti", minPrice: 1150, modalPrice: 1330, maxPrice: 1490, arrivalDate: "22/11/2026" },
  { id: "m-16", district: "Jalandhar", market: "Nakodar Mandi", commodity: "Potato", variety: "Kufri Pukhraj", minPrice: 1190, modalPrice: 1360, maxPrice: 1510, arrivalDate: "20/11/2026" },
  { id: "m-17", district: "Jalandhar", market: "Jalandhar Cantt Mandi", commodity: "Wheat", variety: "HD-3086", minPrice: 2300, modalPrice: 2410, maxPrice: 2490, arrivalDate: "24/11/2026" },
  { id: "m-18", district: "Jalandhar", market: "Phillaur Mandi", commodity: "Maize", variety: "Desi", minPrice: 1950, modalPrice: 2100, maxPrice: 2210, arrivalDate: "23/11/2026" },

  // Hoshiarpur - Potato, Maize, Wheat
  { id: "m-19", district: "Hoshiarpur", market: "Hoshiarpur Mandi", commodity: "Potato", variety: "Kufri Jyoti", minPrice: 1200, modalPrice: 1400, maxPrice: 1540, arrivalDate: "24/11/2026" },
  { id: "m-20", district: "Hoshiarpur", market: "Dasuya Mandi", commodity: "Potato", variety: "Kufri Bahar", minPrice: 1250, modalPrice: 1460, maxPrice: 1600, arrivalDate: "24/11/2026" },
  { id: "m-21", district: "Hoshiarpur", market: "Tanda Urmur Mandi", commodity: "Potato", variety: "Local", minPrice: 1170, modalPrice: 1350, maxPrice: 1490, arrivalDate: "24/11/2026" },
  { id: "m-22", district: "Hoshiarpur", market: "Garhshankar Mandi", commodity: "Potato", variety: "Kufri Jyoti", minPrice: 1210, modalPrice: 1420, maxPrice: 1560, arrivalDate: "22/11/2026" },
  { id: "m-23", district: "Hoshiarpur", market: "Hoshiarpur Mandi", commodity: "Maize", variety: "Hybrid", minPrice: 2010, modalPrice: 2150, maxPrice: 2260, arrivalDate: "24/11/2026" },
  { id: "m-24", district: "Hoshiarpur", market: "Dasuya Mandi", commodity: "Maize", variety: "Yellow", minPrice: 1980, modalPrice: 2110, maxPrice: 2210, arrivalDate: "23/11/2026" },
  { id: "m-25", district: "Hoshiarpur", market: "Tanda Urmur Mandi", commodity: "Wheat", variety: "PBW-550", minPrice: 2280, modalPrice: 2405, maxPrice: 2490, arrivalDate: "24/11/2026" },

  // Amritsar - Basmati Rice, Onion, Wheat
  { id: "m-26", district: "Amritsar", market: "Amritsar Bhagtanwala Mandi", commodity: "Basmati Rice", variety: "1121 Basmati", minPrice: 3650, modalPrice: 3920, maxPrice: 4180, arrivalDate: "24/11/2026" },
  { id: "m-27", district: "Amritsar", market: "Jandiala Guru Mandi", commodity: "Basmati Rice", variety: "1509 Basmati", minPrice: 3420, modalPrice: 3680, maxPrice: 3890, arrivalDate: "24/11/2026" },
  { id: "m-28", district: "Amritsar", market: "Rayya Mandi", commodity: "Basmati Rice", variety: "1121 Basmati", minPrice: 3600, modalPrice: 3850, maxPrice: 4050, arrivalDate: "21/11/2026" },
  { id: "m-29", district: "Amritsar", market: "Amritsar Vallah Sabzi Mandi", commodity: "Onion", variety: "Nasik Red", minPrice: 2100, modalPrice: 2450, maxPrice: 2700, arrivalDate: "24/11/2026" },
  { id: "m-30", district: "Amritsar", market: "Jandiala Guru Mandi", commodity: "Onion", variety: "Desi", minPrice: 2050, modalPrice: 2350, maxPrice: 2580, arrivalDate: "23/11/2026" },
  { id: "m-31", district: "Amritsar", market: "Amritsar Bhagtanwala Mandi", commodity: "Wheat", variety: "HD-3086", minPrice: 2320, modalPrice: 2440, maxPrice: 2520, arrivalDate: "24/11/2026" },

  // Patiala - Tomato, Wheat, Paddy
  { id: "m-32", district: "Patiala", market: "Patiala Sanauri Adda Mandi", commodity: "Tomato", variety: "Hybrid", minPrice: 1650, modalPrice: 1920, maxPrice: 2180, arrivalDate: "24/11/2026" },
  { id: "m-33", district: "Patiala", market: "Rajpura Mandi", commodity: "Tomato", variety: "Desi", minPrice: 1580, modalPrice: 1840, maxPrice: 2060, arrivalDate: "24/11/2026" },
  { id: "m-34", district: "Patiala", market: "Patiala Sanauri Adda Mandi", commodity: "Tomato", variety: "Hybrid", minPrice: 1500, modalPrice: 1780, maxPrice: 2010, arrivalDate: "21/11/2026" },
  { id: "m-35", district: "Patiala", market: "Nabha Mandi", commodity: "Wheat", variety: "PBW-725", minPrice: 2310, modalPrice: 2430, maxPrice: 2505, arrivalDate: "24/11/2026" },
  { id: "m-36", district: "Patiala", market: "Samana Mandi", commodity: "Paddy (Common)", variety: "PR-126", minPrice: 2240, modalPrice: 2350, maxPrice: 2410, arrivalDate: "24/11/2026" },

  // Bathinda - Cotton, Mustard, Wheat, Barley
  { id: "m-37", district: "Bathinda", market: "Bathinda Grain Market", commodity: "Cotton", variety: "American Narma", minPrice: 6650, modalPrice: 7020, maxPrice: 7340, arrivalDate: "24/11/2026" },
  { id: "m-38", district: "Bathinda", market: "Rampura Phul Mandi", commodity: "Cotton", variety: "Narma", minPrice: 6720, modalPrice: 7110, maxPrice: 7420, arrivalDate: "24/11/2026" },
  { id: "m-39", district: "Bathinda", market: "Bathinda Grain Market", commodity: "Cotton", variety: "American Narma", minPrice: 6580, modalPrice: 6940, maxPrice: 7210, arrivalDate: "21/11/2026" },
  { id: "m-40", district: "Bathinda", market: "Maur Mandi", commodity: "Mustard", variety: "Raya", minPrice: 5250, modalPrice: 5540, maxPrice: 5790, arrivalDate: "24/11/2026" },
  { id: "m-41", district: "Bathinda", market: "Bathinda Grain Market", commodity: "Barley", variety: "PL-426", minPrice: 1850, modalPrice: 2020, maxPrice: 2150, arrivalDate: "24/11/2026" },

  // Fazilka - Cotton, Mustard, Wheat
  { id: "m-42", district: "Fazilka", market: "Abohar Mandi", commodity: "Cotton", variety: "American Narma", minPrice: 6750, modalPrice: 7140, maxPrice: 7460, arrivalDate: "24/11/2026" },
  { id: "m-43", district: "Fazilka", market: "Fazilka Grain Market", commodity: "Cotton", variety: "Desi Kapas", minPrice: 6550, modalPrice: 6920, maxPrice: 7240, arrivalDate: "24/11/2026" },
  { id: "m-44", district: "Fazilka", market: "Jalalabad Mandi", commodity: "Mustard", variety: "RH-749", minPrice: 5300, modalPrice: 5610, maxPrice: 5850, arrivalDate: "23/11/2026" },

  // Sangrur - Wheat, Paddy, Moong
  { id: "m-45", district: "Sangrur", market: "Sangrur Grain Market", commodity: "Wheat", variety: "HD-3086", minPrice: 2300, modalPrice: 2435, maxPrice: 2515, arrivalDate: "24/11/2026" },
  { id: "m-46", district: "Sangrur", market: "Sunam Mandi", commodity: "Paddy (Common)", variety: "PR-126", minPrice: 2230, modalPrice: 2340, maxPrice: 2395, arrivalDate: "24/11/2026" },
  { id: "m-47", district: "Sangrur", market: "Dhuri Mandi", commodity: "Moong", variety: "SML-668", minPrice: 7200, modalPrice: 7650, maxPrice: 7980, arrivalDate: "23/11/2026" },

  // Moga - Wheat, Paddy, Sunflower
  { id: "m-48", district: "Moga", market: "Moga Grain Market", commodity: "Wheat", variety: "PBW-725", minPrice: 2295, modalPrice: 2420, maxPrice: 2490, arrivalDate: "24/11/2026" },
  { id: "m-49", district: "Moga", market: "Bagha Purana Mandi", commodity: "Paddy (Common)", variety: "PR-121", minPrice: 2210, modalPrice: 2330, maxPrice: 2380, arrivalDate: "24/11/2026" },
  { id: "m-50", district: "Moga", market: "Moga Grain Market", commodity: "Sunflower", variety: "Hybrid", minPrice: 5400, modalPrice: 5720, maxPrice: 5980, arrivalDate: "22/11/2026" },

  // Remaining Punjab districts (ensuring every district in the dropdown has valid sample records)
  { id: "m-51", district: "Barnala", market: "Barnala Grain Market", commodity: "Wheat", variety: "HD-2967", minPrice: 2285, modalPrice: 2400, maxPrice: 2485, arrivalDate: "24/11/2026" },
  { id: "m-52", district: "Barnala", market: "Tapa Mandi", commodity: "Cotton", variety: "Narma", minPrice: 6600, modalPrice: 6950, maxPrice: 7260, arrivalDate: "24/11/2026" },
  { id: "m-53", district: "Faridkot", market: "Faridkot Grain Market", commodity: "Cotton", variety: "American Narma", minPrice: 6620, modalPrice: 6980, maxPrice: 7300, arrivalDate: "24/11/2026" },
  { id: "m-54", district: "Faridkot", market: "Kotkapura Mandi", commodity: "Wheat", variety: "HD-3086", minPrice: 2290, modalPrice: 2410, maxPrice: 2495, arrivalDate: "24/11/2026" },
  { id: "m-55", district: "Fatehgarh Sahib", market: "Sirhind Mandi", commodity: "Wheat", variety: "PBW-343", minPrice: 2305, modalPrice: 2430, maxPrice: 2510, arrivalDate: "24/11/2026" },
  { id: "m-56", district: "Fatehgarh Sahib", market: "Bassi Pathana Mandi", commodity: "Paddy (Common)", variety: "PR-126", minPrice: 2225, modalPrice: 2335, maxPrice: 2390, arrivalDate: "24/11/2026" },
  { id: "m-57", district: "Ferozpur", market: "Ferozpur City Mandi", commodity: "Basmati Rice", variety: "1121 Basmati", minPrice: 3580, modalPrice: 3820, maxPrice: 4040, arrivalDate: "24/11/2026" },
  { id: "m-58", district: "Ferozpur", market: "Zira Mandi", commodity: "Mustard", variety: "Raya", minPrice: 5220, modalPrice: 5490, maxPrice: 5720, arrivalDate: "23/11/2026" },
  { id: "m-59", district: "Gurdaspur", market: "Batala Mandi", commodity: "Basmati Rice", variety: "1121 Basmati", minPrice: 3620, modalPrice: 3890, maxPrice: 4120, arrivalDate: "24/11/2026" },
  { id: "m-60", district: "Gurdaspur", market: "Gurdaspur Grain Market", commodity: "Wheat", variety: "HD-3086", minPrice: 2290, modalPrice: 2415, maxPrice: 2490, arrivalDate: "24/11/2026" },
  { id: "m-61", district: "Kapurthala", market: "Phagwara Mandi", commodity: "Potato", variety: "Kufri Jyoti", minPrice: 1190, modalPrice: 1390, maxPrice: 1530, arrivalDate: "24/11/2026" },
  { id: "m-62", district: "Kapurthala", market: "Sultanpur Lodhi Mandi", commodity: "Maize", variety: "Hybrid", minPrice: 1970, modalPrice: 2120, maxPrice: 2230, arrivalDate: "24/11/2026" },
  { id: "m-63", district: "Malerkotla", market: "Malerkotla Grain Market", commodity: "Wheat", variety: "HD-3086", minPrice: 2310, modalPrice: 2440, maxPrice: 2525, arrivalDate: "24/11/2026" },
  { id: "m-64", district: "Malerkotla", market: "Ahmedgarh Mandi", commodity: "Onion", variety: "Red", minPrice: 2080, modalPrice: 2380, maxPrice: 2620, arrivalDate: "24/11/2026" },
  { id: "m-65", district: "Mansa", market: "Mansa Grain Market", commodity: "Cotton", variety: "American Narma", minPrice: 6680, modalPrice: 7050, maxPrice: 7360, arrivalDate: "24/11/2026" },
  { id: "m-66", district: "Mansa", market: "Budhlada Mandi", commodity: "Bajra", variety: "Desi", minPrice: 2200, modalPrice: 2390, maxPrice: 2520, arrivalDate: "23/11/2026" },
  { id: "m-67", district: "Pathankot", market: "Pathankot Grain Market", commodity: "Maize", variety: "Local", minPrice: 1950, modalPrice: 2090, maxPrice: 2200, arrivalDate: "24/11/2026" },
  { id: "m-68", district: "Pathankot", market: "Sujanpur Mandi", commodity: "Basmati Rice", variety: "1509 Basmati", minPrice: 3400, modalPrice: 3650, maxPrice: 3870, arrivalDate: "24/11/2026" },
  { id: "m-69", district: "Rupnagar", market: "Rupnagar Mandi", commodity: "Maize", variety: "Hybrid", minPrice: 1990, modalPrice: 2140, maxPrice: 2250, arrivalDate: "24/11/2026" },
  { id: "m-70", district: "Rupnagar", market: "Morinda Mandi", commodity: "Wheat", variety: "PBW-725", minPrice: 2295, modalPrice: 2410, maxPrice: 2490, arrivalDate: "24/11/2026" },
  { id: "m-71", district: "SAS Nagar", market: "Kharar Mandi", commodity: "Wheat", variety: "HD-3086", minPrice: 2315, modalPrice: 2445, maxPrice: 2530, arrivalDate: "24/11/2026" },
  { id: "m-72", district: "SAS Nagar", market: "Dera Bassi Mandi", commodity: "Tomato", variety: "Hybrid", minPrice: 1680, modalPrice: 1950, maxPrice: 2200, arrivalDate: "24/11/2026" },
  { id: "m-73", district: "Shaheed Bhagat Singh Nagar", market: "Nawanshahr Mandi", commodity: "Potato", variety: "Kufri Jyoti", minPrice: 1210, modalPrice: 1410, maxPrice: 1550, arrivalDate: "24/11/2026" },
  { id: "m-74", district: "Shaheed Bhagat Singh Nagar", market: "Banga Mandi", commodity: "Maize", variety: "Hybrid", minPrice: 1980, modalPrice: 2135, maxPrice: 2240, arrivalDate: "24/11/2026" },
  { id: "m-75", district: "Sri Muktsar Sahib", market: "Muktsar Grain Market", commodity: "Cotton", variety: "American Narma", minPrice: 6700, modalPrice: 7080, maxPrice: 7390, arrivalDate: "24/11/2026" },
  { id: "m-76", district: "Sri Muktsar Sahib", market: "Malout Mandi", commodity: "Gram", variety: "Desi Chana", minPrice: 5450, modalPrice: 5780, maxPrice: 6040, arrivalDate: "23/11/2026" },
  { id: "m-77", district: "Tarn Taran", market: "Tarn Taran Mandi", commodity: "Basmati Rice", variety: "1121 Basmati", minPrice: 3640, modalPrice: 3900, maxPrice: 4150, arrivalDate: "24/11/2026" },
  { id: "m-78", district: "Tarn Taran", market: "Patti Mandi", commodity: "Wheat", variety: "HD-3086", minPrice: 2290, modalPrice: 2410, maxPrice: 2485, arrivalDate: "24/11/2026" },
];
