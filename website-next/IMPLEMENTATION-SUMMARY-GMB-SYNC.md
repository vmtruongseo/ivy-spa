# GMB Sync Implementation Summary

## Overview
Implemented Google Business Profile (GMB) synchronization to allow pushing Services and Products from the Webapp to GMB, and pulling Reviews from GMB to the Webapp.

## Changes

### 1. Global Settings
- Updated `MarketingSettings` (Global) to include a `googleBusiness` group with:
  - `enabled`: Boolean
  - `accountId`: String
  - `locationId`: String
  - `accessToken`: String
  - `lastSync`: Date (Read-only)

### 2. Backend Logic
- Created `src/modules/marketing/actions/gmb-sync.ts`:
  - `syncServicesToGMB()`: Maps Payload `services` to GMB Service format.
  - `syncProductsToGMB()`: Maps Payload `products` to GMB Product format.
  - **Note**: Currently uses Mock API calls (`console.log`) as the `googleapis` SDK integration requires valid credentials to test.
- Updated `src/modules/marketing/actions/reputation.ts`:
  - `fetchGoogleReviews()`: Now uses `locationId` from `MarketingSettings`.

### 3. Server Actions
- Created `src/modules/marketing/actions/gmb-actions.ts`:
  - `triggerServiceSync()`
  - `triggerProductSync()`
  - `triggerReviewFetch()`
  - `getGmbSettings()`

### 4. UI Implementation
- Created `src/modules/marketing/components/GmbSyncDashboard.tsx`:
  - Displays connection status.
  - Provides buttons to manually trigger syncs.
  - Shows success/error toasts.
- Updated `app/(webapp)/webapp/(general)/marketing/page.tsx`:
  - Added "GMB Sync" tab.
  - Integrated `GmbSyncDashboard`.

## Next Steps
1.  **Credentials**: Obtain valid Google Business Profile API credentials and update `MarketingSettings`.
2.  **SDK Integration**: Replace mock calls in `gmb-sync.ts` with actual `googleapis` calls.
3.  **Automation**: Configure a Cron job (e.g., via Vercel Cron or Payload Cron) to run `syncServicesToGMB` and `fetchGoogleReviews` daily.
