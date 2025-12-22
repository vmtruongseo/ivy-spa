# Phase 8: Social & Commerce (Omnichannel)

**Focus:** Social Feed Sync, Reputation Management, and Unified Inbox
**Status:** Active
**Start Date:** Dec 16, 2025

> 📚 **Reference Documentation:**
> - `docs/DOCS_MODULE_SOCIAL-CHANNEL.md`

## 1. Foundation & Tracking
- [x] **Collection:** Create `ReputationLogs` collection.
- [x] **Collection:** Create `SocialFeeds` collection.
- [x] **Config:** Register collections in `payload.config.ts`.
- [x] **Settings:** Verify API Keys in `ChannelConfigs` (Zalo, FB, etc.).

## 2. Social Feed Sync
- [x] **Backend:** Create `src/modules/marketing/actions/social-sync.ts`.
    - [x] `syncFacebookFeed(pageId, token)`
    - [x] `syncInstagramFeed(userId, token)`
    - [x] `syncTikTokFeed(userId, token)`
- [x] **Frontend:** Create `SocialFeedGallery` component.
    - [x] Display mixed feed from `SocialFeeds` collection.
    - [x] Filter by platform.

## 3. Reputation Management
- [x] **Backend:** Create `src/modules/marketing/actions/reputation.ts`.
    - [x] `fetchGoogleReviews(placeId)`
    - [x] `fetchFacebookReviews(pageId)`
- [x] **Frontend:** Create `ReputationDashboard` component.
    - [x] Metrics: Average Rating, Sentiment Breakdown.
    - [x] Review List with "Reply" action.

## 4. Unified Inbox (Seller Channel)
- [x] **Backend:** Webhook handlers for Zalo/FB messages.
- [x] **Frontend:** Update `AgentInbox` to support external channels.
    - [x] Channel indicator icon.
    - [x] Reply via correct channel API.

## 5. Integration
- [x] **Dashboard:** Add "Social" tab to Marketing Dashboard.
- [x] **Website:** Embed `SocialFeedGallery` on Homepage.
