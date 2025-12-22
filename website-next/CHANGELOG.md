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
- Fixed **Missing Exports** in `services/actions.ts` and `products/actions.ts`.
- Fixed **Type Mismatches** for `importServices` and `importProducts` actions by properly typing variables and casting where necessary.
- Updated `DataExportImport` component to handle import results and show detailed error messages.
- Enhanced **Import Logic** to support **Updates**: If an `ID` is present in the CSV, the system now updates the existing record instead of creating a duplicate.
- **Expanded Export Columns**: Added support for importing/exporting more fields:
  - **Services**: `Order`, `IsPopular`, `IsFeatured`, `IsBestSeller`. (Note: RichText Description is excluded to prevent format issues).
  - **Products**: `Brand`, `Unit`, `CostPrice`, `Barcode`. (Note: RichText Description is excluded).
