# IVY BEAUTY & SPA - SYSTEM ARCHITECTURE & DIRECTORY STRUCTURE

**Date:** November 21, 2025
**Version:** 2.0.0 (Decoupled Architecture)
**Status:** Approved Strategy

---

## 1. System Architecture Diagram

We are implementing a **Decoupled Architecture** (Kiến trúc tách biệt) to ensure scalability, security, and maintainability.

```mermaid
graph TD
    %% Users
    Customer[Customer / Public User]
    Marketing[Marketing Team]
    Staff[Operations Staff / Admin]

    %% Applications
    subgraph "Frontend Layer"
        Website[Public Website]
        CMS_Admin[CMS Admin Panel]
        WebApp[WebApp Admin]
    end

    %% Backend Services
    subgraph "Backend Layer"
        PayloadAPI[Payload CMS API]
        FirebaseAPI[Firebase API]
    end

    %% Databases
    subgraph "Data Layer"
        DB_Content[(MongoDB - Content)]
        DB_Ops[(Firestore - Operations)]
        Storage[Cloud Storage - Media]
    end

    %% Interactions
    Customer -->|Visits| Website
    Marketing -->|Manages Content| CMS_Admin
    Staff -->|Manages Business| WebApp

    %% Data Flow
    Website -->|Fetch Services/Blogs| PayloadAPI
    Website -->|Book/Order| FirebaseAPI
  
    CMS_Admin -->|Read/Write| PayloadAPI
    PayloadAPI -->|Store Content| DB_Content
    PayloadAPI -->|Store Images| Storage

    WebApp -->|Read/Write| FirebaseAPI
    FirebaseAPI -->|Store Orders/Bookings| DB_Ops
  
    %% Integration (Optional)
    WebApp -.->|Fetch Service List| PayloadAPI
```

### Key Components:

1. **Public Website (TypeScript + Static HTML):**

   * **Role:** Customer-facing interface.
   * **Tech:** Vanilla TypeScript, HTML5, SCSS.
   * **Data Source:** Fetches content from Payload CMS API (Services, Blogs) and business logic from Firebase (Booking, Auth).
   * **Hosting:** Vercel / Netlify (Static CDN).
2. **CMS (Payload CMS):**

   * **Role:** Content management for Marketing team.
   * **Tech:** Payload CMS (Node.js), MongoDB.
   * **Data:** Services, Locations, Blogs, Promotions, Media.
   * **Hosting:** Railway / VPS.
3. **Admin Management (SmartMeal Source):**

   * **Role:** Business operations for Staff/Managers.
   * **Tech:** React (Vite), Firebase.
   * **Data:** Bookings, Customers (CRM), Orders (POS), Staff Schedules.
   * **Hosting:** Firebase Hosting.

---

## 2. Standard Directory Structure (Monorepo Style)

To keep everything organized, we recommend a monorepo-like structure where all three projects live side-by-side in the root folder.

```
c:\Khach hang\IVY spa\
├── .git/
├── README.md
├── Project_Plan/               # Documentation & Planning
│   ├── architecture/
│   ├── features/
│   └── ...
│
├── Website/                    # 1. PUBLIC WEBSITE (Current TypeScript Source)
│   ├── assets/
│   │   ├── js/
│   │   │   ├── src/            # TypeScript Source
│   │   │   ├── dist/           # Compiled JS
│   │   │   └── types/          # Type Definitions
│   │   ├── css/
│   │   ├── data/               # Fallback JSON files
│   │   ├── img/
│   └── ...
│
├── Website_old/                # 🔴 LEGACY HTML/JS Codebase (Reference Only)
│   └── ...                     # DO NOT EDIT
│   │   └── js/
│   │       ├── src/            # TypeScript Source
│   │       │   ├── components/
│   │   │   │   ├── pages/
│   │   │   │   ├── utils/
│   │   │   │   │   ├── api-client.ts  # Fetches from CMS/Firebase
│   │   │   │   │   └── ...
│   │       │   └── infrastructure/
│   │       ├── dist/           # Compiled JS
│   │       └── types/          # TypeScript Definitions
│   ├── index.html
│   ├── services.html
│   └── ...
│
├── CMS/                        # 2. CONTENT MANAGEMENT (Payload CMS)
│   ├── src/
│   │   ├── collections/        # Content Schemas
│   │   │   ├── Services.ts
│   │   │   ├── Blogs.ts
│   │   │   ├── Locations.ts
│   │   │   └── Media.ts
│   │   ├── globals/            # Global Settings (Header, Footer)
│   │   └── payload.config.ts
│   ├── package.json
│   └── docker-compose.yml
│
└── WebApp/                     # 3. BUSINESS MANAGEMENT (SmartMeal Source)
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   │   ├── Booking/
    │   │   ├── CRM/
    │   │   └── POS/
    │   ├── services/
    │   │   ├── firebase.ts
    │   │   └── cms-integration.ts # Fetch services from CMS
    │   └── App.tsx
    ├── public/
    ├── vite.config.ts
    └── package.json
```

---

## 3. Integration Points (How they talk to each other)

### A. Website ↔ CMS

* **Method:** REST API (`GET /api/services`, `GET /api/blogs`).
* **Implementation:**
  * In `Website/assets/js/src/utils/api-client.ts`, configure the CMS base URL.
  * Components like `services-listing.ts` call this API to render cards.

### B. Website ↔ WebApp (Firebase)

* **Method:** Firebase SDK / REST API.
* **Implementation:**
  * **Booking:** When a customer books, the Website writes to `appointments` collection in Firestore.
  * **Auth:** Customer login uses Firebase Auth (shared with WebApp if needed, or separate customer realm).

### C. WebApp ↔ CMS (Optional but Recommended)

* **Method:** Read-only API.
* **Scenario:** The POS system in WebApp needs to know the current price of a service.
* **Implementation:** WebApp fetches the service list from CMS API to populate the POS menu. This ensures Marketing updates prices in ONE place (CMS), and it reflects everywhere.

---

## 4. Deployment Strategy

| Component          | Environment | Hosting Provider   | Build Command                  |
| :----------------- | :---------- | :----------------- | :----------------------------- |
| **Website**  | Production  | Vercel / Netlify   | `npm run build` (TS compile) |
| **CMS**      | Production  | Railway / VPS      | `npm run serve` (Node.js)    |
| **WebApp**   | Production  | Firebase Hosting   | `npm run build` (Vite build) |
| **Database** | Production  | MongoDB Atlas      | N/A (Managed Service)          |
| **Ops DB**   | Production  | Firebase Firestore | N/A (Managed Service)          |

---

## 5. Next Steps for Implementation

1. **Restructure Folders:**

   * Rename `Website-TypeScript` to `Website` (or keep as source).
   * Create `CMS` folder and initialize Payload.
   * Move SmartMeal source to `WebApp` folder.
2. **Setup CMS:**

   * Follow `Project_Plan/analysis/PAYLOAD-CMS-DEPLOYMENT-GUIDE.md`.
3. **Connect Website:**

   * Update `api-client.ts` to point to CMS URL.
4. **Resilience Strategy:**
   * **Keep `assets/data/*.json`** as a **fallback solution** (dự phòng).
   * Update `api-client.ts` to load from JSON files if the CMS API fails or times out.
