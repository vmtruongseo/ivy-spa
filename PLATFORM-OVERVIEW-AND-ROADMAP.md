# IVY Beauty & Spa - Medical Aesthetics Platform Overview & Roadmap

**Date:** December 3, 2025
**Version:** 2.2.1 (Launch Ready)
**Prepared For:** Stakeholder Review & Acceptance

---

## 1. Executive Summary

The **IVY Beauty & Spa Platform** is a comprehensive, enterprise-grade digital solution designed specifically for the Medical Aesthetics industry. It unifies the customer-facing experience (Website) with powerful backend operations (WebApp) into a single, cohesive ecosystem.

Built on a modern **Modular Monolith Architecture** using **Next.js 16** and **PayloadCMS 3.0**, the platform ensures high performance, scalability, and seamless data synchronization across all modules. It replaces fragmented tools with an all-in-one solution for Booking, POS, CRM, Marketing, and Staff Management.

---

## 2. Platform Modules & Features

### A. Customer Experience (The Website)

*A luxury, high-conversion digital storefront.*

| Feature Group             | Key Capabilities                                                                                                                                                                                                                                                                                                                            |
| :------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Brand Identity**  | •**Tiffany Luxury Design System:** Pixel-perfect UI with consistent branding.`<br>`• **Visual Storytelling:** Hero sliders, Before/After galleries, Video hub.`<br>`• **Trust Signals:** Certificates carousel, Core value cards, Social proof reviews.                                                            |
| **Smart Booking**   | •**5-Step Booking Wizard:** Streamlined flow (Location -> Service -> Staff -> Time -> Info).`<br>`• **Real-time Availability:** Direct sync with staff schedules.`<br>`• **Multi-Branch Support:** Seamless switching between locations.                                                                           |
| **E-Commerce**      | •**Full Product Catalog:** Skincare products with categories, filters, and search.`<br>`• **Shopping Cart:** Persistent cart with quantity controls.`<br>`• **Checkout:** Secure flow with guest checkout and order tracking.`<br>`• **Promotions:** Coupon code application and Gift Voucher purchasing. |
| **Content Hub**     | •**Service Menu:** Detailed pages for 28+ services with pricing and FAQs.`<br>`• **Beauty Blog:** Educational content to drive SEO and engagement.`<br>`• **Knowledge Base:** Structured Q&A for treatments and aftercare.                                                                                         |
| **AI Consultant**   | •**IVY Assistant:** 24/7 AI Chatbot for inquiries and navigation.`<br>`• **Context-Aware:** Knows prices, services, staff, and brand identity.`<br>`• **Transcript Export:** Customers can download chat history.`<br>`• **Smart Handoff:** Seamlessly transfers complex queries to human agents.         |
| **Customer Portal** | •**Basic Access:** Order Tracking and Booking History.`<br>`• **Secure Profile:** View personal details and consent forms.                                                                                                                                                                                                  |

### B. Operations & Management (The WebApp)

*A powerful command center for staff and management.*

#### 1. Service Operations (Booking & Scheduling)

- **Unified Calendar:** Drag-and-drop calendar for managing appointments across all staff/rooms.
- **Kanban View:** Visual pipeline of bookings (Pending -> Confirmed -> Checked-in -> Completed).
- **Booking Journey Tracker:** Advanced tracking of "Wait Time", "Turnaround Time", and Per-Service Staff Assignment.
- **Staff Rostering:** Manage shifts, time-off, and availability.
- **Resource Management:** Room and equipment allocation to prevent double-booking.

#### 2. Sales & POS (Point of Sale)

- **Unified POS Interface:** Sell Services and Products in a single transaction.
- **Quick Check-in:** QR code scanning for instant customer retrieval.
- **Flexible Payments:** Support for Split Payments, Gift Cards, and Deposits.
- **Order Management:** Track order status, print invoices, and manage refunds.

#### 3. CRM (Customer Relationship Management)

- **Customer 360 Profile:** Complete view of history, preferences, and spending.
- **Beauty Journey:** Visual timeline of treatments and progress photos (Before/After).
- **Medical Records (EMR):** Secure storage of treatment notes and parameters.
- **Consent Forms:** Digital e-signatures for medical consent forms (GDPR compliant).

#### 4. Marketing & Loyalty

- **Campaign Manager:** Create and track Coupons and Vouchers.
- **Automated Notifications:** SMS/Email reminders with Location & Contact Info injection.
- **SEO Optimization:** Dynamic sitemaps, `llm.txt` for AI indexing, and structured data.
- **Social Hub:** Unified inbox and content planner for Facebook, TikTok, Zalo.
- **Reputation Management:** Automated review collection and sentiment analysis.

#### 5. Automation & Workflows (New)

- **Workflow Engine:** Visual builder for creating automation rules (e.g., "If VIP books, send gift").
- **Triggers & Actions:** Integration with all platform modules (Booking, CRM, Marketing).
- **Reference Docs:**
  - [Social Channels &amp; Marketing Hub](docs/DOCS_MODULE_SOCIAL-CHANNEL.md)
  - [Workflow Automation Engine](docs/DOCS_MODULE_WORKFLOW-ENGINE-SYSTEM.md)

#### 6. HR & Payroll

- **Staff Management:** Profiles, roles, and permissions (RBAC).
- **Rostering System:** Shift planning with weekly calendar view.
- **Leave Management:** Request and approval workflow for time-off.
- **Payroll Engine:** Auto-calculate Base Salary + Commissions + Tips - Deductions.
- **Performance Tracking:** Commission calculation based on services/products sold (Grade-based rates).
- **Tips Management:** Separate tracking for Cash vs. Digital tips with Payout logic.
- **Attendance:** Check-in/out logging with GPS/Location validation.

#### 7. Customer Support Center

- **Unified Inbox:** Centralized chat from Website, Zalo, Facebook, etc.
- **Ticket System:** Manage support requests with priority and assignment.
- **AI Agent Integration:** AI drafts responses and summarizes conversations.
- **Video Consultation:** WebRTC-based video calls with Screen Sharing, Recording, and Interactive Emojis.

#### 8. System Administration

- **System Status Dashboard:** Real-time monitoring of DB, AI, and API health.
- **Multi-Location Config:** Centralized management of branch settings.
- **Role-Based Access Control:** Granular permissions for Admin, Manager, Staff.
- **Audit Logs:** Track sensitive actions (Price changes, Record unlocking).

#### 9. Inventory Management

- **Product Catalog:** Manage retail and professional products.
- **Consumables Tracking:** Deduct stock automatically when services are performed.
- **Purchase Orders:** Full workflow (Draft -> Sent -> Received) for supplier replenishment.
- **Stock Tracking:** Real-time inventory levels with low-stock alerts.

#### 10. Omnichannel Retail (eGuru Integration)

- **Channel Manager:** Sync products, inventory, and orders with Shopee, Lazada, TikTok Shop.
- **Advanced OMS:** Centralized order processing, shipping gateway integration (GHTK, GHN), and RMA (Returns) workflow.
- **Call Center (VoIP):** Click-to-call, call recording, and popup customer info (Stringee/CMC integration).

#### 11. Advanced Tech Features (SmartMeal Migration)

- **NFC Management:** Issue and manage NFC member cards for check-in and payments.
- **Template Design System:** Drag-and-drop builder for email, invoice, and voucher templates.
- **Offline Mode (PWA):** Cache critical data (appointments, tickets) for offline access.
- **Affiliate System:** Partner portal for KOLs/KOCs with tracking links and commission payouts.

---

## 3. Technology Stack

- **Frontend:** Next.js 14 (App Router), React, Tailwind CSS, Framer Motion.
- **Backend:** PayloadCMS 3.0 (Headless CMS), Node.js.
- **Database:** MongoDB (Scalable, Document-oriented).
- **AI:** OpenAI (GPT-4o) & Google Gemini (Flash 1.5) Hybrid Strategy.
- **Infrastructure:** Vercel (Hosting), AWS S3 (Media Storage).
- **Mobile:** PWA (Progressive Web App) with Offline Support & Push Notifications.
- **Hardware:** NFC Readers, Thermal Printers (ESC/POS).

---

## 4. Roadmap for Expansion

### Phase 4.2: System-Wide Automation Integration (Q1 2026)

*Foundation: Connecting all modules to the central Workflow Engine.*

#### 1. Event Bus & Trigger Standardization

- **Unified Event Registry:** Define standard events for all modules (`booking.*`, `crm.*`, `inventory.*`, `pos.*`).
- **Real-time Webhooks:** Ensure all modules emit events to the Workflow Engine immediately.

#### 2. Action Registry Implementation

- **Module APIs:** Expose internal functions as "Actions" (e.g., `crm.update_score`, `marketing.send_zns`).
- **Security & Context:** Ensure actions run with correct permissions and data context.

#### 3. Legacy Logic Migration

- **Refactoring:** Move hardcoded business logic (e.g., "Send SMS on Birthday") into the Workflow Engine.
- **Testing:** Verify that automated workflows replace hardcoded scripts 1:1.

### Phase 4.5: Operational Intelligence & Automation (Q2 2026)

*Focus on efficiency, compliance, and granular tracking.*

#### 1. Advanced Booking Journey Tracker

- **Granular Time Tracking:** Measure "Wait Time" (Check-in → Service Start) and "Turnaround Time".
- **Per-Service Staff Assignment:** Assign different specialists for multi-service bookings (e.g., Facial by Staff A, Massage by Staff B).
- **Actual vs. Planned Duration:** Analyze service efficiency and optimize scheduling slots.

#### 2. Operational SOPs & Smart Triggers (Powered by Workflow Engine)

- **Smart Task Triggers:** Auto-assign tasks based on events (e.g., "Room 1 needs cleaning" after Checkout).
- **Compliance Checklists:** Mandatory SOP steps for staff before/during/after treatments.
- **Automated Follow-ups:** Trigger personalized care sequences based on treatment outcomes.
- **Implementation:** Built on top of the [Workflow Automation Engine](docs/DOCS_MODULE_WORKFLOW-ENGINE-SYSTEM.md).

#### 3. Advanced KPI & Performance Dashboard

- **Staff Performance:** Retention rate, Re-booking rate, and Customer satisfaction score (CSAT).
- **Operational Efficiency:** Room utilization heatmaps and Equipment usage tracking.
- **Financial Forecasting:** AI-driven revenue predictions based on booking trends.

### Phase 5: Customer Portal 2.0 (Q3 2026)

- **Loyalty Program:** Points accumulation and redemption.
- **Self-Service Dashboard:** Advanced re-booking and membership management.
- **Wallet:** Store prepaid cards and gift vouchers.

### Phase 6: Native Mobile App (Q4 2026)

- **iOS & Android App:** Dedicated app for customers.
- **Push Notifications:** Personalized offers and reminders.
- **Biometric Login:** FaceID/TouchID for security.

### Phase 7: Advanced Intelligence (Q4 2026)

- **Predictive Analytics:** AI forecasting for revenue and inventory.
- **Personalized Recommendations:** AI-driven product/service suggestions based on history.
- **Voice Booking:** Voice-activated booking assistant.

---

## 5. Acceptance & Feedback

This platform is currently in **Version 2.2.1** and is ready for:

1. **User Acceptance Testing (UAT):** Verification of all core flows (Booking, POS, Checkout).
2. **Content Review:** Validation of service descriptions, prices, and images.
3. **Operational Training:** Staff onboarding on the WebApp POS and Calendar.

Please review the features listed above and provide feedback on any critical gaps or adjustments needed before the official public launch.



### Quản lý công việc & vận hành
