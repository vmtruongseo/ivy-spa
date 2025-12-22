# Marketing & Campaigns Module

> 🏠 **Architecture:** [Modular Monolith Architecture](./DOCS_ARCHITECTURE_MODULAR_MONOLITH.md)

## Overview
Tools to drive customer retention and sales growth.

## Current Assessment
**Status:** ✅ Operational
- **Coupons:** Create and validate discount codes.
- **Vouchers:** Gift card management with balance tracking.
- **Campaigns:** Basic schema for Email/SMS campaigns.
- **UI:** Marketing dashboard for managing assets.

## Features
1.  **Coupons**: Discount codes (Percentage/Fixed) with usage limits.
2.  **Gift Vouchers**: Prepaid cards for customers.
3.  **Campaign Manager**:
    - Create Email/SMS/Push campaigns.
    - Target specific audience segments (All, VIP, Inactive, Manual).
    - Schedule future sends.
    - **Push Notifications**: Broadcast to all subscribed devices.

## Data Schema
- **Collection**: `Coupons`
- **Collection**: `Vouchers`
- **Collection**: `Campaigns`
    - `type` (Email/SMS/Push)
    - `targetAudience` (all, vip, inactive, manual)
    - `manualList` (Relationship to Customers)
    - `content`
    - `link` (Action URL)
    - `stats` (Sent/Open/Click)
- **Collection**: `CampaignLogs`
    - Tracks individual message status (sent/failed) per customer.

## Folder Structure
```
src/modules/marketing/
├── collections/
│   ├── Coupons.ts          # Discount codes
│   ├── Vouchers.ts         # Gift cards
│   ├── Campaigns.ts        # Marketing blasts
│   └── CampaignLogs.ts     # Delivery logs
├── actions/
│   ├── executeCampaign.ts  # Sending logic (Push/Email)
│   └── marketing.ts        # Validation logic
└── components/
    ├── CouponList.tsx          # Management UI
    ├── CampaignList.tsx        # Campaign dashboard & sending
    └── CreateCampaignDialog.tsx # Campaign creation form
```

## API Endpoints
- `POST /api/marketing/campaigns/[id]/send`: Trigger campaign execution manually.
- `POST /api/push/subscribe`: Register device for push notifications.

## Quickstart
**For Developers:**
1.  **Enable Module:** Go to Admin > Settings > Modules > Enable Marketing.
2.  **Create Campaign:** Create a campaign with type `push` and audience `all`.
3.  **Trigger Send:** Call `/api/marketing/campaigns/[id]/send` (Admin only).
4.  **Verify:** Check `CampaignLogs` for delivery status.

**For Users:**
- **Managers:** Use `/webapp/marketing` to create promotions.
- **Staff:** Can apply coupons during checkout in POS.

## Expansion Proposals (Roadmap)
- **Phase 2**: Automated Drip Campaigns (e.g., Birthday, Post-visit).
- **Phase 3**: A/B Testing for email subjects.
- **Phase 4**: Integration with Zalo OA for messaging.
