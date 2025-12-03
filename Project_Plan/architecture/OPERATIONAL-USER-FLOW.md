# 🔄 Operational User Flow & System Mapping

**Last Updated:** November 24, 2025
**Context:** Integrated flow between Website (Booking), Reception POS (Check-in/Order), and Staff App (Service Execution).

## 🔗 Quick Links (Operational References)

- **Implementation Guide:** [`docs/IMPLEMENTATION-GUIDE-BOOKING-ORDER.md`](../../docs/IMPLEMENTATION-GUIDE-BOOKING-ORDER.md)
- **Booking API:** [`app/api/bookings/route.ts`](../../website-next/app/api/bookings/route.ts)
- **POS Component:** [`src/modules/sales/components/POS/SpaPOS.tsx`](../../website-next/src/modules/sales/components/POS/SpaPOS.tsx)
- **Admin Dashboard:** [`app/(staff)/dashboard/page.tsx`](../../website-next/app/(staff)/dashboard/page.tsx)

## 🗺️ High-Level Flowchart

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant Web as Website (Booking)
    participant POS as Reception POS (SmartMeal Clone)
    participant Staff as Staff App (Therapist/Dr)

    box "Pre-Arrival" #f9f9f9
        C->>Web: Browse Services & Promotions
        C->>Web: Select Service, Date & Time
        C->>Web: Submit Booking Info (Name, Phone)
        Web-->>C: Booking Confirmation (SMS/Email)
        Web->>POS: Sync Booking Data (Status: Pending)
    end

    box "In-Store: Check-in" #e6f3ff
        C->>POS: Arrive at Spa
        POS->>POS: Retrieve Booking & Convert to Order
        POS->>C: Present Consent Forms (Tablet/Kiosk)
        C->>POS: Sign Digital Consent Forms
        POS->>POS: Update Status: "Checked In" / "Waiting"
    end

    box "In-Store: Service" #fff0f5
        POS->>Staff: Assign Ticket/Order to Staff
        Staff->>C: Consultation & Skin Analysis
        Staff->>Staff: Start Service (Timer Start)
        Note right of Staff: Therapist/Nurse/Doctor performs service
        Staff->>Staff: Complete Service (Timer Stop)
        Staff->>POS: Add Consumables/Upsell Items (Optional)
    end

    box "In-Store: Checkout" #e6f3ff
        C->>POS: Proceed to Counter
        POS->>POS: Finalize Invoice (Service + Products)
        C->>POS: Payment
        POS-->>C: Receipt & Aftercare Instructions
    end
```

## 🔄 Detailed Feature Flow Mapping

### 1. Booking & Scheduling Flow
- **User:** Customer
- **Interface:** Website (`/booking`)
- **Modules:** `Service Ops` (Bookings), `Core` (Notifications)
- **Flow:**
    1. Select Service -> Check Availability (`GET /api/booking/slots`)
    2. Select Staff (Optional) -> Reserve Slot
    3. Enter Details -> Create Booking (`POST /api/bookings`)
    4. System -> Send Confirmation (Email/SMS)

### 2. Check-in & Consent Flow
- **User:** Receptionist / Customer
- **Interface:** POS / Kiosk (`/dashboard/checkin`)
- **Modules:** `Service Ops` (Consents), `EMR` (Records)
- **Flow:**
    1. Scan QR / Search Booking -> Retrieve Details
    2. Generate Consent Forms -> Display on Tablet
    3. Customer Signs -> Save Signature (`POST /api/signed-consents`)
    4. Update Status -> "Checked In"

### 3. Service Execution & EMR Flow
- **User:** Therapist / Doctor
- **Interface:** Staff App (`/staff/schedule`)
- **Modules:** `EMR` (Treatment Records), `Inventory` (Consumables)
- **Flow:**
    1. View Schedule -> Open Patient Record
    2. Review History -> Start Treatment
    3. Record Notes/Photos -> Save Record (`POST /api/emr/records`)
    4. Deduct Consumables -> Update Inventory

### 4. Checkout & Payment Flow
- **User:** Receptionist
- **Interface:** POS (`/pos`)
- **Modules:** `Sales` (Orders), `CRM` (Loyalty), `Marketing` (Coupons)
- **Flow:**
    1. Review Order -> Add Retail Products
    2. Apply Coupon/Points -> Calculate Total
    3. Process Payment -> Update Order Status (`PATCH /api/orders`)
    4. Award Points -> Send Receipt

### 5. Online Consultation Flow (Virtual)
- **User:** Customer / Consultant
- **Interface:** Website (`/booking`) / Agent Inbox (`/webapp/support/inbox`)
- **Modules:** `Service Ops` (Bookings), `Support` (Video Call)
- **Flow:**
    1. **Booking:** Customer selects "Online Consultation" location -> Books slot.
    2. **Confirmation:** System generates Meeting Link -> Sends via Email/Zalo.
    3. **Consultation:**
        *   Customer clicks link -> Joins Waiting Room.
        *   Consultant opens Agent Inbox -> Clicks "Start Video Call".
    4. **Completion:** Consultant adds notes -> Marks Booking "Completed".

## 🧩 Module & Role Mapping

| Phase                 | System Module                            | Primary User                         | Key Actions                                                                                                        | Data State                                                          | Status                 |
| :-------------------- | :--------------------------------------- | :----------------------------------- | :----------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------ | :--------------------- |
| **1. Booking**  | **Website** (Next.js)              | **Customer**                   | • View Menu`<br>`• Select Service`<br>`• Choose Time`<br>`• **NO Consent Forms**                   | `Booking: Pending`                                                | ✅**Integrated** |
| **2. Check-in** | **Reception POS** (Management App) | **Receptionist**               | • Find Booking`<br>`• **Digital Consent Signature**`<br>`• Create Order`<br>`• Assign Staff        | `Booking: Confirmed<br>``Order: Created<br>``Consent: Signed` | ✅**Integrated** |
| **3. Service**  | **Staff App**                      | **Therapist / Nurse / Doctor** | • View Medical History`<br>`• Start/Stop Service`<br>`• **Record Treatment Notes**`b`• Request Supplies | `Order: In Progress<br>``Staff: Busy`                           | ✅**Integrated** |
| **4. Checkout** | **Reception POS**                  | **Receptionist**               | • Review Order Items`<br>`• Apply Discounts`<br>`• Process Payment`<br>`• Print Receipt                  | `Order: Completed<br>``Payment: Paid`                           | ✅**Integrated** |

## 📝 Detailed Process Description

### Phase 1: Website Booking (Customer)

* **Goal:** Frictionless reservation.
* **Key Constraint:** Keep it simple. Do not burden the user with legal forms (Consent) at this stage.
* **Implementation:** [`/booking`](../../website-next/app/(website)/booking/page.tsx)
* **Flow:**
  1. User lands on Home/Service page.
  2. Clicks "Book Now".
  3. Selects Location, Service, and Time slot.
  4. Enters basic contact info (Name, Phone).
  5. System creates a `Booking` record via `POST /api/bookings`.

### Phase 2: Reception Check-in (Receptionist)

* **Goal:** Verify identity, legal compliance, and resource allocation.
* **Key Feature:** **Consent Form Integration**. This is where the specific forms linked to the service (e.g., Botox Consent, Laser Consent) are triggered.
* **Implementation:** [`/dashboard/checkin/quick`](../../website-next/app/(staff)/dashboard/checkin/quick/page.tsx)
* **Flow:**
  1. Customer arrives.
  2. Receptionist looks up booking in POS.
  3. **System Prompt:** "This service requires Consent Form #3 & #5".
  4. Receptionist hands tablet to customer or directs to kiosk.
  5. Customer reads and signs.
  6. Booking is converted to an active `Order` (Ticket).

### Phase 3: Service Execution (Professional Staff)

* **Goal:** Service delivery and tracking.
* **Roles:**
  * **Therapist:** Standard facials, massages.
  * **Nurse/Doctor:** Medical treatments (Injectables, Lasers).
* **Flow:**
  1. Staff receives notification on their device.
  2. Staff reviews Customer Profile (including just-signed Consent).
  3. Staff marks "Start Service".
  4. (Optional) Staff adds products used or additional services requested by client to the Order.
  5. Staff marks "Complete".

### Phase 4: Checkout (Receptionist)

* **Goal:** Payment collection and retention.
* **Implementation:** [`/pos`](../../website-next/app/(staff)/pos/page.tsx)
* **Flow:**
  1. Order details (Service + any add-ons from Staff) are aggregated.
  2. Receptionist confirms total with customer.
  3. Payment processed (Cash/Card/Transfer).
  4. Loyalty points updated.
  5. Aftercare guide sent via Email/Zalo (triggered by system).

## 🔐 Role-Based Access & Feature Maps

### 1. Customer (Guest & Member)
**Access Points:**
- **Public Website:** [`/`](/) - Browse services & promotions.
- **Booking Portal:** [`/booking`](/booking) - Make appointments.
- **Member Portal:** [`/portal`](/portal) - View history, points, rewards.

```mermaid
graph LR
    C[Customer] --> Browse[Browse Services]
    C --> Book[Book Appointment]
    C --> CheckIn[Self Check-in QR]
    C --> Portal[Member Portal]
    Portal --> History[View History]
    Portal --> Rewards[Redeem Points]
```

### 2. Receptionist (Front Desk)
**Access Points:**
- **POS System:** [`/pos`](/webapp/pos) - Sales & Checkout.
- **Check-in Kiosk:** [`/dashboard/checkin`](/webapp/checkin) - Guest intake.
- **Booking Calendar:** [`/dashboard/calendar`](/webapp/calendar) - Schedule management.

```mermaid
graph LR
    R[Receptionist] --> Cal[Manage Calendar]
    R --> CheckIn[Process Check-in]
    R --> POS[POS Checkout]
    R --> CRM[Customer Lookup]
    CheckIn --> Consent[Verify Consent]
    POS --> Payment[Process Payment]
```

### 3. Therapist / Doctor (Clinical Staff)
**Access Points:**
- **My Schedule:** [`/staff/schedule`](/staff/schedule) - Daily appointments.
- **EMR System:** [`/staff/emr`](/staff/emr) - Treatment records.
- **Commission View:** [`/staff/performance`](/staff/performance) - Track earnings.

```mermaid
graph LR
    S[Staff] --> Sched[View Schedule]
    S --> EMR[Clinical Records]
    S --> Inv[Request Supplies]
    EMR --> Hist[View Medical History]
    EMR --> Notes[Write Treatment Notes]
    EMR --> Photos[Upload Before/After]
```

### 4. Manager / Admin
**Access Points:**
- **Admin Dashboard:** [`/admin`](/admin) - CMS & System config.
- **Reports Center:** [`/webapp/reports`](/webapp/reports) - Analytics.
- **Inventory:** [`/webapp/inventory`](/webapp/inventory) - Stock management.

```mermaid
graph LR
    M[Manager] --> Dash[Dashboard Overview]
    M --> Staff[Staff Management]
    M --> Inv[Inventory Control]
    M --> Mkt[Marketing Campaigns]
    M --> Fin[Financial Reports]
```
