# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added

- **POS:** Added customer search functionality to find existing customers by phone or name.
- **CRM:** Implemented `syncCustomerFromOrder` hook to automatically sync guest checkout data to the Customer list.
- **Menu:** Added "Orders" to the Webapp Sidebar for easier access.

### Fixed

- **Build:** Removed deprecated `scripts/migrate-customers.ts` and fixed type errors in `ensureCustomerExists.ts` to resolve build failures.
- **Footer:** Merged remote changes for updated logo path.

### Changed

- **Migration:** Updated `/api/migrate/customers` to include historical Order data migration.
