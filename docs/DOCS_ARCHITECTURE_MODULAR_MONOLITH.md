# Modular Monolith Architecture

## Overview
The IVY Spa Platform adopts a **Modular Monolith** architecture. This approach combines the simplicity of a monolithic deployment with the strict boundary enforcement of microservices.

## 🏗️ System Architecture Diagram

```mermaid
graph TD
    subgraph "Frontend Layer (Next.js 16)"
        Web[Website (Public)]
        WebApp[WebApp (PWA/Admin)]
    end

    subgraph "API Layer"
        LocalAPI[Local API Routes (/api/*)]
        PayloadAPI[PayloadCMS API (REST/GraphQL)]
    end

    subgraph "Modular Monolith (src/modules)"
        Core[Core Module]
        Ops[Service Ops]
        Sales[Sales & Inventory]
        CRM[CRM & Loyalty]
        EMR[EMR & Clinical]
        Mkt[Marketing]
        Content[Content CMS]
        AI[AI & Chatbot]
        Analytics[Analytics]
        Integ[Integrations]
    end

    subgraph "Data Layer"
        DB[(MongoDB)]
        Redis[(Redis Cache)]
    end

    %% Connections
    Web --> LocalAPI
    WebApp --> LocalAPI
    WebApp --> PayloadAPI
    
    LocalAPI --> Core
    PayloadAPI --> Core
    
    Core --> Ops
    Core --> Sales
    Core --> CRM
    Core --> EMR
    Core --> Mkt
    Core --> Content
    Core --> AI
    Core --> Analytics
    Core --> Integ

    Ops --> DB
    Sales --> DB
    CRM --> DB
    EMR --> DB
    Mkt --> DB
    Content --> DB
    
    Integ --> Redis
```

## 🔄 Component Interaction Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Frontend (Web/WebApp)
    participant API as Next.js API Route
    participant Module as Business Logic (Module)
    participant CMS as PayloadCMS
    participant DB as MongoDB

    User->>UI: Action (e.g., Book Appointment)
    UI->>API: POST /api/bookings
    API->>Module: Validate & Process
    Module->>CMS: Create Record (Collection)
    CMS->>DB: Insert Document
    DB-->>CMS: Success
    CMS-->>Module: Record ID
    Module-->>API: Response
    API-->>UI: 200 OK
    UI-->>User: Success Notification
```

## Core Principles
1.  **Module Encapsulation**: Each module (`src/modules/{name}`) is self-contained.
2.  **Shared Kernel**: Common utilities and types reside in `src/modules/core`.
3.  **Explicit Dependencies**: Modules should not directly import deep into other modules. Use public APIs or shared events.
4.  **Feature Toggles**: Modules can be enabled/disabled via `ModuleConfig` global setting.

## Directory Structure
```
src/modules/
├── core/               # Shared kernel (Auth, Settings, Notifications)
├── service-ops/        # Operations (Bookings, Staff, HR, Consents)
├── sales/              # Commerce (Orders, Products, Inventory)
├── crm/                # Customer Relationships (Customers, Journeys)
├── emr/                # Clinical (Treatment Records, Courses)
├── marketing/          # Growth (Campaigns, Coupons, Vouchers)
├── content/            # CMS Content (Blogs, Pages)
├── ai/                 # Intelligence (Chatbot, RAG)
├── analytics/          # Reporting (Dashboards, Stats)
└── integrations/       # External (SMS, Calendar, Payment)
```

## Module Documentation Index
- **AI & Chatbot:** [DOCS_MODULE_AI_CHATBOT.md](./DOCS_MODULE_AI_CHATBOT.md)
- **Analytics:** [DOCS_MODULE_ANALYTICS.md](./DOCS_MODULE_ANALYTICS.md)
- **EMR (Clinical):** [DOCS_MODULE_EMR.md](./DOCS_MODULE_EMR.md)
- **HR & Payroll:** [DOCS_MODULE_HR_PAYROLL.md](./DOCS_MODULE_HR_PAYROLL.md)
- **Integrations:** [DOCS_MODULE_INTEGRATIONS.md](./DOCS_MODULE_INTEGRATIONS.md)
- **Inventory:** [DOCS_MODULE_INVENTORY.md](./DOCS_MODULE_INVENTORY.md)
- **Marketing:** [DOCS_MODULE_MARKETING_CAMPAIGNS.md](./DOCS_MODULE_MARKETING_CAMPAIGNS.md)
- **Compliance:** [EMR-COMPLIANCE-AUDIT-2025-11-26.md](./EMR-COMPLIANCE-AUDIT-2025-11-26.md)

## Module Anatomy
Each module follows a standard structure:
```
src/modules/{name}/
├── collections/        # PayloadCMS Collections
├── globals/            # PayloadCMS Globals
├── components/         # React/Next.js Components
├── actions/            # Server Actions (Next.js)
├── api/                # Internal APIs
├── hooks/              # Payload Hooks
└── tasks/              # Background Jobs
```

## Enabling/Disabling Modules
Modules are controlled via the **Module Configuration** global in the Admin Panel.
- **Core Modules**: HR, Inventory, Marketing (Default: Enabled)
- **Advanced Modules**: AI, Analytics, Integrations (Default: Disabled/Optional)

Disabling a module hides its UI elements and prevents its API routes from functioning, but preserves the data schema to avoid migration issues.
