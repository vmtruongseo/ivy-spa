# IVY Beauty & Spa - Next.js Platform

**Framework:** Next.js 15 + Payload CMS 3.0 + MongoDB  
**Status:** ✅ Production Ready  
**Last Updated:** December 5, 2025

---

## 🚀 Quick Start

### Prerequisites

* Node.js v20.18.0+ (LTS)
* MongoDB 6.0+ (local or MongoDB Atlas)
* npm or pnpm
* Git

### Installation

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Edit .env.local with your credentials
```

### Required Environment Variables

```bash
# Database (MongoDB)
DATABASE_URI=mongodb://localhost:27017/ivyspa
MONGODB_URI=mongodb://localhost:27017/ivyspa

# Payload CMS
PAYLOAD_SECRET=your-secret-key-here  # Generate: openssl rand -base64 32
PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000

# AI Assistant (OpenAI for function calling)
OPENAI_API_KEY=sk-...
OPENAI_ORG_ID=org-...

# AI Failover (Optional - Gemini)
GEMINI_API_KEY=...

# NextAuth (Authentication)
AUTH_URL=http://localhost:3000
AUTH_TRUST_HOST=true
NEXTAUTH_SECRET=your-auth-secret  # Generate: openssl rand -base64 32

# SMS/WhatsApp (Optional)
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=...
TWILIO_WHATSAPP_NUMBER=...

# Facebook Pixel (Optional)
NEXT_PUBLIC_FB_PIXEL_ID=...

# Server URL
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
```

### Development Server

```bash
# Run Next.js with custom server (recommended)
npm run dev

# Or use Next.js dev server directly
npm run dev:next

# Access the platform
# - Public Website: http://localhost:3000
# - WebApp Dashboard: http://localhost:3000/webapp/dashboard
# - Payload Admin: http://localhost:3000/admin
```

### Build for Production

```bash
# Create production build
npm run build

# Start production server
npm start
```

---

## 🏗️ Project Structure

```
website-next/
├── app/                        # Next.js App Router
│   ├── (webapp)/              # WebApp routes (staff/admin)
│   │   └── webapp/
│   │       ├── (general)/     # Main dashboard & features
│   │       │   ├── dashboard/
│   │       │   ├── pos/
│   │       │   ├── bookings/
│   │       │   ├── customers/
│   │       │   ├── ai/        # AI Assistant pages
│   │       │   ├── settings/
│   │       │   └── support/   # Customer support inbox
│   │       └── admin/         # Payload admin embed
│   ├── (frontend)/            # Public website routes
│   │   ├── page.tsx          # Home page
│   │   ├── services/
│   │   ├── products/
│   │   ├── booking/
│   │   └── account/          # Customer portal
│   └── api/                   # API routes
│       ├── ai/               # AI endpoints
│       ├── bookings/
│       ├── orders/
│       └── auth/
├── src/modules/               # Modular Monolith Architecture
│   ├── core/                 # Auth, Media, Settings
│   ├── service-ops/          # Bookings, Services, Staff
│   ├── sales/                # Orders, Products, POS
│   ├── crm/                  # Customers, Journeys
│   ├── support/              # AI, Tickets, Chat
│   ├── content/              # Blogs, FAQs
│   ├── marketing/            # Coupons, Campaigns
│   └── analytics/            # Reports, Metrics
├── components/               # Shared React components
│   ├── ui/                  # shadcn/ui components
│   ├── webapp/              # WebApp-specific
│   └── frontend/            # Public website
├── public/                   # Static assets
│   └── ai-knowledge/        # AI knowledge base
├── payload.config.ts         # Payload CMS configuration
├── server.js                # Custom Express server
├── next.config.ts           # Next.js configuration
└── nixpacks.toml            # Railway deployment config
```

---

## 🎯 Key Features

### ✅ AI Function Calling System
* **18 Operational Functions:** Bookings, customers, inventory, analytics, staff management
* **100% Test Coverage:** 24/24 comprehensive tests passing
* **Real-time Data:** Direct MongoDB queries via Payload CMS
* **Multi-step Reasoning:** Chained function calls for complex queries
* **Audit Logging:** Complete query history tracking

**Test the AI:**
```bash
# Run comprehensive test suite
node test-all-functions.mjs

# Test AI chat interface
# Navigate to: http://localhost:3000/webapp/ai/chat
```

See [AI-FUNCTION-CALLING-ROADMAP.md](AI-FUNCTION-CALLING-ROADMAP.md) for complete guide.

### ✅ Modular Architecture
* **8 Business Modules:** Organized by domain (Core, Service Ops, Sales, CRM, etc.)
* **RBAC:** Role-based access control with granular permissions
* **Multi-location:** Branch-level data scoping
* **Scalable:** Multi-tenant ready architecture

### ✅ WebApp Features
* **Dashboard:** Real-time metrics and schedules
* **POS System:** Fast checkout with inventory tracking
* **Booking Management:** Calendar view, status tracking
* **Customer 360:** Complete customer profiles and history
* **Staff Management:** Attendance, payroll, commission
* **Reports & Analytics:** Revenue, retention, performance metrics

### ✅ Public Website
* **Service Catalog:** 100+ beauty treatments
* **Product Store:** E-commerce with cart & checkout
* **Online Booking:** Real-time availability
* **Customer Portal:** Order tracking, loyalty points
* **Blog & Content:** SEO-optimized content pages

---

## 🧪 Testing

### AI Function Testing

```bash
# Test all 18 AI functions
node test-all-functions.mjs

# Expected output:
# Total Tests: 24
# ✅ Passed: 24 (100%)
# Average Response Time: 6.5s
```

### TypeScript Type Checking

```bash
# Run TypeScript compiler check
npm run type-check
```

### Linting

```bash
# Run ESLint
npm run lint
```

---

## 🚀 Deployment

### Railway (Recommended)

1. **Connect GitHub repository** to Railway
2. **Configure environment variables** in Railway dashboard
3. **Railway auto-deploys** on every push to `main`

**Files for Railway:**
* `.node-version` - Pins Node.js version (20.18.0)
* `nixpacks.toml` - Build configuration
* `server.js` - Production server

### Vercel (Alternative)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**Note:** Payload CMS requires custom server, so Vercel deployment needs adapter configuration.

---

## 📚 Documentation

### Main Documentation
* [Main README](../README.md) - Project overview and quick links
* [Project Status](../PROJECT-STATUS-CURRENT.md) - Current implementation status
* [Copilot Instructions](../.github/copilot-instructions.md) - AI coding rules

### Technical Guides
* [AI Function Calling Roadmap](AI-FUNCTION-CALLING-ROADMAP.md) - AI features and testing
* [AI System Architecture](../docs/AI-SYSTEM-ARCHITECTURE.md) - AI components
* [Modular Architecture](../docs/DOCS_ARCHITECTURE_MODULAR_MONOLITH.md) - Module structure
* [Role Permission Matrix](../docs/ROLE-PERMISSION-MATRIX.md) - RBAC rules

### Module Documentation
* [AI Assistant](../docs/DOCS_MODULE_AI_ASSISTANT.md)
* [Customer Support](../docs/DOCS_MODULE_CUSTOMER_SUPPORT_CENTER.md)
* [Analytics](../docs/DOCS_MODULE_ANALYTICS.md)
* [Commission](../docs/DOCS_MODULE_COMMISSION.md)

---

## 🔧 Troubleshooting

### Build Issues

**Error:** `'turbo' does not exist in type 'ExperimentalConfig'`  
**Fix:** We've removed deprecated Next.js configs. Pull latest changes.

**Error:** `DATABASE_URI is not defined`  
**Fix:** Copy `.env.example` to `.env.local` and add MongoDB connection string.

### Runtime Issues

**Error:** AI chat not responding  
**Fix:** Check `OPENAI_API_KEY` in `.env.local` and verify API quota.

**Error:** MongoDB connection failed  
**Fix:** Ensure MongoDB is running locally or check Atlas connection string.

### Railway Deployment

**Error:** `mise node@20.19.6 install failed`  
**Fix:** We've pinned Node.js to 20.18.0 in `.node-version` file.

---

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes following [Copilot Instructions](../.github/copilot-instructions.md)
3. Run tests: `npm run type-check && npm run lint`
4. Commit: `git commit -m "feat: your feature description"`
5. Push: `git push origin feature/your-feature`
6. Create Pull Request

---

## 📞 Support

* **Documentation:** Check `/docs` folder for detailed guides
* **Issues:** Report bugs on GitHub Issues
* **AI Assistant:** Use `/webapp/ai/chat` for operational questions

---

**Built with Next.js, Payload CMS, and ❤️ for IVY Beauty & Spa**
