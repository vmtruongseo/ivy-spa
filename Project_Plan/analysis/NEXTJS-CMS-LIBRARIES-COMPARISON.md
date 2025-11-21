# NEXT.JS HEADLESS CMS LIBRARIES - COMPARISON 2025

## Executive Summary

**Question:** Next.js có thư viện hỗ trợ build CMS nhanh không?
**Answer:** ✅ YES - Có 10+ options, từ no-code (Payload CMS) đến full-custom (KeystoneJS)

---

## Top CMS Solutions for Next.js (Nov 2025)

### 🥇 1. Payload CMS (RECOMMENDED for IVY Spa)

**GitHub:** https://github.com/payloadcms/payload (19.5k ⭐)
**Version:** 2.0+ (TypeScript-first)
**License:** MIT (Free)

**Why #1 for IVY Spa:**
```typescript
// Quick setup (5 minutes)
npx create-payload-app@latest ivyspa-cms
cd ivyspa-cms
npm run dev // Admin panel at http://localhost:3000/admin
```

**Features:**
- ✅ **Built-in Admin Panel** - No need to build UI from scratch
- ✅ **TypeScript-first** - Auto-generates types from collections
- ✅ **Multi-branch support** - Perfect for 3+ spa locations
- ✅ **Media management** - Built-in image optimization
- ✅ **Role-based access** - Manager, Receptionist, Admin roles
- ✅ **REST + GraphQL APIs** - Auto-generated endpoints
- ✅ **Draft/Publish workflow** - Review before publishing
- ✅ **Localization** - EN/VI multi-language support
- ✅ **MongoDB/Postgres** - Choose your database

**Example Schema (Services Collection):**
```typescript
// collections/Services.ts
import { CollectionConfig } from 'payload/types';

export const Services: CollectionConfig = {
    slug: 'services',
    admin: {
        useAsTitle: 'name',
        defaultColumns: ['name', 'category', 'price', 'branch'],
    },
    access: {
        read: () => true, // Public
        create: ({ req }) => req.user?.role === 'admin',
        update: ({ req }) => req.user?.role === 'admin',
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
            localized: true, // EN/VI translations
        },
        {
            name: 'category',
            type: 'relationship',
            relationTo: 'categories',
            required: true,
        },
        {
            name: 'price',
            type: 'number',
            required: true,
            admin: {
                step: 100000, // 100k VND increments
            },
        },
        {
            name: 'duration',
            type: 'number', // minutes
            required: true,
        },
        {
            name: 'images',
            type: 'array',
            fields: [
                {
                    name: 'image',
                    type: 'upload',
                    relationTo: 'media',
                },
            ],
            maxRows: 10,
        },
        {
            name: 'description',
            type: 'richText', // WYSIWYG editor
            required: true,
            localized: true,
        },
        {
            name: 'benefits',
            type: 'array',
            fields: [
                {
                    name: 'benefit',
                    type: 'text',
                    localized: true,
                },
            ],
        },
        {
            name: 'branches',
            type: 'relationship',
            relationTo: 'branches',
            hasMany: true, // Service available at multiple branches
        },
        {
            name: 'featured',
            type: 'checkbox',
            defaultValue: false,
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'Active', value: 'active' },
                { label: 'Draft', value: 'draft' },
                { label: 'Archived', value: 'archived' },
            ],
            defaultValue: 'active',
        },
    ],
};
```

**API Usage (Next.js Integration):**
```typescript
// app/services/page.tsx (Next.js 14 App Router)
import { getPayloadClient } from '@/payload/payloadClient';

export default async function ServicesPage() {
    const payload = await getPayloadClient();
    
    const services = await payload.find({
        collection: 'services',
        where: {
            status: { equals: 'active' },
            branches: { in: ['branch-id-1'] }, // Filter by branch
        },
        limit: 20,
        sort: '-createdAt',
        locale: 'vi', // Get Vietnamese content
    });
    
    return (
        <div>
            {services.docs.map(service => (
                <ServiceCard key={service.id} {...service} />
            ))}
        </div>
    );
}
```

**Pros:**
- ✅ Production-ready in 2-3 days (vs. 2-3 weeks custom build)
- ✅ Admin UI included (no React Admin needed)
- ✅ Auto-generates REST/GraphQL APIs
- ✅ TypeScript types auto-sync with schema
- ✅ Built-in auth (JWT + sessions)
- ✅ Image upload + optimization (Sharp integration)
- ✅ 100% open-source (no vendor lock-in)

**Cons:**
- ⚠️ Opinionated structure (less flexible than KeystoneJS)
- ⚠️ Requires Node.js server (can't use with static export)
- ⚠️ Learning curve for advanced customizations

**Cost:** FREE
**Setup Time:** 2-3 days
**Maintenance:** Low (active community, frequent updates)

---

### 🥈 2. Sanity CMS

**Website:** https://www.sanity.io/
**GitHub:** https://github.com/sanity-io/sanity (5.1k ⭐)
**License:** MIT (Free tier: 3 users, 10k documents)

**Why Sanity:**
- ✅ **Real-time collaboration** - Multiple users editing simultaneously
- ✅ **Structured content** - Portable text (works across platforms)
- ✅ **Content Lake** - Cloud-hosted database (no server needed)
- ✅ **GROQ queries** - GraphQL-like query language
- ✅ **Studio UI** - Customizable admin interface

**Example Schema:**
```typescript
// schemas/service.ts
import { defineType } from 'sanity';

export default defineType({
    name: 'service',
    title: 'Services',
    type: 'document',
    fields: [
        {
            name: 'name',
            title: 'Service Name',
            type: 'string',
            validation: Rule => Rule.required(),
        },
        {
            name: 'slug',
            title: 'Slug',
            type: 'slug',
            options: { source: 'name' },
        },
        {
            name: 'category',
            title: 'Category',
            type: 'reference',
            to: [{ type: 'category' }],
        },
        {
            name: 'price',
            title: 'Price (VND)',
            type: 'number',
        },
        {
            name: 'description',
            title: 'Description',
            type: 'array',
            of: [{ type: 'block' }], // Rich text
        },
        {
            name: 'images',
            title: 'Images',
            type: 'array',
            of: [{ type: 'image' }],
            options: {
                hotspot: true, // Focal point selection
            },
        },
        {
            name: 'branches',
            title: 'Available at Branches',
            type: 'array',
            of: [{ type: 'reference', to: [{ type: 'branch' }] }],
        },
    ],
});
```

**Next.js Integration:**
```typescript
// lib/sanity.client.ts
import { createClient } from 'next-sanity';

export const client = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: 'production',
    apiVersion: '2023-05-03',
    useCdn: false, // Real-time updates
});

// app/services/page.tsx
import { client } from '@/lib/sanity.client';

const query = `*[_type == "service" && "branch-1" in branches[]._ref] {
    _id,
    name,
    "slug": slug.current,
    price,
    "category": category->name,
    "images": images[].asset->url
}`;

export default async function ServicesPage() {
    const services = await client.fetch(query);
    return <div>{/* Render services */}</div>;
}
```

**Pros:**
- ✅ Cloud-hosted (no infrastructure management)
- ✅ Real-time collaboration (Google Docs-like)
- ✅ Excellent TypeScript support
- ✅ Works with Next.js static export
- ✅ CDN-backed content delivery

**Cons:**
- ⚠️ Paid plans expensive (>3 users = $99/month)
- ⚠️ GROQ learning curve
- ⚠️ Vendor lock-in (data stored in Sanity cloud)

**Cost:**
- Free: 3 users, 10k documents, 5GB assets
- Growth: $99/mo (unlimited users, 500k documents)
- Enterprise: Custom pricing

**Setup Time:** 1-2 days
**Best for:** Teams needing real-time collaboration

---

### 🥉 3. Strapi (Headless CMS)

**Website:** https://strapi.io/
**GitHub:** https://github.com/strapi/strapi (60.5k ⭐)
**License:** MIT (Free self-hosted)

**Why Strapi:**
- ✅ **Most popular** - Largest community, most plugins
- ✅ **User-friendly** - Non-technical users can manage content
- ✅ **Media Library** - Advanced asset management
- ✅ **REST + GraphQL** - Choose your API style
- ✅ **Role-based access** - Fine-grained permissions

**Quick Setup:**
```bash
npx create-strapi-app@latest ivyspa-cms --quickstart
cd ivyspa-cms
npm run develop # Admin at http://localhost:1337/admin
```

**Content Type Builder (No-Code):**
- 🖱️ Click to create "Services" collection
- 🖱️ Drag-drop fields: Text, Number, Media, Relation
- 🖱️ Auto-generates API endpoints: `/api/services`

**Next.js Integration:**
```typescript
// lib/strapi.ts
const API_URL = process.env.NEXT_PUBLIC_STRAPI_API_URL;

export async function getServices(branchId?: string) {
    const filters = branchId 
        ? `?filters[branches][id][$eq]=${branchId}` 
        : '';
    
    const res = await fetch(`${API_URL}/api/services${filters}?populate=*`);
    const data = await res.json();
    return data.data;
}

// app/services/page.tsx
import { getServices } from '@/lib/strapi';

export default async function ServicesPage() {
    const services = await getServices();
    return <div>{/* Render */}</div>;
}
```

**Pros:**
- ✅ No-code content modeling (visual builder)
- ✅ Plugin ecosystem (SEO, sitemap, i18n)
- ✅ Media management (folders, metadata)
- ✅ Large community (easiest to find help)

**Cons:**
- ⚠️ Heavy (500MB+ Node.js app)
- ⚠️ Slower than Payload/Sanity
- ⚠️ Cloud version expensive ($99/mo per project)

**Cost:**
- Self-hosted: FREE
- Cloud: $99/mo (Pro), $499/mo (Team)

**Setup Time:** 3-4 days
**Best for:** Non-technical content editors

---

### 4. KeystoneJS (Developer-Focused)

**Website:** https://keystonejs.com/
**GitHub:** https://github.com/keystonejs/keystone (8.8k ⭐)
**License:** MIT (Free)

**Why KeystoneJS:**
- ✅ **Code-first** - Full control, no black boxes
- ✅ **Prisma-powered** - Best-in-class ORM
- ✅ **GraphQL-first** - Auto-generated schema
- ✅ **React Admin UI** - Customizable with custom components

**Example Schema:**
```typescript
// schema.ts
import { list } from '@keystone-6/core';
import { text, relationship, integer, checkbox } from '@keystone-6/core/fields';

export const lists = {
    Service: list({
        fields: {
            name: text({ validation: { isRequired: true } }),
            slug: text({ isIndexed: 'unique' }),
            category: relationship({ ref: 'Category.services' }),
            price: integer(),
            duration: integer(),
            description: text({ ui: { displayMode: 'textarea' } }),
            branches: relationship({ ref: 'Branch.services', many: true }),
            featured: checkbox(),
        },
    }),
    Category: list({
        fields: {
            name: text({ validation: { isRequired: true } }),
            services: relationship({ ref: 'Service.category', many: true }),
        },
    }),
    Branch: list({
        fields: {
            name: text({ validation: { isRequired: true } }),
            address: text(),
            phone: text(),
            services: relationship({ ref: 'Service.branches', many: true }),
        },
    }),
};
```

**Next.js Integration:**
```typescript
// lib/keystone.ts
import { getContext } from '@keystone-6/core/context';

const context = getContext({
    // Keystone config
});

// app/services/page.tsx
export default async function ServicesPage() {
    const services = await context.query.Service.findMany({
        where: { branches: { some: { id: { equals: 'branch-1' } } } },
        query: 'id name price category { name } images { url }',
    });
    
    return <div>{/* Render */}</div>;
}
```

**Pros:**
- ✅ Full TypeScript support (end-to-end)
- ✅ Prisma ORM (best performance)
- ✅ 100% customizable (no limitations)
- ✅ GraphQL playground included

**Cons:**
- ⚠️ More code required (vs. Strapi/Payload)
- ⚠️ Steeper learning curve
- ⚠️ Smaller community than Strapi

**Cost:** FREE
**Setup Time:** 5-7 days (more customization needed)
**Best for:** Developers who want full control

---

### 5. TinaCMS (Git-based CMS)

**Website:** https://tina.io/
**GitHub:** https://github.com/tinacms/tinacms (11.3k ⭐)
**License:** Apache 2.0 (Free tier: 2 users)

**Unique Feature: Visual Editing**
- ✅ Edit content **directly on the live website** (WYSIWYG)
- ✅ Git-backed (content stored in GitHub repo)
- ✅ No database needed (Markdown/JSON files)

**Example:**
```typescript
// tina/config.ts
import { defineConfig } from 'tinacms';

export default defineConfig({
    branch: 'main',
    clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID,
    token: process.env.TINA_TOKEN,
    build: {
        outputFolder: 'admin',
        publicFolder: 'public',
    },
    schema: {
        collections: [
            {
                name: 'service',
                label: 'Services',
                path: 'content/services',
                fields: [
                    {
                        type: 'string',
                        name: 'name',
                        label: 'Service Name',
                        required: true,
                    },
                    {
                        type: 'number',
                        name: 'price',
                        label: 'Price (VND)',
                    },
                    {
                        type: 'rich-text',
                        name: 'description',
                        label: 'Description',
                    },
                ],
            },
        ],
    },
});
```

**Pros:**
- ✅ Visual editing (edit while viewing live site)
- ✅ Git-backed (version control built-in)
- ✅ No database needed (Markdown files)
- ✅ Works with Next.js static export

**Cons:**
- ⚠️ Not suitable for large datasets (>1000 pages)
- ⚠️ Limited to 2 users on free plan
- ⚠️ Less features than Payload/Strapi

**Cost:**
- Free: 2 users
- Starter: $29/mo (5 users)
- Business: $99/mo (unlimited users)

**Setup Time:** 1-2 days
**Best for:** Small teams, Markdown-based content

---

## Feature Comparison Matrix

| Feature | Payload | Sanity | Strapi | Keystone | Tina |
|---------|---------|--------|--------|----------|------|
| **Setup Time** | 2-3 days | 1-2 days | 3-4 days | 5-7 days | 1-2 days |
| **Learning Curve** | Medium | Medium | Easy | Hard | Easy |
| **Admin UI** | ✅ Built-in | ✅ Studio | ✅ Built-in | ✅ Built-in | ✅ Visual |
| **TypeScript** | ✅ Excellent | ✅ Excellent | ⚠️ Fair | ✅ Excellent | ✅ Good |
| **Multi-Language** | ✅ Built-in | ✅ Built-in | 🔌 Plugin | ⚠️ Manual | ✅ Built-in |
| **Media Management** | ✅ Built-in | ✅ Cloud | ✅ Advanced | ✅ Basic | ✅ Basic |
| **Role-Based Access** | ✅ Advanced | ✅ Advanced | ✅ Advanced | ✅ Advanced | ⚠️ Basic |
| **REST API** | ✅ Auto | 🔌 Plugin | ✅ Auto | ⚠️ Manual | ✅ Auto |
| **GraphQL API** | ✅ Auto | ✅ GROQ | 🔌 Plugin | ✅ Auto | ✅ Auto |
| **Self-Hosted** | ✅ Free | ❌ Cloud | ✅ Free | ✅ Free | ⚠️ Hybrid |
| **Database** | MongoDB/Postgres | Sanity Cloud | Postgres/MySQL/SQLite | Postgres/SQLite | Git (Markdown) |
| **Performance** | ⚡ Fast | ⚡ Fast | ⚠️ Slower | ⚡ Fastest | ⚡ Fast |
| **Community** | 19k ⭐ | 5k ⭐ | 60k ⭐ (largest) | 8k ⭐ | 11k ⭐ |
| **Cost (Free Tier)** | ✅ Unlimited | ⚠️ 3 users | ✅ Unlimited | ✅ Unlimited | ⚠️ 2 users |
| **Best For** | IVY Spa | Teams | Non-tech | Devs | Small sites |

---

## Recommendation for IVY Spa

### 🏆 Winner: Payload CMS

**Reasons:**
1. ✅ **Perfect for multi-branch spa** - Built-in relationship fields
2. ✅ **Fast setup** - 2-3 days vs. 2-3 weeks custom build
3. ✅ **TypeScript-first** - Matches SmartMeal tech stack
4. ✅ **Free + self-hosted** - No vendor lock-in
5. ✅ **Localization built-in** - EN/VI support out of the box
6. ✅ **Image optimization** - Automatic responsive images
7. ✅ **Role-based access** - Manager, Receptionist, Admin roles
8. ✅ **Active community** - 19.5k stars, frequent updates

**Architecture:**
```
┌─────────────────────────────────────────────────────────┐
│  PUBLIC WEBSITE (Next.js 14 App Router)                 │
│  - SEO-optimized pages                                  │
│  - Server Components                                    │
│  - Static generation where possible                     │
│  - Reads from: Payload CMS API                          │
└────────────────┬────────────────────────────────────────┘
                 │
                 │ REST/GraphQL API
                 │
┌────────────────▼────────────────────────────────────────┐
│  PAYLOAD CMS (Admin Panel)                              │
│  - URL: https://admin.ivybeautyandspa.ca                         │
│  - Content management (Services, Blogs, Promotions)     │
│  - Media library (Images, Videos)                       │
│  - User management (Roles, Permissions)                 │
│  - Localization (EN/VI)                                 │
└────────────────┬────────────────────────────────────────┘
                 │
                 │ MongoDB/Postgres
                 │
┌────────────────▼────────────────────────────────────────┐
│  DATABASE (MongoDB Atlas Free Tier)                     │
│  - Collections: services, categories, branches, etc.    │
│  - Free: 512MB storage, shared cluster                  │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  ADMIN MANAGEMENT (Adapted SmartMeal - Vite + React)    │
│  - URL: https://app.ivybeautyandspa.ca                           │
│  - Booking management                                   │
│  - Customer CRM                                         │
│  - Therapist schedules                                  │
│  - POS system                                           │
│  - Reads/Writes: Firebase Firestore                     │
└─────────────────────────────────────────────────────────┘
```

**Why not WordPress?**
- ❌ Heavy (PHP + MySQL + themes + plugins = 500MB+)
- ❌ Security risks (frequent plugin vulnerabilities)
- ❌ Sync complexity (WordPress DB → Firebase sync needed)
- ❌ Maintenance burden (updates, backups, hosting)

**Why not Strapi?**
- ⚠️ Slower performance than Payload
- ⚠️ Heavier (500MB+ vs. Payload's 150MB)
- ⚠️ Less TypeScript-friendly

**Why not Sanity?**
- ⚠️ Vendor lock-in (data in Sanity cloud)
- ⚠️ Expensive (>3 users = $99/month)
- ⚠️ GROQ learning curve

---

## Implementation Roadmap

### Week 1: Payload CMS Setup (3 days)

**Day 1: Installation**
```bash
cd "c:\Khach hang\IVY spa"
npx create-payload-app@latest ivyspa-cms --template blank
cd ivyspa-cms
npm install
npm run dev # Admin at http://localhost:3000/admin
```

**Day 2: Schema Design**
Create collections:
- ✅ Services (name, price, duration, category, branches, images)
- ✅ Categories (name, slug, icon, description)
- ✅ Branches (name, address, phone, openingHours)
- ✅ Blogs (title, content, author, publishedAt, tags)
- ✅ Promotions (title, discount, validFrom, validTo, banner)
- ✅ Media (auto-generated for image uploads)

**Day 3: Localization + Testing**
- ✅ Enable EN/VI translations
- ✅ Upload sample data (10 services, 3 branches)
- ✅ Test API endpoints (`/api/services`, `/api/branches`)

### Week 2: Next.js Integration (4 days)

**Day 4-5: Connect Next.js → Payload**
```typescript
// lib/payload.ts
import { getPayloadClient } from '@/payload/payloadClient';

export async function getServices(locale = 'vi') {
    const payload = await getPayloadClient();
    return payload.find({
        collection: 'services',
        locale,
        where: { status: { equals: 'active' } },
    });
}
```

**Day 6: Replace Static Data**
- ✅ Update `services.html` to fetch from Payload API
- ✅ Update `blog.html` to fetch from Payload API
- ✅ Update `promotions.html` to fetch from Payload API

**Day 7: Testing + Deployment**
- ✅ Test content updates (add service → see on website)
- ✅ Deploy Payload CMS to Railway.app (free tier)
- ✅ Deploy Next.js to Vercel (free tier)

### Week 3: Advanced Features (Optional, 3 days)

**Day 8: Draft/Publish Workflow**
- ✅ Enable draft mode for services
- ✅ Preview drafts before publishing

**Day 9: Media Optimization**
- ✅ Configure Sharp for image resizing
- ✅ Auto-generate responsive images (WebP, AVIF)

**Day 10: Search + Filters**
- ✅ Add full-text search to services
- ✅ Add filters (category, price range, branch)

---

## Cost Comparison

### Option 1: WordPress (Hybrid Architecture)
**Costs:**
- WordPress hosting: $10-20/month (shared hosting)
- Premium theme: $60 one-time
- Plugins: $50-100/year (ACF Pro, WPRocket, etc.)
- Maintenance: 5-10 hours/month (updates, backups)

**Total Year 1:** $500-800
**Ongoing:** $200-400/year

### Option 2: Payload CMS (Recommended)
**Costs:**
- Hosting (Railway.app): $0 (free tier: 512MB RAM, 1GB disk)
- Database (MongoDB Atlas): $0 (free tier: 512MB storage)
- Next.js hosting (Vercel): $0 (free tier: 100GB bandwidth)
- Maintenance: 1-2 hours/month (mostly auto-updates)

**Total Year 1:** $0
**Ongoing:** $0 (scales to $20-50/month when traffic grows)

### Option 3: Strapi CMS
**Costs:**
- Self-hosted (DigitalOcean): $12/month (2GB RAM droplet)
- Database (Postgres): Included in droplet
- Next.js hosting: $0 (Vercel free tier)
- Maintenance: 3-5 hours/month

**Total Year 1:** $144
**Ongoing:** $144/year

---

## Migration Path from Current Static Site

### Phase 1: Add Payload CMS (Week 1)
- ✅ Keep existing static HTML files
- ✅ Setup Payload CMS in parallel
- ✅ Import current content (services.json → Payload)

### Phase 2: Hybrid Mode (Week 2)
- ✅ Homepage stays static (performance)
- ✅ `/services` fetches from Payload API
- ✅ `/blog` fetches from Payload API

### Phase 3: Full Next.js (Week 3-4)
- ✅ Convert all pages to Next.js
- ✅ Server-side rendering for SEO
- ✅ Static generation for performance

---

## FAQ

**Q: Can I use Payload CMS with current Vanilla JS website?**
A: Yes! Use Payload as headless API, fetch data via JavaScript:
```javascript
// Current website (Vanilla JS)
fetch('https://cms.ivybeautyandspa.ca/api/services')
    .then(res => res.json())
    .then(data => renderServices(data.docs));
```

**Q: Do I need to migrate to Next.js immediately?**
A: No! Use Payload CMS as API-only backend first, migrate frontend later.

**Q: Can non-technical staff use Payload CMS?**
A: Yes! Admin UI is as user-friendly as WordPress. 1-hour training needed.

**Q: What if I want to switch from Payload to Strapi later?**
A: Easy! Both use standard REST/GraphQL APIs. Export MongoDB data → import to Postgres.

**Q: Can I self-host Payload CMS?**
A: Yes! Deploy to any Node.js hosting (Railway, DigitalOcean, AWS, VPS).

---

## Conclusion

**Question 2 Answer:** ✅ YES - Next.js có nhiều thư viện CMS:
- **Fastest setup:** Payload CMS (2-3 days)
- **Most user-friendly:** Strapi (3-4 days)
- **Most flexible:** KeystoneJS (5-7 days)
- **Best for small teams:** TinaCMS (1-2 days)
- **Best for enterprises:** Sanity (1-2 days, but $99/month)

**Recommendation for IVY Spa:** 🏆 **Payload CMS**
- FREE (self-hosted)
- TypeScript-first (matches SmartMeal stack)
- Multi-branch support built-in
- Localization (EN/VI) built-in
- 2-3 days setup vs. 2-3 weeks custom build
- $0 ongoing costs (vs. $500-800/year WordPress)

**Next steps:**
1. ✅ Run `npx create-payload-app@latest ivyspa-cms` this week
2. ✅ Create Services/Branches collections (1 day)
3. ✅ Import current services.json data (0.5 day)
4. ✅ Connect to Next.js website (1 day)
5. ✅ Deploy to Railway.app free tier (0.5 day)

**Total time to production CMS:** 3 days 🚀
