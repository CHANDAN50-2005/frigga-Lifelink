# LifeLink — Intelligent Lost & Found Platform

**Tagline:** *Find What's Lost. Return What's Found.*

LifeLink is a full-stack MERN community lost-and-found platform that connects people who have lost belongings with people who have found them using a weighted intelligent matching engine, privacy-first location discovery, secure ownership verification, private in-app messaging, and two-sided handover recovery.

## Screenshots

### Home Page

![LifeLink item details page with item information and map location](screenshots/Screenshot%202026-12-31%20101917.png)

### Admin Analytics Dashboard

![LifeLink home page in dark theme](screenshots/Screenshot%202026-12-31%20101941.png)

### Account Registration

![LifeLink admin analytics dashboard](screenshots/Screenshot%202026-12-31%20102054.png)

### My Reports

![LifeLink account registration page](screenshots/Screenshot%202026-12-31%20102240.png)

### Item Details

![LifeLink user reports page](screenshots/Screenshot%202026-12-31%20102943.png)

---

## Key Features

- **Authentication & Role-Based Access:** JWT authentication, `bcryptjs` password hashing, protected routes, profile management, and separate `user` and `admin` roles.
- **Lost & Found Reporting:** Full CRUD for reports with category, color, brand, date, city/area, approximate coordinates, and Multer-validated image uploads (JPEG/PNG/WebP, max 5 MB) with live preview.
- **Pre-Submission Duplicate Detection:** Scans existing active reports of the same type before submission and surfaces similar listings.
- **Intelligent Matching Engine:** Automatically compares lost and found items using weighted scoring:
  - Category (**25%**)
  - Item Name via Fuse.js & token similarity (**20%**)
  - Location Proximity via city/area & Haversine distance (**20%**)
  - Color (**15%**)
  - Date Proximity (**10%**)
  - Description Similarity (**10%**)
  - Classifications: **Strong Match (85–100%)**, **Possible Match (65–84%)**, **Weak Match (40–64%)**; matches `<40%` are excluded by default.
- **Ownership Verification & Two-Sided Recovery:** Claimants answer private identifying questions (never exposed publicly). Finders review (`Pending` → `Under Review` → `Approved` / `Rejected`). Once approved, both Finder and Owner must confirm handover before the item is marked `Returned`.
- **Private Messaging & DB Notifications:** Internal conversations without exposing personal emails/phones, plus database-backed notifications with unread counts.
- **Location-Based Discovery:** Filter by city, area, category, date range, and distance radius with Grid & interactive **Leaflet** map views.
- **Admin Console & Analytics:** Dedicated admin layout with real-time MongoDB aggregations, **Recharts** visualizations, user suspension/activation, item moderation, and claim/recovery monitoring.
- **Theme Customization:** Light, Dark, and System Default theme switcher persisted in `localStorage`.

---

## Technology Stack

- **Frontend:** React.js (Vite), JavaScript, Tailwind CSS, React Router DOM, Axios, Lucide React, Framer Motion, Leaflet (`react-leaflet`), Recharts.
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Fuse.js, `express-rate-limit`, Helmet, Morgan.
- **Database:** MongoDB.

---

## Application Architecture

```text
Frigga-Lifelink/
├── server/
│   ├── config/          # MongoDB connection & admin seeding
│   ├── controllers/     # Auth, Items, Matches, Claims, Messages, Notifications, Recovery, Admin
│   ├── middleware/      # JWT auth, role guard, rate limiter, multer upload, centralized error handler
│   ├── models/          # Users, Items, Matches, Claims, Conversations, Messages, Notifications, Recoveries
│   ├── routes/          # Modular REST API routers
│   ├── services/        # Weighted Matching Engine, Duplicate Detection, Notification Service
│   ├── utils/           # ApiError, ApiResponse, asyncHandler
│   ├── tests/           # Automated API & matching engine integration tests
│   ├── app.js
│   └── server.js
└── client/
    └── src/
        ├── components/  # ItemCard, ReportForm, LocationMap, ThemeToggle, ProtectedRoute, SkeletonCard
        ├── context/     # AuthContext, ThemeContext, NotificationContext
        ├── layouts/     # PublicLayout, CustomerLayout, AdminLayout
        ├── pages/       # 15+ Public, Customer, and Admin pages
        ├── services/    # Axios API client & image URL resolver
        └── utils/       # Constants, badge helpers, Framer Motion variants
```

---

## Setup & Installation

### Prerequisites
- Node.js `v18+`
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string.

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Update server/.env with your MONGO_URI, JWT_SECRET, and ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev
```
The backend API runs on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`.

### 3. Running Automated Tests
```bash
cd server
npm test
```

---

## Known Limitations
- Image uploads are stored locally in `server/uploads/` (for cloud production, an object store such as S3 or Cloudinary is recommended).
- Notifications and messages refresh via polling (20s interval) rather than WebSockets.
- Map coordinates fall back to city-level approximate coordinates when a user does not share browser geolocation.

---

## AI Development Experience (Code0)

During development in VS Code, **Code0 (`frigga.code0`)** was used to assist with understanding, building, debugging, and verifying the codebase. Below are the documented activities:

1. **[Activity 1 — Backend Schema & Weighted Matching Engine Review]**
   - *How Code0 helped:* Used Code0 to analyze the 6-parameter weighted scoring formula (`Category 25%`, `Item Name 20%`, `Location 20%`, `Color 15%`, `Date 10%`, `Description 10%`) and Fuse.js integration.
   - *Independent verification:* Wrote and ran automated unit/integration tests in `server/tests/lifelink.test.js` to confirm scores, thresholds (`>=40%`), and duplicate match prevention.
   - *Outcome:* Verified accurate `Strong Match` / `Possible Match` / `Weak Match` classifications.

2. **[Activity 2 — Role-Based Access Control & Claim Privacy Audit]**
   - *How Code0 helped:* Reviewed `claimController.js` and `authMiddleware.js` to ensure `verificationAnswer` is never leaked publicly and only the finder or admin can approve claims.
   - *Independent verification:* Tested unauthorized approval (`403 Forbidden`) via Supertest.
   - *Outcome:* Confirmed strict ownership privacy and two-sided recovery state transitions.

3. **[Activity 3 — Frontend Theme & Responsive Layout Refactoring]**
   - *How Code0 helped:* Assisted with aligning Tailwind CSS Light/Dark/System tokens across `PublicLayout`, `CustomerLayout`, and `AdminLayout`.
   - *Independent verification:* Ran `npm run build` in `client/` and tested theme persistence in `localStorage` across routes.
   - *Outcome:* Clean production bundle with zero build errors and consistent Light/Dark UI.

4. **[Activity 4 — API Validation & Error Handling]**
   - *How Code0 helped:* Reviewed centralized `errorMiddleware.js` and `uploadMiddleware.js` for Multer file size/type rejections and Mongoose validation errors.
   - *Independent verification:* Verified invalid file types, oversized uploads, and duplicate registrations return structured JSON error responses.
   - *Outcome:* Consistent `ApiError` / `ApiResponse` contracts across all endpoints.
