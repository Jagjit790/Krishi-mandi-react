# Krishi Saathi 🌾

**Krishi Saathi** is a farmer-focused agricultural assistant platform built with **React + Vite** and a minimal **Express.js + MongoDB** backend to help farmers make informed decisions about crop selection, market prices, and selling opportunities across Punjab.

The platform provides access to government-reported mandi prices, historical price trends, mandi comparisons, route-based net profit estimation, crop suggestions, and persistent farmer crop tracking.

---

## Features

- **Mandi Prices:** View government-reported Punjab mandi prices by selecting a district and crop, with dynamic 60-day crop availability per district.
- **Historical Price Trends:** Explore date-wise modal price variations across available market records.
- **Mandi Comparison:** Compare minimum, modal, and maximum prices across agricultural markets in a district.
- **Your Crops:** Automatically saves crops searched in Mandi Prices, allows manual crop tracking, live price refreshes, filtering, and deletion stored per farmer account in MongoDB.
- **Crop Suggestions:** Get rule-based crop recommendations based on district, season, soil type, and water availability, with direct links to live mandi prices.
- **Smart Mandi Finder:** Combine live mandi prices, verified APMC coordinates, OSRM driving distances, and harvest/fuel costs to rank markets by estimated net profit.
- **Location Detection:** Detect the nearest Punjab district using browser geolocation.
- **User Authentication:** Register to generate a unique `KID-xxxxxx` Krishi ID and log in with backend-verified OTP and JWT sessions.
- **Farmer Profile:** View and edit registered farmer profile details persisted in MongoDB.

---

## Technology Stack

### Frontend
- React 19
- Vite 6
- React Router DOM 7
- Tailwind CSS 4
- Zod
- JavaScript (ES Modules)

### Backend
- Node.js
- Express.js 4
- JSON Web Token (`jsonwebtoken`)

### Database
- MongoDB Atlas
- Mongoose 8 (`krishi_mandi` database, sharing `farmers` and `searchedcrops` collections)

### External Services and APIs
- **data.gov.in:** Government-reported agricultural market price data.
- **Cloudflare Workers:** CORS-enabled proxy forwarding mandi price queries to `data.gov.in` without exposing government API credentials in the browser.
- **OSRM (`router.project-osrm.org`):** Open Source Routing Machine for road driving distances and travel time estimation.

---

## System Architecture

Krishi Saathi uses a decoupled client-server architecture:

1. Farmers interact with the **React + Vite** single-page application in the browser.
2. Live mandi price requests from **Mandi Prices**, **Smart Mandi Finder**, and **Your Crops** are sent directly to the **Cloudflare Worker**, which securely attaches the private `data.gov.in` API credentials and returns live market records.
3. **Smart Mandi Finder** pairs market prices with verified Punjab APMC coordinates (`src/data/verifiedMandiCoordinates.js`) and queries **OSRM** for real road distances.
4. Authentication, farmer profiles, and user-specific tracked crops are sent via `/api/*` requests (proxied by Vite during local development) to the **Express.js** backend.
5. The **Express.js** server validates JWT tokens and reads/writes documents in **MongoDB Atlas** (`farmers` and `searchedcrops`).

---

## Project Structure

```text
krishi-saathi-react/
├── scripts/
│   └── dev.mjs                         # Launches Express backend + Vite frontend together
│
├── server/                             # Express.js + MongoDB + JWT backend
│   ├── config/
│   │   └── db.js                       # Cached Mongoose connection + demo farmer seeding
│   ├── middleware/
│   │   └── authMiddleware.js           # JWT signing, requireAuth, and optionalAuth
│   ├── models/
│   │   ├── Farmer.js                   # Farmer schema ("farmers" collection)
│   │   └── SearchedCrop.js             # Tracked crops schema ("searchedcrops" collection)
│   ├── routes/
│   │   ├── authRoutes.js               # Signup, OTP, login, profile endpoints
│   │   └── cropsRoutes.js              # Tracked crops CRUD endpoints
│   ├── .env.example
│   ├── index.js                        # Express server entry point
│   └── package.json
│
├── src/
│   ├── components/
│   │   ├── EmptyState.jsx
│   │   ├── FarmerWelcomeBanner.jsx
│   │   ├── Footer.jsx
│   │   ├── FormField.jsx
│   │   ├── InfoBanner.jsx
│   │   ├── Layout.jsx
│   │   ├── Navbar.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── context/
│   │   ├── AuthContext.jsx             # JWT session & auth actions
│   │   ├── CropsContext.jsx            # MongoDB-synced tracked crops state
│   │   └── contextObjects.js
│   │
│   ├── data/
│   │   ├── cropData.js                 # Punjab crop catalog & agronomic hints
│   │   ├── districts.js                # Punjab districts, API aliases & Indian states
│   │   └── verifiedMandiCoordinates.js # Verified Punjab APMC coordinates
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── LoginForm.jsx
│   │   │   └── SignupForm.jsx
│   │   ├── crop-suggestions/
│   │   │   ├── CropSuggestionCard.jsx
│   │   │   └── CropSuggestionForm.jsx
│   │   ├── mandi-prices/
│   │   │   ├── CropSelector.jsx
│   │   │   ├── LocationSelector.jsx
│   │   │   ├── MandiComparison.jsx
│   │   │   ├── MarketRecords.jsx
│   │   │   ├── PriceOverview.jsx
│   │   │   └── PriceTrendChart.jsx
│   │   ├── profile/
│   │   │   ├── ProfileDetails.jsx
│   │   │   └── ProfileEditForm.jsx
│   │   ├── smart-mandi/
│   │   │   ├── HarvestInputForm.jsx
│   │   │   ├── MandiProfitCards.jsx
│   │   │   └── MandiProfitTable.jsx
│   │   └── your-crops/
│   │       ├── TrackCropForm.jsx
│   │       └── TrackedCropCard.jsx
│   │
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useDistrictCrops.js
│   │   ├── useMandiPrices.js
│   │   ├── useSmartMandiFinder.js
│   │   └── useTrackedCrops.js
│   │
│   ├── pages/
│   │   ├── CropSuggestionsPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── MandiPricesPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── SignupPage.jsx
│   │   ├── SmartMandiFinderPage.jsx
│   │   └── YourCropsPage.jsx
│   │
│   ├── services/
│   │   ├── backendApi.js               # Express API client with JWT helper
│   │   ├── mandiApi.js                 # Cloudflare Worker mandi prices service
│   │   └── osrmService.js              # OSRM driving route service
│   │
│   ├── utils/
│   │   ├── cropSuggestionLogic.js
│   │   ├── formatters.js
│   │   ├── locationHelper.js
│   │   ├── mandiCalculations.js
│   │   └── validationSchemas.js
│   │
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

*Generated build files (`dist/`), dependencies (`node_modules/`), and environment files (`.env*`) are excluded from version control.*

---

## Prerequisites

Make sure the following are installed or configured:

- Node.js (v18+ recommended)
- npm
- Git
- MongoDB Atlas cluster or local MongoDB instance
- Deployed Cloudflare Worker proxy for `data.gov.in` mandi API requests

---

## Installation and Setup

### 1. Navigate to the project directory
```powershell
cd krishi-saathi-react
```

### 2. Install frontend and backend dependencies
```powershell
npm install
npm --prefix server install
```

### 3. Configure backend environment variables (`server/.env`)
Copy `server/.env.example` to `server/.env` and fill in your credentials:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_random_jwt_secret
CLIENT_ORIGIN=http://localhost:5173
```

> **Important:** Never commit `server/.env`, `.env.local`, database connection strings, JWT secrets, or API keys to GitHub.

### 4. Configure frontend environment variables (`.env.local`, optional)
In local development, `vite.config.js` automatically proxies `/api/*` requests to `http://localhost:5000`, and `src/services/mandiApi.js` defaults to the configured Cloudflare Worker URL.

If overriding in `.env.local` (or production hosting):

```env
VITE_API_BASE_URL=https://your-cloudflare-worker.workers.dev
VITE_BACKEND_URL=http://localhost:5000
```

### 5. Cloudflare Worker Configuration
The Cloudflare Worker acts as a CORS-enabled proxy between the React frontend and `data.gov.in`. Keep these secrets stored in Cloudflare Worker environment settings (never in React `VITE_*` variables):

```env
DATA_GOV_API_KEY=your_data_gov_api_key
DATA_GOV_RESOURCE_ID=your_resource_id
```

---

## Run Locally

Start both the **Express backend (`http://localhost:5000`)** and **Vite frontend (`http://localhost:5173`)** together:

```powershell
npm run dev
```

Open the application in your browser:

`http://localhost:5173`

You can also run the two servers separately if preferred:

```powershell
# Terminal 1 – Express backend
npm run dev:server

# Terminal 2 – Vite frontend
npm run dev:client
```

---

## Available Backend API Routes

| API Endpoint | Method | Auth | Description |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Public | Check Express server and MongoDB connection state |
| `/api/auth/demo-farmers` | `GET` | Public | List seeded demo farmer accounts |
| `/api/auth/signup` | `POST` | Public | Register a new farmer, generate unique `KID-xxxxxx`, and issue JWT |
| `/api/auth/send-otp` | `POST` | Public | Verify `krishiId` exists and generate 6-digit OTP in MongoDB |
| `/api/auth/login` | `POST` | Public | Verify OTP against MongoDB and issue 7-day JWT session token |
| `/api/auth/me` | `GET` | JWT | Retrieve the currently authenticated farmer's profile |
| `/api/auth/profile` | `PUT` | JWT | Update the logged-in farmer's profile in MongoDB |
| `/api/crops` | `GET` | Optional JWT | Retrieve tracked crops for the authenticated farmer (or `GUEST`) |
| `/api/crops` | `POST` | Optional JWT | Save or update a tracked crop (manual add or Mandi Prices auto-save) |
| `/api/crops/:id` | `DELETE` | Optional JWT | Delete a user-owned tracked crop record |

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start both Express backend (`5000`) and Vite frontend (`5173`) |
| `npm run dev:client` | Start only the Vite frontend development server |
| `npm run dev:server` | Start only the Express backend with `--watch` |
| `npm run build` | Build the production React bundle (`dist/`) |
| `npm run preview` | Preview the production Vite build locally |
| `npm run lint` | Run ESLint checks across the React codebase |

---

## Deployment

- **Full-Stack on Vercel (Recommended):** Includes [`vercel.json`](./vercel.json) and `api/[...path].js` so Vercel serves both the Vite React frontend (`dist/`) and the Express backend (`/api/*`) from one deployment. Add these Environment Variables in **Vercel Project Settings → Environment Variables** and redeploy:
  - `MONGODB_URI` (your MongoDB Atlas connection string)
  - `JWT_SECRET` (random secret for signing JWTs)
  - `VITE_API_BASE_URL` (optional; defaults to the Cloudflare Worker URL)
- **Split Deployment (Vercel + Render):** Alternatively deploy `server/` separately on Render (`npm install` / `npm start` with `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`) and set `VITE_BACKEND_URL` in Vercel.
- **Cloudflare Worker:** Must remain deployed with `DATA_GOV_API_KEY` and approved frontend origins configured.

---

## Contributors

- **Jagjit Singh** – https://github.com/Jagjit790
- **Mohit Beetan** – https://github.com/MohitBeetan
- **Alok Kumar** – https://github.com/Alokkumar12345
- **Abhishek Jadon** – https://github.com/Abhishek99267

---

## Future Improvements

- Expand agricultural market and coordinate coverage beyond Punjab.
- Enhance crop recommendation rules with live weather and soil advisory APIs.
- Introduce additional historical market analytics and price alerts.
- Add real SMS/WhatsApp OTP gateway integration alongside Krishi ID login.

---

## License

This project was developed for academic purposes (INT252 – Web App Development with ReactJS).
