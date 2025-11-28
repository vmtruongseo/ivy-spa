# Integrations Module

> 🏠 **Architecture:** [Modular Monolith Architecture](./DOCS_ARCHITECTURE_MODULAR_MONOLITH.md)

## Overview
Connects the platform with external services and APIs.

## Current Assessment
**Status:** ✅ Operational
- **SMS Gateway:** Twilio integration is configured via `IntegrationSettings`.
- **Config:** Centralized API key management in Admin Panel.
- **Marketing Pixels:** Facebook Pixel and Google Analytics support is live.
- **UI:** Settings page allows toggling and configuring keys.

## Features
1.  **SMS Gateway**: Twilio integration for notifications.
2.  **Calendar Sync**: Google Calendar integration for staff schedules.
3.  **Marketing Pixels**: Facebook Pixel and Google Analytics.
4.  **Central Config**: `IntegrationSettings` global for API key management.

## Data Schema
- **Global**: `IntegrationSettings`
    - `twilioAccountSid`, `twilioAuthToken`
    - `openaiApiKey`
    - `facebookPixelId`

## Folder Structure
```
src/modules/integrations/
├── globals/
│   └── IntegrationSettings.ts # Config schema
├── api/
│   ├── sms/                   # Twilio webhook
│   └── calendar/              # Google Sync
└── lib/
    ├── twilio.ts              # SMS client
    └── google-calendar.ts     # Calendar client
```

## Quickstart
**For Developers:**
1.  **Enable Module:** Go to Admin > Settings > Modules > Enable Integrations.
2.  **Add Keys:** Go to Admin > Settings > Integrations and paste API keys.
3.  **Test SMS:** Use `/api/push/test` (if configured) or trigger a booking confirmation.
4.  **Verify Pixel:** Check page source for FB Pixel ID.

**For Users:**
- **Admins:** Only admins can view and edit API keys.
- **Managers:** Can see status (Connected/Disconnected) but not keys.

## Expansion Proposals (Roadmap)
- **Phase 2**: Payment Gateway (Stripe/Momo/VNPay).
- **Phase 3**: Accounting Software Sync (QuickBooks/Xero).
- **Phase 4**: Social Media Posting (Auto-post to FB/Insta).
