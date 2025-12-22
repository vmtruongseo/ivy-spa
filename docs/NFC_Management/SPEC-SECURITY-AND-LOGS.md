# Technical Specification: NFC Security & Audit Logging

**Module:** `NFC-M` (Management)
**Status:** Draft
**Date:** 2025-12-15

## 1. Overview

Security is paramount for the NFC system as it handles customer identification and potentially prepaid wallet balances. This document outlines the security architecture, threat models, and the audit logging system used to detect and prevent fraud.

## 2. Threat Model & Mitigation

### 2.1. Card Cloning (UID Cloning)
*   **Threat:** An attacker copies the UID of a legitimate card to a blank card.
*   **Mitigation:**
    1.  **Signed Data:** We do not rely solely on the card's hardware UID. We write a cryptographically signed JWT (JSON Web Token) to the card's memory (NDEF record).
    2.  **Server Validation:** The server verifies the JWT signature using a private key. A cloned UID without the correct signed payload will be rejected.

### 2.2. Replay Attacks
*   **Threat:** An attacker intercepts the NFC signal and replays the data later.
*   **Mitigation:**
    1.  **Token Rotation (Advanced):** For high-security implementations, the token on the card is updated (re-written) after every successful transaction (Rolling Code). *Note: Planned for Phase 2.*
    2.  **Velocity Checks:** The system monitors the frequency of scans.

### 2.3. Unauthorized Issuance
*   **Threat:** A staff member issues cards to themselves or friends without payment.
*   **Mitigation:**
    1.  **RBAC:** Only users with `manager` or `admin` role can access the "Issue Card" function.
    2.  **Audit Log:** Every issuance event is logged with the `userId` of the staff member.

## 3. Fraud Detection Logic

### 3.1. Velocity Checks (Rate Limiting)
Implemented in the `verifyCard` Server Action.

-   **Rule:** A single card cannot be used more than **3 times in 1 minute**.
-   **Action:** If threshold exceeded -> Temporarily lock card -> Alert Admin.

### 3.2. Location Mismatch
-   **Rule:** If a card is scanned at "Location A" and then "Location B" within an impossible travel time.
-   **Action:** Flag transaction as `fraud_suspected`.

## 4. Logging System (`nfc-logs`)

All NFC interactions are recorded in the `nfc-logs` collection in PayloadCMS.

### 4.1. Schema Definition

```typescript
export const NFCLogs: CollectionConfig = {
  slug: 'nfc-logs',
  admin: {
    useAsTitle: 'timestamp',
    defaultColumns: ['timestamp', 'action', 'card', 'status'],
  },
  fields: [
    {
      name: 'timestamp',
      type: 'date',
      required: true,
      defaultValue: () => new Date(),
    },
    {
      name: 'action',
      type: 'select',
      options: [
        { label: 'Check-in', value: 'checkin' },
        { label: 'Payment', value: 'payment' },
        { label: 'Issue Card', value: 'issue' },
        { label: 'Update Balance', value: 'update_balance' },
        { label: 'Block Card', value: 'block' },
      ],
      required: true,
    },
    {
      name: 'card',
      type: 'relationship',
      relationTo: 'nfc-cards',
      required: true,
    },
    {
      name: 'customer', // Denormalized for quick access
      type: 'relationship',
      relationTo: 'customers',
    },
    {
      name: 'performedBy', // Staff member
      type: 'relationship',
      relationTo: 'users',
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
    },
    {
      name: 'deviceInfo',
      type: 'json', // User Agent, IP Address
    },
    {
      name: 'status',
      type: 'select',
      options: ['success', 'failed', 'fraud_suspected'],
      defaultValue: 'success',
    },
    {
      name: 'metadata',
      type: 'json', // Extra details (e.g., transaction amount, error message)
    }
  ]
}
```

## 5. Data Privacy (GDPR/PDPA)

-   **Data Minimization:** The card itself contains NO personal data (Name, Phone, DOB). Only a random ID and Token.
-   **Right to Erasure:** If a customer requests data deletion, the `nfc-cards` record is deleted, rendering the physical card useless (it becomes a blank slate).
-   **Access Control:** Logs are accessible only to Admins.

## 6. Implementation Plan

1.  **Define Collection:** Create `src/modules/nfc/collections/NFCLogs.ts`.
2.  **Create Service:** `src/modules/nfc/services/NFCLogService.ts` with `logEvent()` function.
3.  **Integrate:** Call `logEvent()` in all critical Server Actions (`linkCard`, `verifyCard`, `processPayment`).
