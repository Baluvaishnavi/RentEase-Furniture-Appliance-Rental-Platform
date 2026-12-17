# RentEase — Furniture, Appliance Rentals & Resale Platform (PRD & Technical Architecture)

## 1. Executive Summary
RentEase enables urban students, professionals, and expats across India (Chennai, Bengaluru, Mumbai, Hyderabad, Pune, Delhi NCR) and international cross-border hubs (Singapore, Dubai, London) to rent essential furniture and home appliances on flexible monthly subscriptions or buy certified second-hand units outright.

## 2. Core Objectives & Implemented Capabilities
- **Responsive Web & Installable Mobile PWA**: Offline-capable Progressive Web App (`vite-plugin-pwa`) installable to iOS & Android home screens via manifest, PNG icons, and offline catalog caching.
- **Flexible Tenures & Cross-Border Fulfillment**: 3, 6, 12, and 24-month plans with localized FX billing (`INR`, `SGD`, `AED`, `GBP`), international postal code validation, and customs/freight fee transparency.
- **AI-Based Dynamic Pricing**: Server-side `@google/genai` (`gemini-4-hydrogen`) optimization evaluating real-time fleet utilization, hub demand, and resale residual value.
- **Certified Second-Hand Resale Marketplace**: Ex-rental furniture & appliances graded (`Mint`, `Gently Used`, `Refurbished`) with technician inspection logs, warranty coverage, and one-click buyouts.
- **Lifecycle Care & Operations Console**: Maintenance tickets, technician dispatch, tenure extensions, return pickup scheduling, and full admin CRUD for inventory, resale, orders, and global hubs.

## 3. Architecture & API Contract
- **Frontend**: HTML5, CSS3, JavaScript, React.js, Tailwind CSS, PWA Service Worker.
- **Backend**: Node.js + Express.js REST API (`server.js`), `@google/genai` server pricing engine (`server/pricingAi.js`), MongoDB (`MONGODB_URI` with local JSON fallback `data/rentease.json`).
- **Key Endpoints**:
  - `GET /api/catalog?city=<City>` — Active rental products & global hubs.
  - `GET /api/service-areas/check?city=<City>&pincode=<PostalCode>` — Domestic & international postal validation.
  - `GET /api/resale?city=<City>` · `POST /api/resale/buy` — Certified second-hand marketplace & checkout.
  - `POST /api/pricing/recommend` · `POST /api/admin/products/:id/apply-ai-price` — Gemini AI dynamic pricing.
  - `POST /api/auth/register` / `POST /api/auth/login` / `POST /api/auth/admin-login` — Customer & admin auth.
  - `GET /api/rentals/mine` · `POST /api/rentals` · `PATCH /api/rentals/:id/action` · `POST /api/maintenance`.
  - `GET /api/admin/overview`, `POST/PATCH /api/admin/products`, `POST/PATCH /api/admin/resale`, `POST/PATCH /api/admin/service-areas`.
