# Kiosk Mode & Customer Self-Service - Analysis & Design

**Module:** Customer Experience / Kiosk  
**Status:** Implemented (Phase 1)  
**Date:** December 13, 2025  

## 1. Overview
The **Kiosk Mode** (or "Guest Mode") is a specialized interface designed for iPad/Tablet devices located within the spa. It allows customers to perform self-service tasks (Check-in, Forms, Feedback) securely, without exposing internal staff operations or sensitive data.

**Implementation Note:**
- Layout: `app/(kiosk)/layout.tsx` (Isolated environment).
- Check-in: `app/(kiosk)/kiosk/checkin/page.tsx`.
- Consent: `app/(kiosk)/kiosk/consent/[bookingId]/page.tsx`.
- Test Plan: `docs/TEST-PLAN-KIOSK-CAPACITY.md`.

## 2. Core Features (User Requested)

### 2.1. Self Check-in
*   **Workflow:**
    1.  Customer arrives at the front desk.
    2.  Tablet displays "Welcome to IVY Spa".
    3.  Customer enters Phone Number OR Scans QR Code (from booking email).
    4.  System confirms appointment: "Welcome, Ms. Lan! You have a Facial at 10:00 AM."
    5.  Status updates to `Checked-in` (Yellow) on Staff Dashboard.

### 2.2. Digital Consent Forms (Read & Sign)
*   **Workflow:**
    1.  After check-in, if the service requires a consent form (e.g., Laser, Filler), the Kiosk prompts: "Please sign your consent form."
    2.  Customer reads the form (PDF or HTML view).
    3.  **Signature:** Customer signs directly on the touch screen.
    4.  **Submission:** Form is saved to `SignedConsents` collection.
    5.  **Integration:** The system automatically syncs medical data (Allergies, Medications) from the form to `CustomerProfile > MedicalRecords` via the existing `syncMedicalHistory` hook.
    6.  **Security:** Once submitted, the form cannot be edited by the customer.

### 2.3. Queue Status & Smart Wait
*   **Display:** "You are #3 in line." / "Estimated wait time: 5 mins."
*   **Notification:** "We are ready for you! Please proceed to Room 2." (Visual flash or sound).

## 3. Proposed Additional Features (Value Add)

### 3.1. Service Menu & Up-sell (Digital Catalog)
*   **Concept:** While waiting, customers often browse their phones. Why not let them browse *our* services?
*   **Feature:** Interactive Service Menu with high-quality images/videos.
*   **Action:** "Add to today's session" (if time permits) or "Book for next time".
*   **Logic:** Show "Recommended Add-ons" based on their current booking (e.g., Booked Facial -> Recommend LED Mask add-on).

### 3.2. Customer Profile Update
*   **Problem:** Customer data (email, skin concerns) gets outdated.
*   **Feature:** "Is your information up to date?" screen.
*   **Fields:** Update Email, Phone, Birthday, and **Current Skin Concerns** (Acne, Dryness, Aging).
*   **Benefit:** Keeps CRM data clean and personalized.

### 3.3. Beverage Ordering (Hospitality)
*   **Concept:** Luxury experience touchpoint.
*   **Feature:** "Would you like a complimentary drink while you wait?"
*   **Options:** Water, Tea, Coffee.
*   **Action:** Sends notification to "Runner" or Receptionist dashboard.

### 3.4. Post-Service Feedback (Instant Review)
*   **Timing:** Hand the iPad to customer *after* payment or while waiting for product packaging.
*   **Interface:** 5-Star rating + Quick Tags (e.g., "Clean", "Professional", "Relaxing").
*   **Incentive:** "Rate us and get 50 points!"

### 3.5. Membership & Loyalty Dashboard
*   **Feature:** Customer can view their current Membership Tier (Silver/Gold) and Points Balance.
*   **Motivation:** Shows "You are 100 points away from a free massage!" to drive retention.

## 4. Technical Architecture & Security

### 4.1. "Guest Lock" (Security Mode)
*   **Requirement:** The iPad must NOT allow customers to navigate to the Admin Dashboard, POS, or other customers' data.
*   **Implementation:**
    *   **Route Guard:** `/kiosk/*` routes are isolated.
    *   **Session:** Kiosk session does not have Admin Token. It uses a temporary `KioskToken` or `GuestSession`.
    *   **Exit Pin:** To leave Kiosk mode, staff must tap a hidden corner (e.g., 5 times) or a "Staff Login" button and enter a 4-digit PIN.

### 4.2. Device Management
*   **Hardware:** iPad or Android Tablet.
*   **Browser:** Running in Full-Screen Mode (PWA installed).
*   **Guided Access:** Recommend using iOS "Guided Access" to physically lock the Home button.

### 4.3. Data Flow
1.  **Staff Mode:** Receptionist selects "Open Kiosk Mode" for a specific booking/customer.
2.  **Hand-off:** Tablet switches to `/kiosk/session/{bookingId}`.
3.  **Customer Action:** Customer signs form. Data POST to `/api/signed-consents`.
4.  **Backend Logic:**
    *   Creates `SignedConsent` record.
    *   Triggers `syncMedicalHistory` hook to update `Customers` collection.
5.  **Completion:** Screen shows "Thank you! Please return device to staff."
6.  **Reset:** Session clears automatically after timeout or completion.

## 5. UI/UX Design Guidelines

*   **Typography:** Large, readable fonts (Playfair Display for headings).
*   **Contrast:** High contrast for readability (Black text on White/Cream background).
*   **Touch Targets:** Massive buttons (min 60px height).
*   **Language:** Toggle EN/VI prominently displayed.
*   **Tone:** Welcoming, calming, and luxurious.

## 6. Implementation Roadmap

1.  **Phase 1 (Core):** Self Check-in + Digital Consent Forms.
    *   *Note:* Leverage existing `SignedConsents` collection and `syncMedicalHistory` hook in `src/modules/service-ops/collections/SignedConsents.ts`.
2.  **Phase 2 (Data):** Profile Update + Queue Status.
3.  **Phase 3 (Experience):** Service Menu + Beverage Order + Feedback.
