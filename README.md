# RythuSaathi – Smart Government Scheme Assistant for Farmers

**Tagline:** *"Your Farming Partner, Your Government Benefits."*

RythuSaathi is a modern, multilingual, farmer-friendly full-stack web application built for the **NEXITH-26** hackathon. It helps Indian farmers discover verified central government agricultural schemes, check indicative eligibility, prepare required documents, follow step-by-step application guides, and ask questions in simple language.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Recharts
- **Backend:** Node.js, Express.js
- **Database:** SQLite via `sql.js` (pure JS/WASM, zero native compilation issues, persisted to `data/rythusaathi.sqlite`)
- **AI Assistant:** Supports `GEMINI_API_KEY` or `OPENAI_API_KEY` via `.env`, with a built-in context-aware rule-based fallback grounded in the SQLite scheme database
- **Languages:** English, Telugu (`తెలుగు`), Kannada (`ಕನ್ನಡ`), Hindi (`हिन्दी`)

## Included Verified Schemes

1. **PM-KISAN** — `https://pmkisan.gov.in/`
2. **Pradhan Mantri Fasal Bima Yojana (PMFBY)** — `https://pmfby.gov.in/`
3. **Kisan Credit Card (KCC)** — `https://www.myscheme.gov.in/schemes/kcc`
4. **Pradhan Mantri Krishi Sinchai Yojana (PMKSY)** — `https://pmksy.gov.in/`
5. **Soil Health Card Scheme** — `https://soilhealth.dac.gov.in/`
6. **PM-KUSUM** — `https://pmkusum.mnre.gov.in/`
7. **e-NAM** — `https://enam.gov.in/`
8. **Agriculture Infrastructure Fund (AIF)** — `https://agriinfra.dac.gov.in/`

## Demo Farmer Login (For Judges)

Click **Try Demo Farmer Login** on the landing page or login page, or use:
- **Mobile:** `9876543210`
- **Password:** `demo123`

## Running Locally

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3001`

## Production Build / Replit

```bash
npm run build
npm start
```

`.replit` is pre-configured to run `npm run build` and `npm start` serving both the API and built React app on a single port.

## Optional LLM Configuration

Copy `.env.example` to `.env` and add either:
- `GEMINI_API_KEY=...`
- `OPENAI_API_KEY=...`

If omitted, **Ask RythuSaathi** automatically runs in reliable rule-based fallback mode using verified scheme records from SQLite.

## Disclaimer

RythuSaathi is a prototype for farmer awareness and guidance. It does **not** guarantee eligibility, collect/store real Aadhaar or bank account numbers, or replace official government portals. Final approval always depends on official government verification. Sample notifications and nearby office listings are clearly labeled as demonstration data.
