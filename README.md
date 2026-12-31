<!-- ✦ LifeLink neon-glass theme: animated banner + typing tagline -->
<div align="center">

<img
  src="https://capsule-render.vercel.app/api?type=waving&color=0:073B3A,45:0F766E,100:312E81&height=210&section=header&text=LifeLink&fontSize=58&fontColor=E6FFFB&fontAlignY=38&desc=Find%20What's%20Lost.%20Return%20What's%20Found.&descAlignY=60&descSize=17&animation=twinkling"
  width="100%"
  alt="LifeLink animated teal and indigo banner"
/>

<a href="https://github.com/CHANDAN50-2005/frigga-Lifelink">
  <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=17&pause=1100&color=5EEAD4&center=true&vCenter=true&width=650&lines=A+smarter+way+to+reunite+people+with+their+belongings;Discover.+Match.+Verify.+Recover." alt="Animated LifeLink tagline" />
</a>

</div>

<div align="center">

# ✦ LifeLink
### Find What's Lost. Return What's Found.

**An intelligent, community-powered lost & found platform built to reconnect people with their belongings.**

<br/>

[![MongoDB](https://img.shields.io/badge/MongoDB-database-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express](https://img.shields.io/badge/Express.js-API-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-frontend-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-runtime-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/Project-Academic%20%2F%20Portfolio-blueviolet)](#)

<br/>

<a href="https://github.com/CHANDAN50-2005/frigga-Lifelink">
  <img src="https://img.shields.io/badge/Explore%20Repository-181717?style=for-the-badge&logo=github&logoColor=white" alt="Explore repository"/>
</a>

<br/><br/>

</div>

> [!IMPORTANT]
> LifeLink combines intelligent report matching, private ownership verification, and two-sided handover confirmation to make lost-and-found recovery safer and more organised.

---

<div align="center">

**Navigate**

[Overview](#1-project-name-and-description) ·
[Features](#2-features-and-functionality) ·
[Tech Stack](#3-technologies-used) ·
[Architecture](#4-application-architecture) ·
[Setup](#5-setup-and-installation) ·
[Run](#6-instructions-to-run-the-application) ·
[Screenshots](#7-screenshots) ·
[Code0](#8-ai-development-experience-code0) ·
[Development Activities](#9-specific-code0-development-activities) ·
[Limitations](#known-limitations)

</div>



---


<div align="center">

<a href="https://github.com/CHANDAN50-2005/frigga-Lifelink/stargazers">
  <img src="https://img.shields.io/github/stars/CHANDAN50-2005/frigga-Lifelink?style=for-the-badge&logo=github&color=0F766E&labelColor=0B1220" alt="GitHub stars"/>
</a>
<a href="https://github.com/CHANDAN50-2005/frigga-Lifelink/network/members">
  <img src="https://img.shields.io/github/forks/CHANDAN50-2005/frigga-Lifelink?style=for-the-badge&logo=github&color=312E81&labelColor=0B1220" alt="GitHub forks"/>
</a>
<a href="https://github.com/CHANDAN50-2005/frigga-Lifelink/issues">
  <img src="https://img.shields.io/github/issues/CHANDAN50-2005/frigga-Lifelink?style=for-the-badge&logo=github&color=0D9488&labelColor=0B1220" alt="Open issues"/>
</a>

</div>

##  At a Glance

<table>
  <tr>
    <td align="center" width="33%">
      <h3> Discover</h3>
      Browse found items and explore approximate locations.
    </td>
    <td align="center" width="33%">
      <h3> Match</h3>
      Compare reports using six weighted similarity signals.
    </td>
    <td align="center" width="33%">
      <h3> Recover</h3>
      Verify ownership privately and confirm the handover.
    </td>
  </tr>
</table>

---


<!-- ✦ Small GitHub-native interaction: expandable recovery challenge -->
<div align="center">

### ◈ Try the LifeLink recovery challenge

<sub>A tiny interactive walkthrough — open each panel to reveal what happens next.</sub>

</div>

<details>
<summary>🧭 <b>Scenario 01 · You lost your headphones</b> — what should you do?</summary>

Create a **Lost** report with the item name, category, colour, brand, date, location, description, and an optional image. LifeLink checks active reports of the opposite type for possible matches.

</details>

<details>
<summary>🔎 <b>Scenario 02 · LifeLink finds a possible match</b> — is the match confirmed?</summary>

Not yet. The weighted matching engine compares six signals. A match is a lead for the users to review, not proof of ownership. The claimant must privately answer the item-specific identifying question.

</details>

<details>
<summary>🤝 <b>Scenario 03 · The finder approves the claim</b> — when is recovery complete?</summary>

After approval, **both the finder and claimant confirm the handover**. Only then is the item marked as returned.

</details>

<details>
<summary>💡 <b>Bonus · Why keep verification private?</b></summary>

The identifying answer is not displayed on the public listing. This helps the finder distinguish a genuine claimant while keeping the verification detail private.

</details>

---

## 1. Project Name and Description

LifeLink is a full-stack MERN community lost-and-found platform. It connects people who have lost belongings with people who have found them using a weighted matching engine, privacy-conscious location discovery, secure ownership verification, private in-app messaging, and two-sided handover confirmation.

The application supports three connected experiences:

| Experience | What people can do |
| --- | --- |
| **Public** | Browse found items, view item details and approximate map locations, and create an account. |
| **Customer** | Report lost or found belongings, review potential matches, submit and review claims, message other users, and track recovery. |
| **Admin** | Review platform analytics, manage users, moderate item reports, review claims, and monitor recoveries. |

## 2. Features and Functionality

### Find and report belongings

- Create, view, update, and remove lost or found item reports.
- Add category, item name, color, brand, date, city, area, approximate coordinates, description, and an optional image.
- Upload JPEG, PNG, or WebP images up to 5 MB, with an immediate preview in the report form.
- Check for similar active reports before submitting to help reduce duplicate listings.
- Browse and filter found items by location, category, date, and distance; switch between grid and Leaflet map views.

### Match reports intelligently

When a new report is created, LifeLink compares it with active reports of the opposite type. The score uses six weighted signals:

| Signal | Weight |
| --- | ---: |
| Category | 25% |
| Item name (Fuse.js and token similarity) | 20% |
| Location proximity (city/area and Haversine distance) | 20% |
| Color | 15% |
| Date proximity | 10% |
| Description similarity | 10% |

Scores are grouped as **Strong Match (85-100%)**, **Possible Match (65-84%)**, and **Weak Match (40-64%)**. Results below 40% are excluded from the match list by default.

### Verify ownership and coordinate recovery

- A claimant privately answers an item-specific identifying question; the answer is not shown on the public listing.
- The finder can review a claim and move it through pending, under review, approved, or rejected states.
- After approval, both the finder and claimant confirm the handover before the item is marked returned.
- Private conversations and database-backed notifications help users coordinate without publishing personal contact details.

### Use the administration and personalization tools

- View MongoDB-backed analytics and Recharts visualizations.
- Manage user activation, moderate reports, review claims, and monitor recoveries.
- Choose Light, Dark, or System theme; the selection is stored in `localStorage`.
- Use the optional report assistant to turn a short note into structured item details. It uses Gemini when `GEMINI_API_KEY` is configured and falls back to local keyword-based assistance otherwise.

## 3. Technologies Used

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite, JavaScript, Tailwind CSS, React Router, Axios, Lucide React, Framer Motion |
| **Maps and charts** | Leaflet, React Leaflet, Recharts |
| **Backend** | Node.js, Express 5, Mongoose, Multer, Fuse.js |
| **Security and API support** | JWT (`jsonwebtoken`), `bcryptjs`, `express-rate-limit`, Helmet, CORS, Morgan |
| **Database** | MongoDB |
| **Testing tools** | Node.js test runner, Supertest |
| **Optional report-assistant provider** | Gemini API; local keyword-based fallback is available without a key |

## 4. Application Architecture

### System architecture

The architecture is organised into presentation, API, service, persistence, and external-assistance layers.

```mermaid
flowchart TB
    subgraph CLIENT["Presentation layer · React + Vite"]
        U["Public / Customer / Admin"]
        UI["Pages · Components · Layouts"]
        STATE["Auth · Theme · Notifications"]
        U --> UI
        UI <--> STATE
    end

    subgraph API["Application layer · Express 5"]
        ROUTES["REST API Routes"]
        MW["Authentication · Role checks · Validation"]
        CTRL["Controllers"]
        ROUTES --> MW --> CTRL
    end

    subgraph SERVICES["Business services"]
        MATCH["Weighted Matching Engine"]
        NOTIFY["Notification Service"]
        AI["Report Assistant"]
        CLAIM["Claim & Recovery Workflow"]
    end

    subgraph DATA["Persistence layer"]
        MODELS["Mongoose Models"]
        DB[("MongoDB")]
        FILES[("Local Item Uploads")]
        MODELS <--> DB
    end

    GEMINI["Gemini API · Optional"]

    UI -->|"Axios /api requests"| ROUTES
    CTRL --> MATCH
    CTRL --> NOTIFY
    CTRL --> CLAIM
    CTRL --> MODELS
    CTRL --> FILES
    MATCH --> MODELS
    NOTIFY --> MODELS
    CLAIM --> MODELS
    AI -. "Configured API key" .-> GEMINI
    CTRL -. "Optional assistance" .-> AI

    classDef client fill:#172554,stroke:#60a5fa,color:#eff6ff
    classDef api fill:#312e81,stroke:#a5b4fc,color:#eef2ff
    classDef service fill:#164e63,stroke:#67e8f9,color:#ecfeff
    classDef data fill:#14532d,stroke:#86efac,color:#f0fdf4
    classDef external fill:#581c87,stroke:#d8b4fe,color:#faf5ff
    class U,UI,STATE client
    class ROUTES,MW,CTRL api
    class MATCH,NOTIFY,AI,CLAIM service
    class MODELS,DB,FILES data
    class GEMINI external
```

### Matching and recovery lifecycle

```mermaid
flowchart TD
    A([User creates a lost / found report]) --> B[Validate and save report]
    B --> C[Find active reports of the opposite type]
    C --> D[Calculate six-signal similarity score]
    D --> E{Score ≥ 40%?}
    E -- Yes --> F[Create match and notify users]
    E -- No --> G[Keep report discoverable]
    F --> H[Claimant submits private identifying details]
    H --> I[Finder reviews ownership claim]
    I --> J{Claim approved?}
    J -- No --> K[Reject or keep under review]
    J -- Yes --> L[Both parties confirm handover]
    L --> M([Item marked as returned])
```

> **Animation note:** GitHub README files do not reliably support custom CSS animations. Mermaid diagrams provide interactive-looking, rendered architecture visuals, while actual motion can be added with an optimized GIF or short demo video hosted in the repository. Avoid embedding a non-existent GIF path; add one only after the animation asset has been created.

### Main user workflow

```mermaid
flowchart TD
    A[Register or sign in] --> B[Report a lost or found item]
    B --> C[Check for similar reports]
    C --> D[Save report and compare opposite-type listings]
    D --> E{Match score at least 40%?}
    E -->|Yes| F[Show match and notify both users]
    E -->|No| G[Keep report active for discovery]
    F --> H[Claimant submits private ownership details]
    H --> I[Finder reviews the claim]
    I --> J{Claim approved?}
    J -->|No| K[Claim rejected or remains under review]
    J -->|Yes| L[Both parties confirm handover]
    L --> N[Mark item returned]
```

### Repository structure

```text
Frigga-Lifelink/
|-- client/
|   |-- public/                  # Static assets
|   `-- src/
|       |-- assets/              # Images and bundled assets
|       |-- components/          # Shared UI, forms, maps, route guards
|       |-- context/             # Auth, theme, toast, notification state
|       |-- layouts/             # Public, customer, and admin shells
|       |-- pages/               # Route-level screens and admin pages
|       |-- services/            # Axios client and image URL handling
|       `-- utils/               # Categories, constants, UI helpers
|-- server/
|   |-- config/                  # MongoDB connection and admin seeding
|   |-- controllers/             # Request handlers for each API domain
|   |-- middleware/              # Auth, role checks, uploads, rate limits, errors
|   |-- models/                  # Mongoose data models
|   |-- routes/                  # REST API route definitions
|   |-- services/                # Matching, AI assistance, notifications
|   |-- tests/                   # API and matching integration tests
|   |-- utils/                   # Shared API response and async helpers
|   |-- uploads/                 # Locally stored item images
|   |-- app.js                   # Express app and API registration
|   `-- server.js                # Database connection and server startup
|-- screenshots/                 # README product screenshots
`-- README.md
```

### Main data domains

`User` · `Item` · `Match` · `Claim` · `Recovery` · `Conversation` · `Message` · `Notification`

## 5. Setup and Installation

### Prerequisites

- Node.js 18 or later and npm.
- MongoDB running locally or a MongoDB Atlas connection string.
- Git, if cloning the repository.

### Install dependencies

From the project root, install the backend and frontend packages in their own folders:

```bash
cd server
npm install
cd ../client
npm install
```

### Configure the backend

Create `server/.env` from the example file:

```bash
cd server
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed. Set values in `server/.env`:

| Variable | Purpose | Example/default |
| --- | --- | --- |
| `PORT` | Express server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/lifelink` |
| `JWT_SECRET` | Secret used to sign authentication tokens | Replace the example with a long random secret |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Allowed browser origin for CORS | `http://localhost:5173` |
| `ADMIN_EMAIL` | Email for the seeded admin account | Choose your admin email |
| `ADMIN_PASSWORD` | Password for the seeded admin account | Choose a strong password |
| `ADMIN_NAME` | Display name for the seeded admin | `Platform Admin` |
| `GEMINI_API_KEY` | Optional key for Gemini-powered report assistance | Omit to use the local fallback |

The server seeds the admin account at startup when `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set. Do not commit your populated `.env` file.

### Optional frontend API URL

The client defaults to `http://localhost:5000/api` in development. To point it at another backend, create `client/.env` and set:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

## 6. Instructions to Run the Application

Make sure MongoDB is running and the backend environment is configured. Start each development server in a separate terminal from the repository root.

**Terminal 1 - backend API:**

```bash
cd server
npm run dev
```

The API listens on `http://localhost:5000`. Check `http://localhost:5000/api/health` for the health response.

**Terminal 2 - React frontend:**

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in a browser. Create a regular account to use customer features. The admin account is seeded from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`.

**Production frontend build:**

```bash
cd client
npm run build
```

To run the automated backend/API suite, make sure MongoDB is available, then run:

```bash
cd server
npm test
```

## 7. Screenshots

The screenshots below show the public landing page, item details, registration, customer reports, and admin analytics. Select an image to view it at full size.

> **Optional motion showcase:** If you later record a short product walkthrough, place an optimized `lifelink-demo.gif` inside `screenshots/` and embed it here. A GIF can show the report-to-match-to-recovery journey; keep it short and compressed so the README remains quick to load.


<table>
  <tr>
    <td align="center"><a href="screenshots/Screenshot%202026-12-31%20101941.png"><img src="screenshots/Screenshot%202026-12-31%20101941.png" width="320" alt="LifeLink dark theme home page"></a><br><strong>Home page</strong></td>
    <td align="center"><a href="screenshots/Screenshot%202026-12-31%20101917.png"><img src="screenshots/Screenshot%202026-12-31%20101917.png" width="320" alt="LifeLink item details with approximate map"></a><br><strong>Item details and map</strong></td>
    <td align="center"><a href="screenshots/Screenshot%202026-12-31%20102054.png"><img src="screenshots/Screenshot%202026-12-31%20102054.png" width="320" alt="LifeLink admin analytics dashboard"></a><br><strong>Admin analytics</strong></td>
  </tr>
  <tr>
    <td align="center"><a href="screenshots/Screenshot%202026-12-31%20102240.png"><img src="screenshots/Screenshot%202026-12-31%20102240.png" width="320" alt="LifeLink account registration page"></a><br><strong>Registration</strong></td>
    <td align="center"><a href="screenshots/Screenshot%202026-12-31%20102943.png"><img src="screenshots/Screenshot%202026-12-31%20102943.png" width="320" alt="LifeLink customer My Reports page"></a><br><strong>My reports</strong></td>
  </tr>
</table>

## 8. AI Development Experience: Code0

During development in VS Code, the **[Code0 extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)** (`frigga.code0`) was used to help understand, build, debug, refactor, and verify parts of LifeLink. Code0 supported the development process; implementation decisions and verification remained the developer's responsibility.

## 9. Specific Code0 Development Activities

### 1. Backend schema and weighted matching review

- **How Code0 helped:** Reviewed the six-signal scoring approach and Fuse.js integration for item names and descriptions.
- **Independent verification:** Ran the automated checks in `server/tests/lifelink.test.js` for match scores, the 40% threshold, and duplicate match prevention.
- **Outcome:** Confirmed the match classifications and score breakdown used by the application.

### 2. Role-based access and claim privacy audit

- **How Code0 helped:** Reviewed claim and authentication logic, including access to private `verificationAnswer` data and claim approval permissions.
- **Independent verification:** Exercised unauthorized claim approval through the API test suite and checked the expected forbidden response.
- **Outcome:** Verified role checks and the private ownership-verification flow.

### 3. Frontend theme and responsive layout refactoring

- **How Code0 helped:** Assisted with aligning Light, Dark, and System theme behavior across public, customer, and admin layouts.
- **Independent verification:** Built the client and checked theme persistence in `localStorage` across routes.
- **Outcome:** Delivered a consistent theme experience across the main layouts.

### 4. API validation and error handling

- **How Code0 helped:** Reviewed centralized error handling and upload validation for file type, file size, and database validation failures.
- **Independent verification:** Checked API responses for invalid uploads and validation errors.
- **Outcome:** Kept API errors structured and consistent through the shared response and error utilities.

---

## Known Limitations

- Item images are stored locally in `server/uploads/`; a production deployment should use managed object storage such as S3 or Cloudinary.
- Notifications and messages refresh by polling every 20 seconds rather than using WebSockets.
- Map coordinates use approximate locations and may fall back to city-level coordinates when browser geolocation is unavailable or declined.
- Gemini-powered report assistance requires `GEMINI_API_KEY`; the local keyword-based assistant remains available without it.

---

<div align="center">

**LifeLink - Find what's lost. Return what's found.**

</div>


<div align="center">

<img
  src="https://capsule-render.vercel.app/api?type=waving&color=0:312E81,55:0F766E,100:073B3A&height=120&section=footer&animation=twinkling"
  width="100%"
  alt="Animated teal and indigo footer"
/>

<sub>Built to make lost-and-found recovery feel a little less lost. ✦</sub>

</div>
