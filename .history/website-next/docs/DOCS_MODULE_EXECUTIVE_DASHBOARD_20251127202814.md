# Executive Dashboard Module (360° View)

> 🏠 **Architecture:** [Modular Monolith Architecture](./DOCS_ARCHITECTURE_MODULAR_MONOLITH.md)

## Overview
A comprehensive, 360-degree view of the business for owners and managers. This dashboard aggregates data from all modules (Finance, Sales, HR, Marketing, Operations) to provide real-time insights and actionable intelligence.

## Current Assessment
**Status:** 🚧 In Development
- **Basic Dashboard:** Exists but uses mock data.
- **Data Sources:** Individual modules are operational (Orders, Bookings, Staff).
- **Integration:** Needs to be wired up to the central dashboard.

## Features
1.  **Financial Overview**:
    - Real-time Cash Flow (Revenue vs Expenses).
    - Profit & Loss estimation.
    - Currency formatting based on Admin Settings.
2.  **Operational Pulse**:
    - Today's Bookings (Status breakdown).
    - Staff Attendance (Check-in/out status).
    - Inventory Alerts (Low stock).
3.  **Sales & Marketing**:
    - Recent Orders & Transactions.
    - Marketing Channel Performance (Source, ROI).
    - Customer Acquisition (New vs Returning).
4.  **Customer Care**:
    - Recent Feedback/Ratings.
    - Customer Retention Rates.
5.  **Quick Actions**:
    - One-click access to common tasks (New Booking, New Order, Check-in).

## Data Schema
The dashboard does not have its own collection but aggregates data from:
- `Orders` (Sales)
- `Bookings` (Operations)
- `Attendance` (HR)
- `Customers` (CRM)
- `Expenses` (Finance)
- `Campaigns` (Marketing)

## Folder Structure
```
src/modules/dashboard/
├── components/
│   ├── DashboardLayout.tsx     # Main grid layout
│   ├── QuickActions.tsx        # Action buttons
│   ├── FinancialWidget.tsx     # Revenue/Cashflow
│   ├── OperationsWidget.tsx    # Bookings/Staff
│   ├── MarketingWidget.tsx     # Sources/Campaigns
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
