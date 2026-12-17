# RentEase — Furniture, Appliance Rentals & Resale Platform

**RentEase** is a full-stack web and installable Progressive Web App (PWA) built for students, working professionals, and expats who relocate frequently and prefer flexible monthly furniture and home appliance rentals over high upfront purchases.

---

## Problem Statement & Objectives

Urban renters face high upfront costs when furnishing apartments, heavy logistics expenses when moving cities, rigid lease options, and unreliable after-sales servicing. RentEase addresses these challenges through:

- **Affordable Monthly Subscriptions**: Flexible **3, 6, 12, and 24-month** plans with automatic tenure discounts.
- **Multi-City & Cross-Border Fulfillment**: Domestic hubs across India (**Chennai, Bengaluru, Mumbai, Hyderabad, Pune, Delhi NCR**) and international hubs (**Singapore, Dubai, London**) with localized currency conversion (`INR`, `SGD`, `AED`, `GBP`) and postal code validation.
- **Lifecycle Support & Relocation**: Doorstep installation, free preventive maintenance, technician dispatch, one-click tenure extensions, and scheduled return pickups.
- **Certified Second-Hand Resale Store**: Ex-rental furniture and appliances graded (`Mint`, `Gently Used`, `Refurbished`) with inspection notes and warranty coverage.
- **Operations & Analytics Console**: Real-time KPIs, inventory CRUD, AI dynamic pricing recommendations (`@google/genai`), order/claim resolution, hub management, and CSV operations reporting.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Lucide Icons, `vite-plugin-pwa` (Workbox offline caching) |
| **Backend** | Node.js, Express 4 REST API (`server.js`, `api/index.js` serverless entry for Vercel) |
| **Database** | MongoDB (`mongodb` native driver / MongoDB Atlas) with automatic local JSON fallback (`data/rentease.json`) |
| **Authentication** | `scrypt` password hashing, `timingSafeEqual` verification, HMAC-SHA256 signed Bearer tokens (`server/auth.js`) |
| **AI Pricing** | Google Gemini API (`@google/genai`) server-side pricing recommendations (`server/pricingAi.js`) |
| **Deployment** | Vercel (`vercel.json` + `api/index.js`) or any Node.js host (`npm start`) |

---

## Key Features

### Customer Storefront & Portal
- **Browse & Filter Catalog**: Filter by category (`Furniture`, `Appliances`, `Combos`), search by keyword, sort by popularity or monthly rent, and switch delivery cities with localized pricing.
- **Product Quick-View Modal**: Inspect dimensions, stock availability in the selected hub, tenure discounts (3 / 6 / 12 / 24 months), security deposit, and free-delivery thresholds.
- **Rental Bag & Delivery Scheduling**: Persistent cart (`localStorage`), real-time postal/PIN code serviceability check, full street address capture, delivery date scheduling, and atomic stock reservation on checkout.
- **My Orders Dashboard**: Track active subscriptions, extend rental tenures (+3 / +6 / +12 months), schedule return pickups, raise maintenance/relocation support tickets, and view past rental & resale orders.
- **Certified Resale Marketplace**: Filter second-hand units by category and condition grade and purchase outright with warranty.

### Admin & Operations Console
- **Executive KPI Summary**: Tracks **Active Rentals**, **Monthly Recurring Revenue (MRR)**, **Fleet Utilization (%)**, **Customer Retention (%)**, **Average Maintenance Resolution Time (hrs)**, **Resale Revenue**, **Open Tickets**, and **Disputed Claims**, plus city and category breakdowns.
- **Needs Attention Queue**: Highlights open maintenance tickets, scheduled deliveries, pending pickups, disputed orders, and low-stock SKUs (`<= 2` units).
- **Inventory & Image Management**: Create, edit, restock, toggle storefront visibility, delete products (guarded against active orders), and upload product images (`/api/admin/upload-image`).
- **AI Dynamic Pricing**: Request server-side Gemini pricing recommendations per product/city/tenure/demand context and apply recommended rent/deposit/resale values.
- **Orders, Claims & Maintenance**: Progress order lifecycles (`Scheduled` -> `Out for Delivery` -> `Active` -> `Returned` with automatic stock restoration), log/clear damage claims, and assign field technicians to resolve tickets.
- **Hubs, Customers & CSV Export**: Add or pause domestic/international service hubs, manage customer account status (`Active` / `Suspended`) or city, and export a multi-section CSV operations report.

---

## Project Structure

```text
rentease/
├── api/
│   └── index.js                # Vercel serverless Express entry point
├── data/
│   └── rentease.json           # Local JSON store fallback (gitignored)
├── public/                     # PWA icons & SVG assets
├── server/
│   ├── routes/
│   │   ├── admin.js            # Admin overview, CRUD, uploads, orders, tickets, hubs, users
│   │   ├── auth.js             # Register, login, session (/me), admin-claim & admin-login
│   │   ├── customer.js         # My rentals, checkout, extend/pickup, maintenance, resale buy
│   │   └── public.js           # Health, catalog, serviceability check, resale, AI pricing
│   ├── auth.js                 # scrypt hashing & HMAC token signing/verification
│   ├── helpers.js              # Upload path, URL sanitization, postal validation, date helpers
│   ├── pricingAi.js            # Gemini AI dynamic pricing engine
│   └── store.js                # MongoDB + JSON dual persistence, seed data, KPI computations
├── shared/
│   └── pricing.js              # Shared tenure discount & currency conversion logic
├── src/
│   ├── assets/images/          # Product & hero photography
│   ├── components/
│   │   ├── admin/              # Modular Admin dashboard sections, modals & CSV export
│   │   ├── AdminConsoleView.jsx
│   │   ├── AuthModal.jsx
│   │   ├── CartDrawer.jsx
│   │   ├── MyRentalsView.jsx
│   │   ├── Navbar.jsx
│   │   ├── PWAComponents.jsx
│   │   ├── ProductDetailModal.jsx
│   │   ├── ProductVisual.jsx
│   │   ├── ResaleView.jsx
│   │   └── Storefront.jsx
│   ├── lib/api.js              # Frontend REST API client
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example                # Environment variable template
├── PRD.md                      # Product Requirements & API Contract summary
├── package.json
├── server.js                   # Express app factory & local/Node server entrypoint
├── vercel.json                 # Vercel build & rewrite rules
└── vite.config.js              # Vite + Tailwind + VitePWA configuration
```

---

## API Endpoints Reference

| Method & Path | Auth | Description |
| :--- | :--- | :--- |
| `GET /api/health` | Public | Health check & active storage backend (`mongodb` or `local-json`) |
| `GET /api/catalog?city=` | Public | Active rental products, service areas, and business profile |
| `GET /api/service-areas/check?city=&pincode=` | Public | Validate domestic/international postal code serviceability |
| `GET /api/resale?city=` | Public | Certified second-hand resale listings |
| `POST /api/pricing/recommend` | Public | Gemini AI dynamic pricing recommendation |
| `POST /api/auth/register` | Public | Register customer account and receive Bearer token |
| `POST /api/auth/login` | Public | Sign in to customer account |
| `GET /api/auth/me` | Bearer | Retrieve authenticated user profile |
| `GET /api/auth/admin-status` | Public | Check whether `ADMIN_PASSCODE` or first-run claim is active |
| `POST /api/auth/admin-claim` | Public | One-time admin passcode setup (disabled if `ADMIN_PASSCODE` env is set) |
| `POST /api/auth/admin-login` | Public | Sign in to Admin Console with passcode |
| `GET /api/rentals/mine` | Customer | List customer's rental orders, maintenance tickets, and resale orders |
| `POST /api/rentals` | Customer | Place rental order with city, postal, and stock checks |
| `PATCH /api/rentals/:id/action` | Customer | `extend` tenure or `schedule_pickup` |
| `POST /api/maintenance` | Customer | Submit repair, replacement, relocation, or inspection ticket |
| `POST /api/resale/buy` | Customer | Purchase certified second-hand unit |
| `GET /api/admin/overview` | Admin | KPI summary, inventory, orders, tickets, hubs, resale, and users |
| `POST /api/admin/upload-image` | Admin | Upload base64 JPEG/PNG/WebP product image (<= 2 MB) |
| `POST/PATCH/DELETE /api/admin/products` | Admin | Create, update, restock, toggle, or delete catalog products |
| `POST /api/admin/products/:id/apply-ai-price` | Admin | Apply AI pricing recommendation to a product |
| `POST/PATCH /api/admin/resale` | Admin | Create or update resale listings |
| `PATCH /api/admin/resale-orders/:id` | Admin | Update resale order fulfillment status |
| `PATCH /api/admin/orders/:id` | Admin | Update rental order status, damage claim amount, and notes |
| `PATCH /api/admin/tickets/:id` | Admin | Assign technician, update status, and log resolution notes |
| `POST/PATCH /api/admin/service-areas` | Admin | Add or update delivery cities, fees, SLAs, and currencies |
| `PATCH /api/admin/users/:id` | Admin | Suspend/activate customer accounts or change hub city |

---

## Local Setup & Running

### Prerequisites
- **Node.js 20+** (recommended Node 22+)
- **MongoDB** (optional for local dev — falls back to `data/rentease.json` when `MONGODB_URI` is unset)

### Steps
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your values:
   ```env
   MONGODB_URI=mongodb+srv://<user>:<encoded-password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   MONGODB_DB_NAME=rentease
   SESSION_SECRET=your-32-plus-char-random-secret
   ADMIN_PASSCODE=your-admin-passcode
   GEMINI_API_KEY=your-gemini-api-key
   ```
3. **Run in development mode** (Express API + Vite middleware on port `3000`):
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.
4. **Build and run in production mode**:
   ```bash
   npm run build
   # Linux/macOS:
   npm start
   # Windows PowerShell:
   $env:NODE_ENV='production'; node server.js
   ```
5. **Run syntax verification**:
   ```bash
   npm run lint
   ```

---

## Deploying to Vercel

1. Push the repository to GitHub (`git add . && git commit -m "Ready for deploy" && git push origin main`).
2. Import the repository at [vercel.com/new](https://vercel.com/new). Vercel automatically reads `vercel.json` (`npm run build`, output directory `dist`, `/api/*` rewritten to `api/index.js`).
3. Add the following **Environment Variables** in Vercel Project Settings:
   - `MONGODB_URI` (URL-encode special characters like `@` as `%40` in the password)
   - `MONGODB_DB_NAME` (`rentease`)
   - `SESSION_SECRET` (32+ random characters)
   - `ADMIN_PASSCODE` (your chosen Admin Console passcode)
   - `GEMINI_API_KEY` *(optional, enables AI dynamic pricing)*
4. Deploy and verify `https://<your-app>.vercel.app/api/health` returns `{"ok":true,"service":"RentEase API","storage":"mongodb"}`.
