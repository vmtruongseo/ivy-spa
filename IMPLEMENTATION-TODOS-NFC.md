# IMPLEMENTATION TODOS - NFC MODULE

**Focus:** NFC Card Management, Design, and Operations
**Status:** Active
**Start Date:** Dec 15, 2025

> 📚 **Reference Documentation:**
>
> - `docs/NFC_Design_Printing/OVERVIEW.md`
> - `docs/NFC_Management/OVERVIEW.md`
> - `docs/DOCS_MODULE_NFC-CARD-MANAGEMENT-SYSTEM.md`

---

## 1. Core Logic & Security (Backend/Utils)

- [x] **Fraud Detection:** Create `src/modules/nfc/utils/fraud-detection.ts`.
  - [x] Implement `checkVelocity` (Rate limiting).
  - [x] Implement `detectLocationMismatch`.
- [x] **Offline Support:** Create `src/modules/nfc/providers/OfflineProvider.tsx`.
  - [x] Implement `OfflineSyncProvider` context.
  - [x] Queue offline scans/writes.
  - [x] Sync when online.

## 2. Admin UI (Frontend)

- [x] **Card Management:** Verify `app/(webapp)/webapp/(general)/nfc/cards/page.tsx`.
  - [x] List all cards with status.
  - [x] Actions: Block, Unlink.
- [x] **Template Designer:** Verify `app/(webapp)/webapp/(general)/nfc/designer/page.tsx`.
  - [x] Integrate `DesignerEditor`.
- [x] **Printing:** Verify `app/(webapp)/webapp/(general)/nfc/print/page.tsx`.
  - [x] Bulk selection of customers.
  - [x] PDF Generation using `CardPrintService`.
- [x] **Issuance:** Verify `app/(webapp)/webapp/(general)/nfc/issue/page.tsx`.
  - [x] Integrate `IssueCardModal`.

## 3. Bulk Operations

- [x] **Component:** Create `src/modules/nfc/components/bulk/BulkOperations.tsx`.
  - [x] Batch status update.
  - [x] Batch print generation.

## 4. Integration

- [X] **POS:** NFC Check-in & Payment (Done).
- [X] **Settings:** Module Toggle (Done).
- [x] **Navigation:** Add NFC menu items to Admin Sidebar (if not present).
- [x] **RBAC Security:**
  - [x] Define permissions in `src/modules/nfc/permissions.ts`.
  - [x] Register in `src/modules/core/access/registry.ts`.
  - [x] Enforce in Collections (`NFCCards`, `NFCTemplates`, etc.).
  - [x] Enforce in UI Pages (`cards`, `issue`, `designer`, `print`).
  - [x] Add RBAC Unit Tests (`src/modules/nfc/__tests__/rbac.test.ts`).

## 5. Testing & QA

- [x] **Unit Tests:**
  - [x] RBAC Permissions (`src/modules/nfc/__tests__/rbac.test.ts`).
  - [x] Fraud Detection Logic.
  - [x] Card Actions (Link/Unlink).
- [x] **Integration Tests:**
  - [x] End-to-end Card Issuance Flow (`src/modules/nfc/__tests__/integration/issuanceFlow.test.ts`).
  - [x] Template Design & Save (`src/modules/nfc/__tests__/integration/templateFlow.test.ts`).
  - [x] Bulk Printing PDF Generation (`src/modules/nfc/__tests__/integration/printFlow.test.ts`).
- [x] **Bug Fixes:**
  - [x] Fix `TemplateBrowser.tsx` variable scope issues.
  - [x] Fix `Announcements.ts` access control import.
  - [x] Fix `linkCard` action to return card object.
