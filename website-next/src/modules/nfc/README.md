# NFC Module

This module handles all NFC-related functionality for the IVY Beauty & Spa platform (formerly SmartMeal).

## Structure

- **actions/**: Server Actions for PayloadCMS integration.
- **components/**: React components for the UI.
  - **admin/**: Admin management interfaces (Cards, Templates).
  - **analytics/**: Usage statistics and dashboards.
  - **bulk/**: Batch operations (Import/Export, Mass Updates).
  - **designer/**: Visual card template designer.
  - **history/**: Transaction logs.
  - **inventory/**: Physical card inventory management.
  - **issuance/**: Card request and issuance workflow.
  - **print/**: Bulk printing and PDF generation.
  - **system/**: System-wide components (Notifications).
  - **writer/**: Web NFC writer interface.
- **providers/**: React Context providers (Offline, Notifications).
- **services/**: Core services (Web NFC, Security).
- **utils/**: Helper functions.

## Key Components

- `CardList`: Main interface for managing NFC cards.
- `NFCWriter`: Interface for writing data to physical NFC tags using Web NFC API.
- `TemplateDesigner`: Drag-and-drop editor for card designs.
- `OfflineProvider`: Handles offline synchronization queue.
- `BatchOperations`: Manages long-running background tasks.

## Usage

Import components from their respective directories. Ensure `OfflineProvider` and `NotificationProvider` are wrapped around the application root or the module root.

## Security

This module uses `crypto.subtle` for client-side hashing and validation. Ensure the application is served over HTTPS for Web NFC and Web Crypto APIs to work correctly.
