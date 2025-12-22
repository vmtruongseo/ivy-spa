# Phase 6: Advanced Analytics & Intelligence

**Focus:** KPI Dashboards, Operational Efficiency, and Business Intelligence
**Status:** Active
**Start Date:** Dec 13, 2025

## 1. Staff Performance Analytics
- [x] **Backend:** Create `getStaffPerformanceMetrics` action.
    - [x] Calculate **Retention Rate** (% of customers who returned to the same staff).
    - [x] Calculate **Re-booking Rate** (% of bookings that resulted in a future booking).
    - [x] Calculate **CSAT Score** (Average rating from Reviews/Surveys).
- [x] **Frontend:** Create `StaffPerformanceView` component.
    - [x] Display metrics in a table/grid.
    - [x] Add "Top Performer" badges.

## 2. Operational Efficiency (Room Utilization)
- [x] **Backend:** Create `getRoomUtilization` action.
    - [x] Calculate **Occupancy Rate** (Hours Booked / Total Open Hours).
    - [x] Identify **Peak Hours** (Heatmap data).
- [x] **Frontend:** Create `RoomUtilizationHeatmap` component.
    - [x] Visual grid of Day vs Time (Green = Low, Red = High). (Implemented as `RoomUtilizationView` table with progress bars for MVP)

## 3. Financial Forecasting (Basic)
- [x] **Backend:** Create `getRevenueForecast` action.
    - [x] Project next month's revenue based on current bookings + historical trend.
- [x] **Frontend:** Add "Forecast" line to the Revenue Chart in `AnalyticsDashboard`. (Implemented as separate `RevenueForecastChart`)

## 4. Customer Insights (CRM)
- [x] **Backend:** Create `getCustomerSegments` action.
    - [x] Segment by: "Big Spenders", "Frequent Visitors", "At Risk" (No visit > 90 days).
- [x] **Frontend:** Create `CustomerSegmentsChart` (Pie/Donut). (Implemented as `CustomerSegmentsView`)

## 5. Integration
- [x] **Dashboard:** Integrate all new views into `AnalyticsDashboard.tsx`.
- [x] **Report:** Enable "Export to PDF" for the monthly report.
