# MODULE DESIGN: CAMPAIGN MANAGEMENT

**Date:** December 7, 2025
**Status:** Design & Implementation Plan
**Module:** Marketing / Campaigns

---

## 1. OVERVIEW
The Campaign Management module allows the marketing team to create, schedule, and execute multi-channel marketing campaigns (Email, SMS, Zalo, Push Notifications) to targeted customer segments. It integrates with the `MarketingTemplates` system for consistent branding and the `Coupons` system for promotional offers.

---

## 2. ARCHITECTURE & DATA MODEL

### 2.1. Collection: `Campaigns`
Extends the existing basic structure to support advanced targeting and tracking.

**Fields:**
*   **Core Info:**
    *   `name`: Campaign Name (Internal).
    *   `type`: Select (`email`, `sms`, `zalo`, `push`).
    *   `status`: Select (`draft`, `scheduled`, `processing`, `completed`, `failed`, `cancelled`).
    *   `scheduledAt`: DateTime (When to send).
*   **Content:**
    *   `subject`: Text (Email subject or Notification title).
    *   `template`: Relationship to `marketing-templates` (Optional).
    *   `content`: Textarea/RichText (The actual message body. Can override template).
    *   `variables`: Array (List of dynamic variables used, e.g., `{{customerName}}`).
*   **Targeting:**
    *   `audienceType`: Select (`all`, `segment`, `manual`).
    *   `segment`: Relationship to `customer-segments` (Future feature) or simple filter criteria.
    *   `manualList`: Relationship to `customers` (Many-to-Many).
    *   `excludeList`: Relationship to `customers` (Blacklist for this campaign).
*   **Offer (Optional):**
    *   `coupon`: Relationship to `coupons` (Attach a coupon code to the message).
*   **Performance Stats:**
    *   `totalRecipients`: Number.
    *   `sentCount`: Number.
    *   `failedCount`: Number.
    *   `openCount`: Number (Email/Push only).
    *   `clickCount`: Number (Email only).

### 2.2. Collection: `CampaignLogs` (New)
Tracks the status of each individual message sent to a customer.

**Fields:**
*   `campaign`: Relationship to `campaigns`.
*   `customer`: Relationship to `customers`.
*   `channel`: Select (`email`, `sms`, `zalo`, `push`).
*   `status`: Select (`queued`, `sent`, `delivered`, `failed`, `opened`, `clicked`).
*   `sentAt`: DateTime.
*   `error`: Text (If failed).
*   `messageId`: Text (External ID from provider like SendGrid/Twilio/Zalo).

---

## 3. FEATURE REQUIREMENTS

### 3.1. Campaign Editor (WebApp)
*   **Step 1: Setup:** Name, Channel, Schedule.
*   **Step 2: Audience:** Select "All Customers" or filter by "Last Visit > 30 days", "VIP Level", etc.
*   **Step 3: Design:**
    *   Select a `MarketingTemplate`.
    *   Edit content with preview.
    *   Insert variables: `Hello {{name}}, we miss you!`.
    *   Attach a Coupon (System auto-generates unique codes if needed, or uses a public code).
*   **Step 4: Review & Schedule:** Summary screen before confirming.

### 3.2. Sending Engine (Backend)
*   **Cron Job:** Runs every minute to check for `scheduled` campaigns where `scheduledAt <= now`.
*   **Batch Processing:**
    1.  Lock campaign (Status: `processing`).
    2.  Resolve Audience (Fetch customer list).
    3.  Create `CampaignLogs` for each customer (Status: `queued`).
    4.  Send in batches (e.g., 50 emails/batch) to avoid rate limits.
    5.  Update `CampaignLogs` (Status: `sent` or `failed`).
    6.  Update Campaign Stats.
    7.  Mark Campaign as `completed`.

### 3.3. Tracking & Analytics
*   **Webhooks:** Endpoint to receive "Open", "Click", "Delivery" events from providers (SendGrid, Firebase).
*   **Dashboard:** View campaign performance (Open Rate %, Click Rate %).

---

## 4. INTEGRATION POINTS

*   **Customers:** Source of contact info (Email, Phone, Device Token).
*   **MarketingTemplates:** Visual design source.
*   **Coupons:** Promotional value source.
*   **Notifications Module:** The actual "Sender" service (abstracts the provider logic).

---

## 5. IMPLEMENTATION PLAN

### Phase 1: Core Structure (Current)
*   [x] Define `Campaigns` collection.
*   [ ] Define `CampaignLogs` collection.
*   [ ] Update `Campaigns` fields (Audience, Stats).

### Phase 2: Editor UI (WebApp)
*   [ ] Create Campaign Wizard (Steps 1-4).
*   [ ] Template Selector.
*   [ ] Audience Filter UI.

### Phase 3: Sending Logic
*   [ ] Implement `processCampaigns` cron job.
*   [ ] Implement `sendCampaignBatch` service.
*   [ ] Connect to Email/Push providers.

### Phase 4: Analytics
*   [ ] Implement Webhook handlers.
*   [ ] Create Campaign Report view.
