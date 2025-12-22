# Feedback Implementation Status - Dec 13, 2025

## 1. Booking Data Synchronization
**Status:** ✅ Completed

- **Objective:** Ensure customer data (DOB, Preferred Communication) collected during booking is saved to the Customer profile.
- **Changes:**
  - Updated `Bookings` collection schema to include `dob` and `preferredCommunication`.
  - Updated `Customers` collection schema to include matching fields.
  - Enhanced `ensureCustomerExists` utility to update existing customer profiles with new data from bookings.
  - Updated `syncCustomerFromBooking` hook to pass these fields.

## 2. Consent Form Prompt
**Status:** ✅ Completed

- **Objective:** Encourage customers to fill out consent forms before arriving.
- **Changes:**
  - Modified `BookingSuccess` component.
  - Added a prominent "Complete Consent Form" button/link on the booking confirmation screen.

## 3. Marketing - Upcoming Anniversaries
**Status:** ✅ Completed

- **Objective:** Show a list of customers with upcoming birthdays/anniversaries for marketing purposes.
- **Changes:**
  - Created `getUpcomingAnniversaries` Server Action to filter customers with birthdays in the next 30 days.
  - Created `UpcomingAnniversaries` UI component.
  - Integrated the component into the Marketing Dashboard (`/webapp/marketing`) as a new tab.

## 4. Finance - Tip, Revenue & Tax Logic
**Status:** ✅ Completed

- **Objective:** Configure options for Tip calculation (Before/After Tax) and Commission calculation (Deduct Tax/Tip).
- **Changes:**
  - **Finance Settings:** Added `taxIncludedInPrice` option to specify if service prices are Gross or Net.
  - **Tip Settings:** Added `calculationBasis` ('subtotal' vs 'total') to control suggested tip calculations.
  - **Commission Settings:** Added `deductTax` option to control if tax should be deducted from revenue before commission calculation.
  - **Logic:** Updated `calculateCommissionOnOrder` hook to respect the `deductTax` and `taxIncludedInPrice` settings when calculating `saleValue`.

## 5. Dynamic Communication Channels
**Status:** ✅ Completed

- **Objective:** Load `preferredCommunication` options dynamically from settings instead of hardcoded values.
- **Changes:**
  - **Collection:** Created `CommunicationChannels` collection in `src/modules/crm/collections/CommunicationChannels.ts`.
  - **Schema:** Updated `Customers` and `Bookings` to use `relationship` to `communication-channels` for `preferredCommunication`.
  - **Frontend:** Updated `BookingPage` and `StepContact` to fetch and display dynamic channels in the booking form.
  - **API:** Updated `POST /api/bookings` to handle the new `preferredCommunication` field.

---

## Next Steps
- Verify the Tip calculation in the POS UI (frontend) to ensure it uses the `tip-settings` global.
- Verify the Commission reports reflect the new Net Revenue logic.
