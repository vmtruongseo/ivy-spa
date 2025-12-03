# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added

- **AI:** Enhanced AI Context with Brand Identity (Slogan, Positioning), Static Pages (About, Contact), and Marketing Assets (Products, Coupons, Blogs).
- **AI:** Added Chat Transcript Export feature (Download as .txt) in the Chat Widget.
- **AI:** Implemented `llm.txt` route to serve a Markdown summary of the website for external AI agents.
- **AI:** Persisted OpenAI Thread ID in Chat Sessions to maintain conversation context across requests.
- **AI:** Improved Agent Name resolution in Chat Service (IVY Assistant vs. System vs. Staff Name).
- **Settings:** Expanded Webapp Admin Settings (`/webapp/settings`) to include full configuration for Integrations (SMS, Video, AI, Social, Marketing) and Module Toggles (including Customer Support).
- **AI:** Added System Status Dashboard (`/admin/system-status`) for real-time monitoring of DB, AI, and API health.
- **AI:** Added "Test Connection" button in CMS Settings for immediate API key verification.
- **AI:** Added granular model configuration (OpenAI vs Gemini) with automatic fallback logic.
- **POS:** Added customer search functionality to find existing customers by phone or name.
- **CRM:** Implemented `syncCustomerFromOrder` hook to automatically sync guest checkout data to the Customer list.
- **Menu:** Added "Orders" to the Webapp Sidebar for easier access.

### Fixed

- **Build:** Resolved TypeScript errors in `BookingListClient` (missing icon) and `IntegrationSettings` (component typing).
- **Build:** Removed deprecated `scripts/migrate-customers.ts` and fixed type errors in `ensureCustomerExists.ts` to resolve build failures.
- **Footer:** Merged remote changes for updated logo path.

### Changed

- **Migration:** Updated `/api/migrate/customers` to include historical Order data migration.
