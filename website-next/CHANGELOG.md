# Changelog

## [Unreleased]

### Added
- **Import/Export Functionality**:
  - Created reusable `DataExportImport` component supporting CSV export/import.
  - Implemented async data fetching for exports to handle large datasets.
  - Added "Export CSV" button to Services (`/webapp/services`) and Products (`/webapp/products`) pages.
  - Added `getAllServices` and `getAllProducts` server actions for full dataset export.
- **UI Standardization**:
  - Refactored `Services Categories` page (`/webapp/services/categories`) to use the generic `CategoryListClient` component.
  - Implemented "Quick Edit" functionality for Service Categories, linking to the Catalog detail view.

### Changed
- **Dependencies**:
  - Replaced `use-toast` with `sonner` in `DataExportImport` component for better compatibility.
- **Services Page**:
  - Updated header layout to accommodate the new Export button.
- **Products Page**:
  - Updated header layout to accommodate the new Export button.

### Fixed
- Resolved build errors related to missing modules and type mismatches in export/import logic.
