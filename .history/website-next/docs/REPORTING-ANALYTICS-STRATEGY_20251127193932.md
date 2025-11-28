# Reporting & Analytics Strategy

## Overview
This document outlines the strategy for tracking, reporting, and analyzing business performance in the IVY Beauty & Spa platform.

## 1. Tracking Architecture

To ensure accurate reporting, we track data at multiple levels:

### A. System Source (`source`)
Tracks the technical origin of a transaction.
- **Field:** `source` (Select)
- **Values:**
  - `customer`: Created by customer via Website.
  - `pos`: Created by staff via POS system.
  - `webapp`: Created by admin/manager via WebApp.
  - `import`: Imported from legacy systems.

### B. Marketing Source (`utm`)
Tracks the marketing campaign that drove the user.
- **Field:** `utm` (Group)
- **Sub-fields:**
  - `source`: Referrer (e.g., facebook, google).
  - `medium`: Marketing medium (e.g., cpc, email).
  - `campaign`: Specific campaign name.
  - `term`: Keywords.
  - `content`: Ad content.

### C. Affiliate Tracking (`affiliateCode`)
Tracks partners or influencers.
- **Field:** `affiliateCode` (Text)

### D. Audit Trail (`createdBy` / `updatedBy`)
Tracks the specific staff member responsible for the record.
- **Field:** `createdBy` (Relationship to Users)
- **Field:** `updatedBy` (Relationship to Users)
- **Automation:** Automatically populated via `populateAuthors` hook.

## 2. KPI & Performance Metrics

### Staff Performance
We distinguish between "Service Performance" (Technicians) and "Operational Performance" (Officers/Reception).

#### A. Service Staff (Technicians, Therapists, Doctors)
- **Metric:** Services Performed
- **Source:** `Order.items.staff` or `Booking.staff`
- **KPIs:**
  - Total Service Revenue
  - Total Service Count
  - Commission Earned

#### B. Operational Staff (Reception, Managers, Support)
- **Metric:** Order/Booking Handling
- **Source:** `Order.createdBy`, `Booking.createdBy`
- **KPIs:**
  - Orders Created (Sales Volume)
  - Bookings Scheduled
  - Conversion Rate (if tracking leads)

## 3. Reports & Dashboards

### Analytics Dashboard (`/webapp/reports/analytics`)
Provides high-level insights.

#### Widgets:
1.  **Revenue Overview:** Total revenue, growth, daily trend.
2.  **Top Services:** Ranked by revenue and quantity.
3.  **Top Products:** Ranked by revenue and quantity.
4.  **Top Staff:**
    - Filterable by Role (Technician vs. Officer).
    - Multi-select support.
5.  **Branch Performance:** Revenue by location.

### Implementation Details
- **Backend:** Server Actions in `src/modules/analytics/actions/stats.ts`.
- **Frontend:** `AnalyticsDashboard` component.
- **Data Source:** Payload CMS `orders` and `bookings` collections.
