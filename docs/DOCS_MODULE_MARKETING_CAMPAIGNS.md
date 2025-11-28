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
    - Create Email/SMS campaigns.
    - Target specific audience segments (VIP, Inactive).
    - Schedule future sends.

## Data Schema
- **Collection**: `Coupons`
- **Collection**: `Vouchers`
- **Collection**: `Campaigns`
    - `type` (Email/SMS)
    - `targetAudience`
    - `content`
    - `stats` (Sent/Open/Click)

## Folder Structure
```
src/modules/marketing/
├── collections/
│   ├── Coupons.ts          # Discount codes
│   ├── Vouchers.ts         # Gift cards
│   └── Campaigns.ts        # Marketing blasts
├── components/
│   ├── CouponList.tsx      # Management UI
│   └── CreateCampaign.tsx  # Campaign builder
└── actions/
    └── marketing.ts        # Validation logic
```

## Quickstart
**For Developers:**
1.  **Enable Module:** Go to Admin > Settings > Modules > Enable Marketing.
2.  **Create Coupon:** Add a coupon code (e.g., "WELCOME10").
3.  **Test Validation:** Use `/api/marketing/validate-coupon` with the code.
4.  **Issue Voucher:** Create a voucher for a customer and check their balance.

**For Users:**
- **Managers:** Use `/webapp/marketing` to create promotions.
- **Staff:** Can apply coupons during checkout in POS.

## Expansion Proposals (Roadmap)
- **Phase 2**: Automated Drip Campaigns (e.g., Birthday, Post-visit).
- **Phase 3**: A/B Testing for email subjects.
- **Phase 4**: Integration with Zalo OA for messaging.
