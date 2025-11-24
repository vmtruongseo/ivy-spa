# Backend Requirements: Booking & Order System

**Date:** November 23, 2025
**Status:** Draft
**Purpose:** Define the data models and API endpoints required to support the newly implemented Booking Check-in and Order Tracking frontend features.

---

## 1. Context

The frontend currently uses **mock data** or **client-side generated IDs** for:

1. **Booking Success:** Generates a random ID.
2. **Check-in Page (`/booking/[id]/checkin`):** Simulates fetching data.
3. **Order Tracking:** Placeholder functionality.

To make these features functional, we need to implement the corresponding Collections and APIs in PayloadCMS.

---

## 2. Booking System

### 2.1 Data Model (`bookings` Collection)

**Collection Config:**

* **Slug:** `bookings`
* **Access Control:**
  * `create`: Public (Anyone can submit a booking).
  * `read`: Admin (All), Public (Only their own via ID/Token).
  * `update`: Admin only.
  * `delete`: Admin only.

**Field Definitions:**

| Field                    | Type         | Config                                        | Description                                                            |
| :----------------------- | :----------- | :-------------------------------------------- | :--------------------------------------------------------------------- |
| `bookingId`            | Text         | `unique: true`, `index: true`             | Public ID (e.g.,`BK-20251123-A1B2`). Generated via hook.             |
| `customer`             | Group        | `required: true`                            | Guest details.                                                         |
| `customer.fullName`    | Text         | `required: true`                            | Customer name.                                                         |
| `customer.phone`       | Text         | `required: true`                            | Contact number.                                                        |
| `customer.email`       | Email        | `required: true`                            | For confirmation emails.                                               |
| `appointment`          | Group        | `required: true`                            | Appointment details.                                                   |
| `appointment.date`     | Date         | `required: true`                            | Date of service (ISO format).                                          |
| `appointment.time`     | Text         | `required: true`                            | Time slot (e.g., "14:30").                                             |
| `appointment.location` | Relationship | `relationTo: 'locations'`                   | Selected branch.                                                       |
| `appointment.services` | Relationship | `relationTo: 'services'`, `hasMany: true` | Selected treatments.                                                   |
| `status`               | Select       | `defaultValue: 'pending'`                   | `pending`, `confirmed`, `completed`, `cancelled`, `no-show`. |
| `notes`                | Textarea     |                                               | Customer special requests.                                             |
| `internalNotes`        | Textarea     | `admin: { position: 'sidebar' }`            | Staff notes (hidden from public API).                                  |

### 2.2 Business Logic & Hooks

1. **`beforeChange` Hook (Create):**

   * **ID Generation:** Generate readable `bookingId` (Format: `BK-{YYYY}{MM}{DD}-{RANDOM_4_CHARS}`).
   * **Validation:** Ensure `date` is not in the past.
   * **Duration Calculation:** Calculate total duration based on selected `services` and store in `appointment.duration` (optional but recommended).
2. **`afterChange` Hook (Create):**

   * **Email Notification:**
     * Send **Customer Confirmation** email (Template: `booking-confirmation`).
     * Send **Admin Alert** email to the specific `location`'s email address.

### 2.3 API Endpoints & Integration

#### A. Create Booking

* **Endpoint:** `POST /api/bookings`
* **Frontend File:** `components/features/booking/BookingWizard.tsx`
* **Payload:**
  ```json
  {
    "customer": {
      "fullName": "Nguyen Van A",
      "phone": "0909999999",
      "email": "khachhang@example.com"
    },
    "appointment": {
      "date": "2025-11-25T00:00:00.000Z",
      "time": "10:00",
      "location": "654321...",
      "services": ["123456...", "789012..."]
    },
    "notes": "Da nhạy cảm"
  }
  ```
* **Response:** `{ "message": "Booking created successfully", "doc": { "bookingId": "BK-20251125-X9Y8" } }`

#### B. Get Booking Details (Check-in)

* **Endpoint:** `GET /api/bookings`
* **Frontend File:** `components/features/booking/CheckInCard.tsx`
* **Query:** `?where[bookingId][equals]=BK-20251125-X9Y8`
* **Security Note:** Ensure the API user has permission to read this specific booking, or use a custom endpoint `/api/checkin/:bookingId` that returns a sanitized object (hiding internal notes).
* **Response:**
  ```json
  {
    "docs": [
      {
        "bookingId": "BK-20251125-X9Y8",
        "status": "confirmed",
        "customer": { "fullName": "Nguyen Van A", ... },
        "appointment": { ... }
      }
    ]
  }
  ```

---

## 3. Order System (E-Commerce)

### 3.1 Data Model (`orders` Collection)

| Field                 | Type          | Description                                        |
| :-------------------- | :------------ | :------------------------------------------------- |
| `orderNumber`       | Text (Unique) | Public Order ID (e.g.,`ORD-9988`).               |
| `items`             | Array         | List of products, quantities, and snapshot prices. |
| `total`             | Number        | Total order value.                                 |
| `paymentStatus`     | Select        | `unpaid`, `paid`, `refunded`.                |
| `fulfillmentStatus` | Select        | `processing`, `shipped`, `delivered`.        |
| `shippingAddress`   | Group         | Address fields.                                    |

### 3.2 Required APIs

#### A. Create Order

* **Endpoint:** `POST /api/orders`
* **Trigger:** User completes Checkout.
* **Action:** Create order record, trigger payment gateway (if applicable), send email.

#### B. Track Order

* **Endpoint:** `GET /api/orders/:id`
* **Trigger:** User visits "Track Order" page.
* **Response:** Status, estimated delivery, items list.

---

## 4. Implementation Plan

1. **Define Collections:** Create `src/payload/collections/Bookings.ts` and `Orders.ts`.
2. **Access Control:** Ensure public `create` access but restricted `read` access (require ID/Token).
3. **Frontend Integration:**
   * Update `BookingWizard` to POST to real API.
   * Update `CheckInCard` to fetch from real API.
   * Update `Checkout` flow to POST to real API.
