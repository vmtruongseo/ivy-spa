# PAYLOAD CMS DEPLOYMENT & INTEGRATION GUIDE

**Project:** IVY Beauty & Spa
**Architecture:** Decoupled CMS (Payload) + Operations App (SmartMeal) + Static Website
**Date:** November 21, 2025

---

## 1. Architecture Overview

We are implementing a **Decoupled Architecture** to separate concerns:
- **Content Management:** Payload CMS (Marketing Team)
- **Business Operations:** WebApp Admin (Operations Team)
- **Public Interface:** Website (Customers)

```mermaid
graph TD
    User[Customer] --> Website[Static Website]
    
    subgraph "Content Layer (Marketing)"
        Payload[Payload CMS]
        DB_Content[(MongoDB)]
        Payload --> DB_Content
    end
    
    subgraph "Operations Layer (Staff)"
        WebApp[WebApp Admin]
        DB_Ops[(Firebase)]
        WebApp --> DB_Ops
    end
    
    Website -- Fetch Services/Blogs --> Payload
    Website -- Check Availability/Book --> WebApp
```

---

## 2. Implementation Steps

### Phase 1: Payload CMS Setup (Local Development)

**Goal:** Create the CMS structure and import existing JSON data.

#### Step 1.1: Initialize Project
```bash
# In a new directory (outside existing repo or as a monorepo folder)
npx create-payload-app@latest ivyspa-cms
# Select: Blank template, MongoDB, No authentication (initially)
cd ivyspa-cms
```

#### Step 1.2: Define Collections (Schema)
Create schema files in `src/collections/`:

**1. Services.ts**
```typescript
import { CollectionConfig } from 'payload/types';

const Services: CollectionConfig = {
  slug: 'services',
  admin: { useAsTitle: 'name' },
  access: { read: () => true }, // Public read
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true, // Enable i18n
    },
    {
      name: 'price',
      type: 'number',
      required: true,
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    }
    // ... add other fields from services.json
  ],
};
export default Services;
```

**2. Locations.ts** (For branches)
**3. Blogs.ts** (For news/articles)
**4. Media.ts** (For images)

#### Step 1.3: Data Migration Script
Create a script `src/scripts/import-data.ts` to read your existing JSON files and insert into Payload.

```typescript
import payload from 'payload';
import servicesData from '../../path/to/services.json';

const importData = async () => {
  await payload.init({
    secret: process.env.PAYLOAD_SECRET,
    mongoURL: process.env.MONGODB_URI,
    local: true,
  });

  for (const service of servicesData) {
    await payload.create({
      collection: 'services',
      data: {
        name: service.name,
        price: service.price,
        // ... map fields
      },
    });
  }
  console.log('Import complete!');
  process.exit(0);
};

importData();
```

---

### Phase 2: Deployment (Production)

**Goal:** Make the CMS accessible to the Marketing team via URL.

#### Option A: Railway (Recommended - Easiest)
1.  Create account on [Railway.app](https://railway.app).
2.  Click "New Project" -> "Deploy from GitHub repo".
3.  Select your `ivyspa-cms` repo.
4.  Add a MongoDB plugin within Railway.
5.  Set environment variables:
    *   `PAYLOAD_SECRET`: (Random string)
    *   `MONGODB_URI`: (From Railway MongoDB plugin)
    *   `PAYLOAD_PUBLIC_SERVER_URL`: `https://your-project.railway.app`

#### Option B: VPS (DigitalOcean/Hetzner - Cheaper long term)
1.  Rent a VPS (Ubuntu).
2.  Install Docker & Docker Compose.
3.  Use `docker-compose.yml` to run Payload + MongoDB.
4.  Setup Nginx as reverse proxy with SSL (Certbot).

---

### Phase 3: Website Integration

**Goal:** Switch Website from reading local JSON to reading Payload API.

#### Step 3.1: Update API Client
Modify `Website-TypeScript/assets/js/src/utils/api-client.ts` (or create if not exists).

```typescript
// Old way (JSON)
// const BASE_URL = '/assets/data';

// New way (CMS)
const CMS_URL = 'https://cms.ivyspa.com/api';

export const fetchServices = async () => {
  try {
    // Payload returns data in 'docs' array
    const response = await fetch(`${CMS_URL}/services?limit=100`);
    const data = await response.json();
    return data.docs; 
  } catch (error) {
    console.error('Failed to fetch services', error);
    return [];
  }
};
```

#### Step 3.2: Update Components
Update `services-listing.ts`, `booking-modal.ts` to use the new `fetchServices` function.

---

### Phase 4: WebApp Admin Integration (Optional but Recommended)

**Goal:** Allow Operations team to see Service details inside their Admin App without duplicating data.

In your React WebApp (SmartMeal source):
1.  Do **NOT** create a "Services" table in Firebase.
2.  When displaying the Booking Calendar or POS, fetch the list of services directly from Payload API.
3.  **Benefit:** When Marketing updates a price in CMS, the POS in WebApp automatically sees the new price (because it fetches from the same API).

---

## 3. Cost Estimate

| Item | Service | Cost (Est.) |
| :--- | :--- | :--- |
| **CMS Hosting** | Railway (Hobby) | $5 - $10 / month |
| **Database** | MongoDB Atlas (Shared) | Free (or $9/mo if scaling) |
| **Media Storage** | Cloudinary / S3 | Free Tier (usually sufficient) |
| **Website Hosting** | Vercel / Netlify | Free |
| **WebApp Hosting** | Firebase Hosting | Free Tier |
| **Total** | | **~$10 / month** |

---

## 4. Next Steps for You

1.  **Confirm:** Do you want to start Phase 1 (Local Setup) immediately?
2.  **Repository:** Should I create a new folder `ivyspa-cms` in your current workspace to start scaffolding the project?
