# Krishi Saathi – React JS + Vite (Cloudflare Worker + OSRM Integration)

A beginner-friendly **React JS + Vite + Tailwind CSS** agricultural assistant using:
- **Cloudflare Worker Proxy (`VITE_API_BASE_URL`):** `https://gov-api-proxy.singhjagjit3914.workers.dev/api/mandi-prices` for live `data.gov.in` Punjab mandi records.
- **Browser Geolocation + OSRM:** Real farmer coordinates + Open Source Routing Machine (`router.project-osrm.org`) driving distances to verified Punjab APMC mandis (`src/data/verifiedMandiCoordinates.js`).
- **Curated Agronomic Rules:** Static Punjab crop suitability rules (`src/data/cropData.js`, `src/utils/cropSuggestionLogic.js`) linked to live mandi prices.
- **Demo Auth, Profile & Session Your Crops:** In-memory React Context state (no database persistence on reload yet).

## Environment Setup
1. Copy `.env.example` to `.env.local`:
   ```powershell
   Copy-Item .env.example .env.local
   ```
2. Set your Cloudflare Worker URL in `.env.local`:
   ```env
   VITE_API_BASE_URL=https://gov-api-proxy.singhjagjit3914.workers.dev
   ```

## Run Locally
```powershell
npm install
npm run dev
```

## Production Build & Preview
```powershell
npm run build
npm run preview
```
