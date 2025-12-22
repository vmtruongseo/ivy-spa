# Technical Specification: NFC Card Issuance & Web NFC Integration

**Module:** `NFC-M` (Management)
**Status:** Draft
**Date:** 2025-12-15

## 1. Overview

This document defines the technical implementation for issuing (writing) and reading NFC cards using the **Web NFC API**. This feature allows receptionists to link a physical card to a customer account directly from the IVY Spa Dashboard (running on Chrome/Edge).

## 2. Web NFC API Implementation

### 2.1. Browser Support & Requirements
-   **Browser:** Chrome 89+, Edge 89+ (Android & Desktop).
-   **Context:** Secure Context (HTTPS) is mandatory.
-   **Hardware:**
    -   Android: Built-in NFC reader.
    -   Desktop (Windows/Mac): USB NFC Reader (ACR122U or similar) acting as a keyboard wedge OR generic PC/SC reader (Note: Web NFC on Desktop is currently behind a flag or requires specific hardware support; fallback to WebUSB or a native bridge service may be required if standard Web NFC is insufficient). *For Phase 1, we assume Android Tablets or supported Desktop setup.*

### 2.2. `useNFC` Hook

A custom React hook to manage the NFC session.

```typescript
interface UseNFC {
  isSupported: boolean;
  isScanning: boolean;
  startScan: () => Promise<void>;
  stopScan: () => void;
  write: (message: string) => Promise<void>;
  error: string | null;
}
```

**Logic:**
1.  Check `'NDEFReader' in window`.
2.  `const ndef = new NDEFReader();`
3.  `await ndef.scan();`
4.  Listen to `reading` event.

## 3. NDEF Record Format

To ensure security and compatibility, we define a strict format for data written to the card.

### 3.1. Record Structure
We use a custom MIME type record.

-   **Record Type:** `mime`
-   **MIME Type:** `application/vnd.ivyspa.card`
-   **Payload:** JSON Object (Stringified)

```json
{
  "v": 1,                  // Version
  "uid": "a1b2c3d4",       // Card UID (Read-only from chip, mirrored here)
  "token": "jwt_signed_string", // Signed token for verification
  "issuedAt": 1702600000,  // Timestamp
  "type": "member"         // 'member' | 'staff'
}
```

*Note: We do NOT store sensitive data (Balance, Name) on the card. Only the identifier/token.*

## 4. Issuance Workflow (`IssueCardModal`)

### 4.1. UI Flow
1.  **Open Modal:** Receptionist clicks "Issue Card" on Customer Profile.
2.  **Select Mode:** "New Card" or "Replacement".
3.  **Prompt:** "Please tap the card on the reader."
4.  **Action:**
    -   System detects card.
    -   Reads UID.
    -   Checks if UID is already in use (Server Action: `checkCardAvailability`).
    -   Generates new Token (Server Action: `generateCardToken`).
    -   Writes Token to Card (Web NFC).
    -   Saves Card Record to Database (Server Action: `linkCardToCustomer`).
5.  **Success:** Show success animation. Close modal.

### 4.2. Server Actions

#### `linkCardToCustomer(customerId, cardUid, cardToken)`
-   **Input:** Customer ID, Card UID, Token.
-   **Validation:** Check permissions (Admin/Manager).
-   **Database:**
    -   Create/Update `nfc-cards` document.
    -   Set `status: 'active'`.
    -   Log to `nfc-logs` (Action: `issue`).

## 5. Reading & Check-in Workflow

1.  **Global Listener:** The Dashboard has a global NFC listener active (when toggled on).
2.  **Event:** Card Tapped.
3.  **Read:** Extract `token` from NDEF record.
4.  **Verify:** Call Server Action `verifyCard(token)`.
    -   Server checks signature.
    -   Server looks up `nfc-cards` by token.
    -   Returns `Customer` object.
5.  **Action:**
    -   If on **Home Screen**: Redirect to `CustomerDetail` page.
    -   If on **POS**: Add customer to current order.
    -   If on **Check-in Kiosk**: Trigger check-in logic.

## 6. Error Handling

-   **"NFC Not Supported":** Show warning, suggest using manual entry.
-   **"Write Failed":** Card moved too fast. Retry prompt.
-   **"Card Locked":** If card is read-only, show error.
-   **"Duplicate Card":** If UID exists, ask to overwrite or cancel.
