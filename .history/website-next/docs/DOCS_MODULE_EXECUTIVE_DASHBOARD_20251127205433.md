# Executive Dashboard Module (360° View)

> 🏠 **Architecture:** [Modular Monolith Architecture](./DOCS_ARCHITECTURE_MODULAR_MONOLITH.md)

## Overview
A comprehensive, 360-degree view of the business for owners and managers. This dashboard aggregates data from all modules (Finance, Sales, HR, Marketing, Operations) to provide real-time insights and actionable intelligence.

## Current Assessment
**Status:** 🚧 In Development
- **Basic Dashboard:** Operational with real-time Revenue, Bookings, and Orders.
- **Advanced Metrics:** Adding Customer 360, Marketing Funnel, and Operational Efficiency.

## Features

### 1. Financial Health (CFO View)
- **Real-time Cash Flow:** Revenue vs Expenses.
- **Profitability:** Gross Margin estimation.
- **Average Order Value (AOV):** Trend analysis.

### 2. Customer 360 (CMO View)
- **CSAT (Customer Satisfaction):** Average Rating & Recent Feedback.
- **Retention:** Returning Customer Rate & Frequency.
- **LTV (Lifetime Value):** Top Spenders & Average LTV.
- **Acquisition:** New vs Returning split.

### 3. Operational Excellence (COO View)
- **Treatment Pulse:** Active Treatment Courses & Completion Rates.
- **Staff Utilization:** Occupancy rate (Booked hours / Available hours).
- **Inventory Health:** Low stock alerts & Consumable usage.

### 4. Marketing Performance (Growth View)
- **Funnel Analysis:** Impressions -> Leads -> Bookings -> Sales.
- **Campaign ROI:** Revenue per campaign source.
- **Segmentation:** Customer segments (VIP, At-risk, New).

### 5. Quick Actions
- One-click access to common tasks (New Booking, New Order, Check-in).

## Data Schema
The dashboard aggregates data from:
- `Orders` (Sales, AOV)
- `Bookings` (Operations, Utilization)
- `Customers` (CRM, Retention)
- `Reviews` (CSAT)
- `TreatmentCourses` (Clinical)
- `Campaigns` (Marketing)

## Folder Structure
```
src/modules/dashboard/
├── components/
│   ├── DashboardLayout.tsx     # Main grid layout
│   ├── QuickActions.tsx        # Action buttons
│   ├── FinancialWidget.tsx     # Revenue/Cashflow
│   ├── CustomerInsights.tsx    # CSAT/Retention/LTV
│   ├── OperationsWidget.tsx    # Bookings/Staff/Treatments
│   ├── MarketingFunnel.tsx     # Sources/Campaigns
│   └── RecentActivity.tsx      # Feed of events
└── actions/
    └── dashboard.ts            # Aggregation logic
```

## Implementation Plan
1.  **Data Aggregation**: Create server actions to fetch summary data from all modules efficiently.
2.  **UI Components**: Build modular widgets for each section.
3.  **Real-time Updates**: Use polling or server revalidation for fresh data.
4.  **Customization**: Allow users to toggle/reorder widgets (future).

## Quickstart
**For Developers:**
1.  **Check Data:** Ensure `Orders`, `Bookings`, and `Attendance` have data.
2.  **View Dashboard:** Go to `/webapp/dashboard`.
3.  **Verify Currency:** Check `Admin > Settings > Finance` for currency symbol.

**For Users:**
- **Owners:** Use this as the landing page to gauge business health.
- **Managers:** Monitor daily operations and staff status.
