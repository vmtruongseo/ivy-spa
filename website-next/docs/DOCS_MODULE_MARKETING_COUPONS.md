# MODULE ANALYSIS: MARKETING (Coupons, Gift Cards, Campaigns)

**Date:** December 7, 2025
**Status:** Analysis & Design Proposal
**Author:** AI Assistant

---

## 1. CURRENT STATE ANALYSIS

### 1.1. Coupons (`src/modules/marketing/collections/Coupons.ts`)
*   **Existing Features:** Code, Title, Description, Type (%, Fixed), Value, MinOrderValue, Dates, UsageLimit.
*   **Gaps:**
    *   **Visuals:** No image or template support.
    *   **Visibility:** No control over where the coupon is displayed (POS vs Website vs Notification).
    *   **Targeting:** No specific user segment targeting within the coupon itself (relies on manual distribution).

### 1.2. Vouchers/Gift Cards (`src/modules/marketing/collections/Vouchers.ts`)
*   **Existing Features:** Code, Value, Balance, CustomerName, Expiry, Status.
*   **Gaps:**
    *   **Visuals:** No "Gift Card" design templates (Birthday, Christmas, etc.).
    *   **Purchase Flow:** No clear link to how a customer buys a gift card (is it a product?).
    *   **Redemption:** Basic balance tracking only.

### 1.3. Campaigns (`src/modules/marketing/collections/Campaigns.ts`)
*   **Existing Features:** Name, Type (Email/SMS/Push), Status, Content, TargetAudience (Basic).
*   **Gaps:**
    *   **Smart Channel:** No logic to auto-select the best channel for a user.
    *   **Coupon Integration:** No direct field to attach a coupon to a campaign.
    *   **Automation:** No trigger-based campaigns (e.g., "Birthday", "Post-Service").

---

## 2. DETAILED DESIGN PROPOSAL

### 2.1. Coupon & Gift Card Templates
**Objective:** Allow staff to create visually appealing coupons/cards for specific events (Holidays, Birthdays).

**New Collection: `MarketingTemplates`**
*   **Fields:**
    *   `name`: string (e.g., "Christmas 2025")
    *   `type`: select ('coupon', 'gift_card', 'email', 'notification')
    *   `category`: select ('holiday', 'birthday', 'promotion', 'anniversary')
    *   `design`: group
        *   `backgroundImage`: media
        *   `backgroundColor`: color
        *   `textColor`: color
        *   `layout`: select ('classic', 'modern', 'minimal')
    *   `content`: richText (Default message)

**Integration:**
*   Add `template` relationship to `Coupons` and `Vouchers`.
*   When creating a coupon, admin selects a template to preview how it looks in the app/email.

### 2.2. Display & Visibility Settings
**Objective:** Control where coupons appear to drive engagement.

**Update `Coupons` Collection:**
*   Add `displaySettings`: group
    *   `showOnPos`: checkbox (Staff can see/apply in POS)
    *   `showOnWebsite`: checkbox (Visible in "Promotions" page)
    *   `showInCheckout`: checkbox (Suggest at checkout)
    *   `isFeatured`: checkbox (Show in Hero/Carousel)
    *   `notificationTrigger`: select ('none', 'on_login', 'near_expiry')

### 2.3. Smart Campaigns & Notifications
**Objective:** Send the right message to the right user via the right channel.

**Update `Campaigns` Collection:**
*   Add `smartChannel`: boolean (If true, system picks best channel)
*   Add `attachedCoupon`: relationship to `Coupons`
*   Add `trigger`: select ('manual', 'birthday', 'post_service', 'inactive_30_days')

**Logic (Smart Channel):**
1.  Check User Preferences (New field in `Users`: `preferredCommunication`).
2.  If not set, check `lastActiveChannel` (Did they open the last email? Or click the last push?).
3.  Fallback priority: Push > Zalo > Email > SMS (Cost optimization).

---

## 3. IMPLEMENTATION PLAN

### Phase 1: Templates & Visuals
1.  Create `MarketingTemplates` collection.
2.  Update `Coupons` and `Vouchers` to link to templates.
3.  Build UI for "Coupon Card" rendering in React.

### Phase 2: Visibility Logic
1.  Update `Coupons` schema with `displaySettings`.
2.  Update `GET /api/marketing/coupons` to filter by location (POS/Web).
3.  Update Frontend to render Featured Coupons.

### Phase 3: Smart Campaigns
1.  Update `Users` collection with `communicationStats` (open rates per channel).
2.  Implement "Smart Send" logic in `Campaigns` hooks.
3.  Integrate Notification System (Firebase/OneSignal) for Push.

---

## 4. TECHNICAL SCHEMA UPDATES

```typescript
// src/modules/marketing/collections/MarketingTemplates.ts
export const MarketingTemplates: CollectionConfig = {
  slug: 'marketing-templates',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'previewImage', type: 'upload', relationTo: 'media' },
    { name: 'htmlContent', type: 'code', admin: { language: 'html' } },
    // ... styling fields
  ]
}

// Update Coupons.ts
fields: [
  // ... existing
  {
    name: 'presentation',
    type: 'group',
    fields: [
      { name: 'template', type: 'relationship', relationTo: 'marketing-templates' },
      { name: 'displayLocations', type: 'select', hasMany: true, options: ['pos', 'web_home', 'web_checkout'] },
      { name: 'isFeatured', type: 'checkbox' }
    ]
  }
]
```
