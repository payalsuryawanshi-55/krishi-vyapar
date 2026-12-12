# Krishi Vyapar Management System

A full-stack, mobile-first **Agricultural Trading & Business Management ERP** built with the **MERN** stack for family-owned grain trading businesses in India.

## 1. Real-World Business Problem
Traditional village-based grain traders manage farmer purchases, advance payments, weight/rate deductions, inventory batches, mandi sales, and expenses on paper registers—leading to calculation errors, advance-adjustment disputes, and slow farmer billing. **Krishi Vyapar** digitizes the entire workflow with **integer-paise financial accuracy**, **immutable farmer ledgers**, **Hindi-first mobile UX (PWA)**, and **WhatsApp/SMS bill sharing**.

## 2. Key Features & Modules
- **Authentication & RBAC**: JWT + `bcryptjs` authentication, Owner & Employee roles, Owner-controlled user management (`/users`).
- **Farmer Management & Ledger**: Farmer registration (`FRM-XXXX`), search/filter, immutable chronological ledger (`FarmerLedger`), and historical filtering.
- **Crops & Seasons**: Dynamic crops (`quintal` / `kg`), configurable rate deductions, and multi-year seasons (Rabi, Kharif, Zaid).
- **Crop Purchases**: Independent backend recalculation of `Net Weight = Gross - Tare`, `Final Qty = Net - Qty Deduction`, `Final Rate = Ref Rate - Rate Deduction`, `Gross Amount`, advance adjustment, and immediate payments inside MongoDB multi-document transactions.
- **Advances & Payments**: Transaction-safe advance and payment recording with overpayment protection.
- **Inventory & Mandi Sales**: Batch-level stock tracking (`STOCK_IN` / `STOCK_OUT`), overselling prevention, buyer/mandi sales, and expenses.
- **PDF Receipts & WhatsApp/SMS Sharing**: Devanagari-supported PDF receipts (`NotoSansDevanagari.ttf`) via `PDFKit`, Excel exports via `ExcelJS`, and editable Hindi/English WhatsApp & SMS bill previews.
- **PWA & Hindi-First UX**: Installable Android PWA (`manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`), offline status banner, and Hindi/English toggle.

## 3. Technology Stack
- **Frontend**: React.js, Vite, Tailwind CSS v4, Redux Toolkit, React Router DOM, React Hook Form, Zod, Axios, Lucide React, Sonner
- **Backend**: Node.js, Express.js (CommonJS), MongoDB, Mongoose ODM, JWT, `bcryptjs`, Zod, Helmet, CORS, `express-rate-limit`, Morgan, `PDFKit`, `ExcelJS`
- **Testing**: Jest, Supertest

## 4. Architecture & Folder Structure
```text
Agri-Krishi/
├── backend/
│   ├── src/
│   │   ├── config/       # env.js (Zod), db.js (Mongoose + DNS SRV fix)
│   │   ├── controllers/  # auth, farmer, master, transaction, report
│   │   ├── middleware/   # auth (protect, authorize), validate, errorHandler
│   │   ├── models/       # 19 Mongoose schemas
│   │   ├── routes/       # /api/auth, /api/farmers, /api/master, /api/transactions, /api/reports
│   │   ├── services/     # purchaseService, advanceService, paymentService, saleService, ledgerService
│   │   ├── utils/        # money.js (paise), dateFilter.js (IST), ApiError, ApiResponse, seedOwner
│   │   └── validators/   # Zod request schemas
│   └── tests/            # Jest + Supertest suites
└── frontend/
    ├── public/           # manifest.webmanifest, sw.js, icon-192.png, icon-512.png
    └── src/              # components, features, hooks, layouts, pages, routes, services, store, utils
```

## 5. Local Installation & Setup
### Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed:owner
npm run dev
```
### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Required Environment Variables
**Backend (`backend/.env`)**:
- `NODE_ENV` (`development` | `production` | `test`)
- `PORT` (`5000`)
- `MONGO_URI` (MongoDB Atlas or local MongoDB URI)
- `JWT_SECRET` (minimum 16 characters)
- `JWT_EXPIRES_IN` (`7d`)
- `CLIENT_URL` (`http://localhost:5173` locally, or Vercel URL in production)

**Frontend (`frontend/.env`)**:
- `VITE_API_URL` (`http://localhost:5000/api` locally, or Render `/api` URL in production)

## 6. Testing
- **Backend**: `cd backend && npm test`
- **Frontend Build**: `cd frontend && npm run build`
- **Verified Test Results**:
  - Backend: `7` suites, `92` tests passed (reported from independent verification).
  - Frontend: `4` test files, `21` tests passed (reported from independent verification).

## 7. CodeZero Development Activities
1. **Purchase validation regression fix**: Fixed `kg`-to-`quintal` conversion in `purchaseService.js` and `PurchasesPage.jsx` live preview.
2. **Strict date-filter validation**: Implemented IST (`+05:30`) financial-year and custom date-range boundaries in `dateFilter.js`.
3. **WhatsApp/SMS bill-sharing tests**: Added `shareBill.test.js` covering `+91` mobile formatting, Hindi/English messages, and URL encoding.
4. **Frontend whitespace validation & HTTP 401 synchronization**: Synchronized Axios 401 token cleanup with Redux auth state and Zod input trimming.

## 8. Known Limitations
- **Large Frontend Bundle Warning**: `vite build` reports a chunk >500 kB (`index-*.js`); route-level code splitting (`React.lazy`) can be added in a future optimization.
- **Automated `mongodump` Backup**: Requires MongoDB Database Tools installed in system `PATH`.

## 9. Deployment (Render + Vercel)
- **Backend (Render)**: Root Directory `backend`, Build `npm install`, Start `npm start`, Health Check `/api/health`.
- **Frontend (Vercel)**: Framework `Vite`, Root Directory `frontend`, Build `npm run build`, Output `dist`, Environment Variable `VITE_API_URL=https://<render-app>.onrender.com/api`.
