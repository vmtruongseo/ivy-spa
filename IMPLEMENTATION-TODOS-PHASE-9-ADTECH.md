# Phase 9: Ad Tech & Audience Sync

**Focus:** Syncing CRM segments to Facebook Custom Audiences and Google Customer Match.
**Status:** Active
**Start Date:** Dec 16, 2025

> 📚 **Reference Documentation:**
> - `docs/DOCS_MODULE_SOCIAL-CHANNEL.md` (Section 4)

## 1. Configuration & Settings
- [x] **Settings:** Update `IntegrationSettings` to include Ad Tech credentials.
    - [x] **Facebook:** Add `adAccountId`.
    - [x] **Google Ads:** Add `customerId`, `developerToken`, `refreshToken`.

## 2. Audience Sync Logic
- [x] **Backend:** Create `src/modules/marketing/actions/audience-sync.ts`.
    - [x] **Helper:** `hashPII(data)` (SHA-256 normalization).
    - [x] **Facebook:** `syncToFacebookAudience(segmentId, audienceId)`.
        - [x] Fetch users from CRM segment.
        - [x] Hash emails/phones.
        - [x] Push to Graph API (`/customaudiences`).
    - [x] **Google:** `syncToGoogleAudience(segmentId, audienceListId)`.
        - [x] Fetch users.
        - [x] Hash PII.
        - [x] Push to Google Ads API (`CustomerMatch`).

## 3. Automation & Triggers
- [x] **Cron Job:** Schedule daily sync for dynamic segments (e.g., "VIP", "Churn Risk").
    - [x] Created `syncAudiencesCron.ts`.
    - [x] Registered in `payload.config.ts` `onInit`.
- [x] **Triggers:** Implement `ad_tech.add_to_audience` action for Workflow Engine.
    - [x] Created `addToAudienceTask.ts` (Payload Task).
    - [x] Registered in `payload.config.ts`.

## 4. UI Integration
- [x] **Marketing Dashboard:** Add "Ad Tech" tab.
    - [x] List active syncs.
    - [x] Button to "Sync Now".
