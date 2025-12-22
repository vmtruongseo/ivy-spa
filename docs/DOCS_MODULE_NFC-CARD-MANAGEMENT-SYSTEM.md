# MODULE STATUS: NFC CARD MANAGEMENT SYSTEM

## 1. Executive Summary

**Status:** ✅ **MIGRATION & INTEGRATION COMPLETED** (Phases 1-4)
**Last Updated:** December 15, 2025

This document outlines the architecture and status of the **NFC Card Management System** in the **IVY Beauty & Spa Platform** (Next.js 16/PayloadCMS). The core migration from the legacy SmartMeal platform is complete, including the Designer, Inventory, Security systems, and POS Integration.

The module enables:

1. **Physical/Digital Membership Cards:** Issue NFC cards for customers.
2. **Staff Access Cards:** Issue NFC cards for staff members (Timekeeping/Access).
3. **One-Tap Check-in & Payment:** Fast operations at the POS.
4. **Visual Card Designer:** Drag-and-drop editor to design physical card layouts.
5. **Offline Capability:** Critical for ensuring operations continue during internet outages.

## 2. Architecture & Tech Stack

| Feature              | Implementation Details                                                                 | Status       |
| :------------------- | :------------------------------------------------------------------------------------- | :----------- |
| **Framework**        | Next.js 16 (App Router)                                                                | ✅ Implemented |
| **Database**         | PayloadCMS (MongoDB)                                                                   | ✅ Implemented |
| **Auth**             | Payload Auth                                                                           | ✅ Implemented |
| **UI Library**       | Shadcn/UI + Tailwind                                                                   | ✅ Implemented |
| **Icons**            | `lucide-react`                                                                         | ✅ Implemented |
| **NFC API**          | Web NFC API (Browser-native)                                                           | ✅ Implemented |

---

## 3. Data Schema (PayloadCMS)

The following collections are implemented in `src/modules/nfc/collections/`:

### 3.1. `nfc-cards`

Stores the link between a physical card and a user (Customer or Staff).

```typescript
export const NFCCards: CollectionConfig = {
  slug: 'nfc-cards',
  fields: [
    { name: 'uid', type: 'text', required: true, unique: true, label: 'NFC Serial (UID)' },
    { 
      name: 'customer', 
      type: 'relationship', 
      relationTo: ['customers', 'staff'], // Polymorphic Relation
      required: true,
      label: 'Assigned To'
    },
    { name: 'cardNumber', type: 'text', unique: true, label: 'Visual Card ID' },
    { name: 'status', type: 'select', options: ['active', 'blocked', 'lost'], defaultValue: 'active' },
    { name: 'balance', type: 'number', defaultValue: 0 }, // Stored value (Prepaid)
    { name: 'lastUsedAt', type: 'date' },
    { name: 'template', type: 'relationship', relationTo: 'nfc-templates' }
  ]
}
```

### 3.2. `nfc-templates`

Stores the JSON design for the card layout (Canvas).

```typescript
export const NFCTemplates: CollectionConfig = {
  slug: 'nfc-templates',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'dimensions', type: 'group', fields: [
        { name: 'width', type: 'number', defaultValue: 1016 }, // 85.6mm @ 300dpi
        { name: 'height', type: 'number', defaultValue: 648 }  // 54mm @ 300dpi
    ]},
    { name: 'elements', type: 'json', required: true }, // The CanvasElement[] array
    { name: 'previewImage', type: 'upload', relationTo: 'media' },
    { name: 'isDefault', type: 'checkbox', defaultValue: false }
  ]
}
```

### 3.3. `nfc-logs`

Audit trail for security and fraud detection.

```typescript
export const NFCLogs: CollectionConfig = {
  slug: 'nfc-logs',
  fields: [
    { name: 'card', type: 'relationship', relationTo: 'nfc-cards' },
    { name: 'action', type: 'select', options: ['tap_checkin', 'payment', 'write', 'block'] },
    { name: 'deviceInfo', type: 'json' }, // User Agent, IP
    { name: 'location', type: 'relationship', relationTo: 'locations' },
    { name: 'status', type: 'select', options: ['success', 'failed', 'fraud_suspected'] }
  ]
}
```

---

## 4. Component Inventory & Status

### 4.1. Core NFC Logic (Hooks & Services)

*Location: `src/modules/nfc/`*

1. **`useNFC.ts`** (`hooks/useNFC.ts`):
   - ✅ Wraps `NDEFReader` (Web NFC), `WebUSBService`, and `LocalBridgeService`.
   - ✅ Handles `scan()`, `write()`, and permission errors.
   - ✅ Supports mode switching (Native / USB / Bridge).

2. **`WebUSBService.ts`** (`services/WebUSBService.ts`):
   - ✅ Implements WebUSB API for supported readers.
   - ⚠️ Limited by browser security policies for Smart Cards.

3. **`LocalBridgeService.ts`** (`services/LocalBridgeService.ts`):
   - ✅ Connects to local WebSocket server (`ws://localhost:3001`).
   - ✅ Bypasses browser restrictions for ACR122U.

4. **`NFCProvider.tsx`** (`providers/NFCProvider.tsx`):
   - ✅ Global state for NFC reader connection.
   - ✅ Context provider for `useNFC`.

2. **`OfflineProvider.tsx`** (`providers/OfflineProvider.tsx`):
   - ✅ Uses `localStorage` to queue transactions when offline.
   - ✅ Auto-syncs when online.

3. **`FraudDetection.ts`** (`utils/fraudDetection.ts`):
   - ✅ Velocity checks (rate limiting).
   - ✅ Location mismatch detection.

### 4.2. Template Designer

*Location: `src/modules/nfc/components/designer/`*

1. **`DesignerEditor.tsx`**:
   - ✅ Complex Canvas-based editor.
   - ✅ Drag-and-drop support.
   - ✅ Shadcn/UI integration.

2. **`CardPreview.tsx`**:
   - ✅ Read-only renderer for templates.
   - ✅ Supports dynamic data hydration.

3. **`CanvasRenderer.tsx`**:
   - ✅ Core drawing logic.

### 4.3. Admin Management UI

*Location: `src/app/(admin)/admin/nfc/`*

1. **Inventory** (`inventory/page.tsx`):
   - ✅ List view of all cards.
   - ✅ `AddPhysicalCardForm` for registering new stock.

2. **Issuance** (`issue/page.tsx`):
   - ✅ `IssueCardModal` to link cards to customers.

3. **Printing** (`print/page.tsx`):
   - ✅ `BulkPrintPage` for generating PDFs.

---

## 5. Detailed File Mapping (Migration Status)

| Legacy File (SmartMeal)             | New File (IVY Platform)                                    | Status       |
| :---------------------------------- | :--------------------------------------------------------- | :----------- |
| `EnhancedNFCTemplateDesigner.tsx`   | `src/modules/nfc/components/designer/DesignerEditor.tsx`   | ✅ Completed |
| `NFCTemplatePreviewRenderer.tsx`    | `src/modules/nfc/components/designer/CardPreview.tsx`      | ✅ Completed |
| `NFCCanvasRenderer.tsx`             | `src/modules/nfc/components/designer/CanvasRenderer.tsx`   | ✅ Completed |
| `NFCWriteManager.tsx`               | `src/modules/nfc/components/issue/IssueCardModal.tsx`      | ✅ Completed |
| `AdminNFCCardManager.tsx`           | `src/app/(admin)/admin/nfc/inventory/page.tsx`             | ✅ Completed |
| `NFCOfflineSystem.tsx`              | `src/modules/nfc/providers/OfflineProvider.tsx`            | ✅ Completed |
| `NFCSecuritySystem.tsx`             | `src/modules/nfc/utils/fraudDetection.ts`                  | ✅ Completed |
| `NFCDeviceManager.tsx`              | `src/modules/nfc/components/tools/NFCDeviceManager.tsx`    | ✅ Completed |
| `qrcode-canvas.ts`                  | `src/modules/nfc/utils/qrcode.ts`                          | ✅ Completed |
| `NTAG215DataEncoder.ts`             | `src/modules/nfc/utils/ntagEncoder.ts`                     | ✅ Completed |

---

## 6. Implementation Checklist

### Phase 1: Foundation (Backend)
- [x] Install dependencies: `qrcode`, `lucide-react`.
- [x] Define Payload Collections: `NFCCards`, `NFCTemplates`, `NFCLogs`.
- [x] Create Server Actions: `cardActions.ts`, `templateActions.ts`.

### Phase 2: Template Designer (Frontend)
- [x] Port `canvas-renderer.ts` (Pure logic).
- [x] Build `CardPreview` component (Read-only renderer).
- [x] Rebuild `DesignerEditor` using Shadcn/UI Layout.
- [x] Connect "Save" button to `templateActions`.

### Phase 3: Card Issuance & Management
- [x] Build `IssueCardModal` with Web NFC API.
- [x] Implement `InventoryList` with search/filter.
- [x] Implement "Bulk Print" page (generating PDF from Canvas).

### Phase 4: Integration (Completed)
- [x] **POS Integration:** Add "Pay with NFC" button in POS module (`src/modules/sales/components/POS/SpaPOS.tsx`).
- [x] **Check-in Integration:** Add "Tap to Check-in" on Dashboard.
- [x] **Customer Portal:** Allow customers to request physical cards (`RequestCardButton`).
- [x] **Staff Integration:** Support for Staff Access Cards (Polymorphic Relations).

### Phase 6: Testing & QA (Completed)
- [x] **Unit Tests:** `fraudDetection.test.ts` (Velocity & Location checks).
- [x] **Integration Tests:** `cardActions.test.ts` (Database CRUD operations).
- [x] **Jest Configuration:** Updated `jest.config.ts` to support path aliases (`@/`).

## 7. Reference Documentation Index

### 7.1. Design & Printing (`NFC-D`)
*   **Overview:** [docs/NFC_Design_Printing/OVERVIEW.md](docs/NFC_Design_Printing/OVERVIEW.md)
*   **Technical Spec:** [docs/NFC_Design_Printing/SPEC-TEMPLATE-DESIGNER.md](docs/NFC_Design_Printing/SPEC-TEMPLATE-DESIGNER.md)

### 7.2. Management & Operations (`NFC-M`)
*   **Overview:** [docs/NFC_Management/OVERVIEW.md](docs/NFC_Management/OVERVIEW.md)
*   **Issuance Spec:** [docs/NFC_Management/SPEC-CARD-ISSUANCE.md](docs/NFC_Management/SPEC-CARD-ISSUANCE.md)
*   **Security Spec:** [docs/NFC_Management/SPEC-SECURITY-AND-LOGS.md](docs/NFC_Management/SPEC-SECURITY-AND-LOGS.md)

## 8. Security Considerations
*   **UID Cloning:** NFC UIDs can be cloned. **Mitigation:** Use a signed JWT written to the card's memory (NDEF Record) that rotates periodically, or require a PIN for high-value transactions.
*   **Web NFC Permissions:** Only works on HTTPS and requires user gesture (button click) to start scanning.

## 9. Troubleshooting

### 9.1. WebUSB "Access Denied" on Windows
**Symptom:** Error `Failed to execute 'open' on 'USBDevice': Access denied` or `WINDOWS_DRIVER_ERROR`.

**Cause:** Windows Smart Card Service automatically claims the device driver (CCID), preventing the browser (WebUSB) from accessing it directly.

**Solution (Driver Replacement):**
1. Download **Zadig** (http://zadig.akeo.ie/).
2. Plug in the NFC Reader (e.g., ACS ACR122U).
3. Open Zadig and select **Options > List All Devices**.
4. Select **ACR122U** from the dropdown list.
5. Ensure the target driver (right side) is set to **WinUSB**.
6. Click **Replace Driver** (or Reinstall Driver).
7. Refresh the page and try connecting again.

### 9.2. "Protected Class" Error (Chrome/Edge)
**Symptom:** `SecurityError: Failed to execute 'claimInterface' on 'USBDevice': The requested interface implements a protected class.`

**Cause:** Even with WinUSB driver, modern browsers (Chrome 89+) block direct access to Smart Card interfaces (Class 0x0B) for security reasons.
*   **Technical Detail:** This is NOT related to Web Authentication API (WebAuthn). WebAuthn is for FIDO/U2F login. The "Protected Class" block is a hardcoded security rule in the Chromium engine to prevent websites from hijacking smart cards (like banking cards or national IDs) that are connected to the PC.
*   **Why we can't use WebAuthn:** We need to read the *UID* of a generic membership card (Mifare/NTAG). WebAuthn only talks to FIDO-compliant authenticators for login challenges, it does not provide raw NFC access.

**Solution (Local Bridge):**
1. Navigate to `tools/nfc-bridge` folder.
2. Run `npm install` to install dependencies.
3. Run `npm start` to launch the local WebSocket bridge.
4. In the web app, select **Local Bridge** mode in the NFC Device Manager.
5. Click **Connect**. The app will communicate with the reader via the local server, bypassing browser restrictions.

### 9.3. Cloud Hosting & Mixed Content
**Question:** Does the Local Bridge work if the website is hosted on the Cloud (e.g., Vercel, AWS)?

**Answer:** **YES.**
The architecture is **Client-Side**:
1. The **Cloud Server** serves the website code to the **Client's Browser**.
2. The **Client's Browser** connects to `localhost:3001` (The Client's Computer).
3. The **Local Bridge** runs on the **Client's Computer** and talks to the USB Reader.

**Important Note (Mixed Content):**
If your cloud site is `https://` (Secure), the browser might block the connection to `ws://localhost:3001` (Insecure).
*   **Fix:** Allow "Insecure Content" for the domain in Site Settings, or configure the Bridge to use WSS (requires certificate).
*   **Workaround:** Chrome often allows `ws://127.0.0.1` from HTTPS as a loopback exception. Ensure the bridge connects to `127.0.0.1` instead of `localhost` if issues arise.

### 9.4. Deployment Guide for Client Machines (Reception Desk)
Since the Bridge must run on the **physical computer** connected to the USB Reader, follow these steps for each reception desk:

**Option A: Developer Mode (If Node.js is installed)**
1. Copy the `tools/nfc-bridge` folder to the reception computer (e.g., `C:\IVY-Tools\nfc-bridge`).
2. Open PowerShell/CMD in that folder.
3. Run `npm install` (first time only).
4. Run `npm start`.
5. Keep the window open (or minimize it).

**Option B: Standalone Executable (Recommended for End Users)**
*To avoid installing Node.js on client machines, you can package the bridge as an `.exe` file.*
1. On your dev machine, go to `tools/nfc-bridge`.
2. Run `npm install -g pkg`.
3. Run `pkg server.js --targets node18-win-x64 --output ivy-nfc-bridge.exe`.
4. Copy only `ivy-nfc-bridge.exe` to the reception computer.
5. Double-click to run. Add to "Startup" folder to auto-run on boot.

### 9.5. Driver Conflict: WebUSB vs. Local Bridge
**CRITICAL:** The two methods require DIFFERENT drivers.

| Method | Required Driver | Why? |
| :--- | :--- | :--- |
| **WebUSB** | **WinUSB** (via Zadig) | Browser needs direct USB access, bypassing Windows Smart Card service. |
| **Local Bridge** | **Standard Driver** (ACS/Microsoft) | Node.js uses PC/SC API, which requires the standard Windows Smart Card service. |

**If you switched to WinUSB for WebUSB and now want to use Local Bridge:**
1. Open **Device Manager**.
2. Find the device (likely under "Universal Serial Bus devices" as ACR122U).
3. Right-click > **Update driver**.
4. Select **"Browse my computer for drivers"**.
5. Select **"Let me pick from a list of available drivers"**.
6. Select **"Microsoft Usbccid Smartcard Reader (WUDF)"** or **"ACS ACR122U PICC Interface"**.
7. Click Next. The device should move back to "Smart card readers" section.
8. Restart the Local Bridge (`ivy-nfc-bridge.exe`).

---

## 10. UI/UX Standards & New Features (Dec 2025 Update)

### 10.1. Standard Control Bar
All NFC management lists (`CardList`, `TemplateBrowser`) now implement a standardized **Control Bar** pattern:

*   **Search:** Real-time filtering by ID or Owner Name.
*   **Filters:** Dropdowns for Status (Active/Locked) and Type (Customer/Staff).
*   **Sorting:** Sort by Date Created, Last Used, etc.
*   **View Modes:** Toggle between **List View** (Table) and **Grid View** (Cards).

### 10.2. Staff Card Integration
The system now supports issuing cards to **Staff Members** in addition to Customers.
*   **Polymorphic Relation:** The `customer` field in `nfc-cards` is now a polymorphic relationship to `['customers', 'staff']`.
*   **Writer Logic:** The `NFCWriter` component allows selecting the "Owner Type" before writing.
*   **Data Format:** Staff cards store the Staff ID on the NFC chip, while Customer cards store the Customer ID.

### 10.3. Customer Request Workflow
*   **Request Button:** Customers can request a physical card via their portal.
*   **Admin Approval:** Requests appear in the Admin Dashboard for approval and printing.
*   **Status Tracking:** Customers can track the status of their card request (Pending -> Processing -> Ready).

---

## 11. Future Roadmap (Phase 5: Advanced Features & Hardening)

### 11.1. Security Hardening (High Priority)
*   **Dynamic NDEF Signatures:** Implement Signed JWTs written to the card's memory to prevent UID cloning. The server will verify the signature on every tap.
*   **PIN Verification:** Trigger a PIN prompt on the POS for high-value transactions (> 2,000,000 VND).

### 11.2. Staff Operations Module (Medium Priority)
*   **Timekeeping Dashboard:** A dedicated view in the Admin Dashboard to visualize Staff Check-in/Check-out logs.
*   **Access Control:** Define specific access levels for staff cards (e.g., "Manager" can authorize refunds, "Staff" can only check-in).

### 11.3. Analytics & Insights (Low Priority)
*   **Usage Heatmaps:** Visualize peak tap times and popular locations.
*   **Customer Journey:** Link NFC taps to the Beauty Journey module to track visit frequency vs. treatment schedule.

### 11.4. Mobile Admin Experience
*   **Mobile Reader Mode:** Optimize the `IssueCardModal` for mobile viewports, allowing managers to use NFC-enabled Android phones as card writers without external hardware.

---

## 12. Testing Strategy

### 12.1. Unit Testing (Jest)
We use **Jest** for unit and integration testing of the NFC module.
*   **Location:** `src/modules/nfc/__tests__/`
*   **Command:** `npm test -- src/modules/nfc`

**Key Test Suites:**
1.  **`fraudDetection.test.ts`**:
    *   Verifies velocity checks (rate limiting).
    *   Verifies location mismatch detection (impossible travel).
    *   Uses `jest.useFakeTimers()` to simulate time passage.
2.  **`cardActions.test.ts`**:
    *   Mocks `@/lib/payload` to test Server Actions without a running database.
    *   Verifies `linkCard` logic (Create vs Update).
    *   Verifies `getCardByUid` retrieval logic.

### 12.2. Manual Testing Checklist
*   [ ] **Physical Tap:** Tap a card on the reader -> Check if UID is read correctly.
*   [ ] **Write Mode:** Select a customer -> Click "Write Card" -> Tap card -> Verify success message.
*   [ ] **Fraud Check:** Tap the same card 5 times in 1 minute -> Verify "Blocked" or "Warning" status.
*   [ ] **Offline Mode:** Disconnect Internet -> Tap card -> Verify transaction is queued in `localStorage`.

## 13. Business Workflows (User Guide)

### 13.1. Card Issuance (New Customer)
1.  **Request**: Customer clicks "Request Card" in their portal OR Staff initiates in Admin Dashboard.
2.  **Approval**: Admin reviews request in "Card Requests". Status -> `Approved`.
3.  **Issuance**:
    *   Admin goes to "Issue Card".
    *   Selects Customer.
    *   Places blank card on reader.
    *   Clicks "Write Card".
4.  **Completion**: System automatically links card to customer. Admin marks request as `Completed`.

### 13.2. Lost Card Replacement
1.  **Report**: Customer clicks "Report Lost" on specific card in portal.
    *   *System Action*: Card status immediately updated to `Lost` (blocked).
    *   *System Action*: New Request created (Type: `Replacement`).
2.  **Approval**: Admin verifies details. Status -> `Approved`.
3.  **Issuance**:
    *   Admin prepares new physical card.
    *   Goes to "Issue Card".
    *   Selects Customer.
    *   Writes new card.
4.  **Completion**: Admin marks request as `Completed`.

### 13.3. Card Locking (Temporary)
1.  **Action**: Customer/Staff clicks "Lock Card".
2.  **Result**: Card status -> `Locked`. Transactions rejected.
3.  **Unlock**: Admin must unlock it in "Inventory".





