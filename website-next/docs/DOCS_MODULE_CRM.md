# Module Documentation: CRM (Customer Relationship Management)

**Module Name:** CRM
**Path:** `src/modules/crm`
**Description:** The CRM module manages customer profiles, their history, and engagement tools like surveys and beauty journeys.

## 📂 Directory Structure

```
src/modules/crm/
├── collections/       # Payload Collections
│   ├── BeautyJourneys.ts
│   ├── Customers.ts
│   └── Surveys.ts
```

## 🗄️ Data Models

### 1. Customers (`customers`)
*   **Purpose:** Extended profile for clients (linked to `users` auth collection).
*   **Key Fields:** `user` (Relation), `phone`, `dob`, `gender`, `address`, `loyaltyPoints`, `membershipTier`.
*   **Usage:** The central entity for all sales and service history.

### 2. Beauty Journeys (`beauty-journeys`)
*   **Purpose:** Tracks the long-term progress of a customer's treatment plan.
*   **Key Fields:** `customer`, `title`, `startDate`, `goals`, `progressPhotos` (Array), `notes`.
*   **Features:** Allows visual comparison of "Before & After" photos.

### 3. Surveys (`surveys`)
*   **Purpose:** Collects feedback or intake forms.
*   **Key Fields:** `title`, `questions` (JSON/Array), `responses`.

## ⚙️ Key Logic & Workflows

### Customer Sync
*   **Hook:** `syncCustomerFromOrder` (in Sales module).
*   **Logic:** When a new user checks out as a guest, a Customer profile is automatically created or updated based on email/phone.

### Loyalty Program
*   **Points:** Stored in `loyaltyPoints` field on Customer.
*   **Earning:** Points awarded via `awardPointsOnOrder` hook (Marketing module).
*   **Redemption:** Points can be used as a payment method (logic in Sales module).

## 🛠️ Implementation Status
*   ✅ Customer Profiles
*   ✅ Beauty Journey Tracking (Before/After Photos)
*   ✅ Basic Survey Structure
*   🚧 Advanced Segmentation (Planned)
