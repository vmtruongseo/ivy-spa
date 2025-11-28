# Analytics Module

> 🏠 **Architecture:** [Modular Monolith Architecture](./DOCS_ARCHITECTURE_MODULAR_MONOLITH.md)

## Overview
Comprehensive reporting for business performance.

## Current Assessment
**Status:** ✅ Operational
- **Revenue Dashboard:** Real-time charts using `recharts`.
- **Data Source:** Aggregates live data from `Orders` and `Bookings`.
- **Reports:** Daily revenue and staff performance reports are available.
- **UI:** Interactive graphs with date range filtering.

## Features
1.  **Revenue Dashboard**: Daily/Monthly sales tracking.
2.  **Service Performance**: Top services by revenue and volume.
3.  **Product Sales**: Best-selling retail items.
4.  **Visualizations**: Interactive line and bar charts.

## Data Schema
- **Source**: Aggregates data from `Orders` and `Bookings`.
- **Storage**: No dedicated collection (computed on-the-fly or cached).

## Folder Structure
```
src/modules/analytics/
├── components/
│   ├── AnalyticsDashboard.tsx # Main view
│   ├── RevenueChart.tsx       # Line chart
│   └── ServicePieChart.tsx    # Distribution
├── api/
│   └── reports/               # API endpoints for JSON data
└── utils/
    └── calculations.ts        # Math helpers
```

## Quickstart
**For Developers:**
1.  **Enable Module:** Go to Admin > Settings > Modules > Enable Analytics.
2.  **Generate Data:** Create some dummy `Orders` and `Bookings`.
3.  **View Dashboard:** Go to `/webapp/reports/analytics`.
4.  **Debug:** Check `/api/reports/revenue` to see raw JSON output.

**For Users:**
- **Managers:** View the "Business Overview" on the dashboard.
- **Owners:** Check "Daily Revenue" reports.

## Expansion Proposals (Roadmap)
- **Phase 2**: Staff Performance Reports (Retention, Rebooking).
- **Phase 3**: Customer LTV (Lifetime Value) analysis.
- **Phase 4**: Export to Excel/PDF.
