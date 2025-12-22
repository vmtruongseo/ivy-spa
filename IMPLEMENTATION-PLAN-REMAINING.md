# IMPLEMENTATION PLAN - REMAINING FEATURES

## 1. HR & Payroll (Advanced)
- [x] **Attendance System:** Implement QR Code check-in/out for staff.
- [x] **Payroll Settings:** UI to configure Base Salary, Commission Rules (tiered, flat), and Deductions per staff.
- [x] **Payslip Generation:** Enhance the current "Staff View" print to include company logo, pay period details, and deduction lines.
- [x] **Performance Metrics:** Add charts for staff retention, rebooking rates, and average ticket value.

## 2. Inventory Management (Enhanced)
- [x] **Quick Actions:** Add "Quick Adjust" buttons (+/-) on the list view.
- [x] **Filtering:** Add filters for Category, Supplier, Low Stock status.
- [x] **Import/Export:** Implement CSV import for bulk product updates and export for stocktaking.
- [x] **Purchase Orders:** Create a module to generate POs for suppliers based on low stock.

## 3. Marketing & Campaigns
- [x] **Coupons UI:** Create a management interface for the `coupons` collection (Create, Edit, Track usage).
- [x] **Gift Vouchers:** Create a UI for selling and redeeming gift cards.
- [x] **Campaign Manager:** Dashboard to create Email/SMS campaigns (using the external API module).

## 4. External Integrations
- [x] **SMS Module:** Integrate Twilio or a local SMS provider API for notifications and marketing.
    - [x] Created `SmsService` (Mock provider ready for Twilio).
    - [x] Integrated into `CampaignManager`.
- [x] **Google Business:** Connect to GMB API to sync bookings and reviews.
    - [x] Created `IntegrationSettings` Global Config.
    - [x] Created Settings UI for API Keys.
- [x] **Facebook/Instagram:** Integrate Meta Pixel and Booking button.
    - [x] Created Settings UI for Pixel ID and Access Token.

## 5. Reporting & Analytics (Modular)
- [x] **Dashboard Refactor:** Split the main Finance dashboard into sub-modules:
    - `Revenue Reports`
    - `Service Performance`
    - `Product Sales`
    - `Branch Comparison`
- [x] **Custom Reports:** Allow users to build custom reports by selecting metrics and dimensions.

## 6. AI Chatbot
- [x] **Integration:** Connect an LLM (OpenAI/Gemini) to the booking system.
- [x] **Training:** Feed service menu and FAQ data to the bot.
- [x] **Interface:** Add a chat widget to the customer-facing website.

## 7. System & Security
- [x] **Audit Logs:** Track all sensitive actions (price changes, deletions) with user ID and timestamp.
- [x] **Backup:** Manual system backup (JSON export) for critical collections.
