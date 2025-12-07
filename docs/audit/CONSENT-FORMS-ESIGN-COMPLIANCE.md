# 🛡️ E-Signature Compliance & Security Audit (ESIGN / eIDAS)

**Date:** December 6, 2025
**Status:** ✅ Implemented (Audit Trail + Access Control + Integrity Hash)
**Module:** Consent Forms (`src/modules/service-ops/collections/SignedConsents.ts`)

---

## 1. 🛡️ Compliance Analysis

We performed a comprehensive audit of the current Consent Form system against **ESIGN Act (USA)** and **eIDAS (EU)** standards for electronic signatures.

### ✅ Compliant Features

The system **MEETS** the core requirements for a legally binding electronic signature:

1.  **Intent to Sign (Tính xác thực):**
    *   User must explicitly draw their signature.
    *   User must click a "Confirm & Sign" button to finalize the action.
2.  **Association (Tính liên kết):**
    *   The signature image is linked directly to the `SignedConsent` record.
    *   The record is linked to specific `Booking ID` and `Customer ID`.
3.  **Integrity (Tính toàn vẹn):**
    *   **Content Snapshot:** The system saves a copy of the form content (`contentSnapshot`) at the moment of signing. This ensures that future changes to the form template do not affect past signed documents.
    *   **Immutability:** The `SignedConsents` collection is configured with `update: () => false`, preventing any modification after creation.
    *   **Signature Hash:** A SHA-256 hash of the signature image is stored to verify file integrity.
4.  **Retention (Lưu trữ):**
    *   Records are stored permanently in the MongoDB database.

### ⚠️ Areas for Improvement (Addressed)

To achieve a higher level of compliance (Advanced Electronic Signature), we identified the need for a stronger **Audit Trail**.

*   **Missing:** IP Address of the signer.
*   **Missing:** User Agent (Device/Browser info) of the signer.
*   **Risk:** Without this data, it is harder to prove *who* (or which device) performed the signing action in a dispute.

---

## 2. 🛠️ Implementation: Audit Trail & Security (Completed)

We have upgraded the `SignedConsents` collection and the API to capture forensic metadata and secure the data.

### Changes Made

1.  **Schema Update (`SignedConsents.ts`):**
    *   Added `ipAddress` (Text, Read-only).
    *   Added `userAgent` (Text, Read-only).
    *   Added `signatureHash` (Text, Read-only) - SHA-256 of the image file.

2.  **API Update (`/api/signed-consents`):**
    *   Automatically captures `req.headers.get('x-forwarded-for')` or `req.ip`.
    *   Automatically captures `req.headers.get('user-agent')`.
    *   Calculates SHA-256 hash of the uploaded signature image.

3.  **Access Control (`Media.ts`):**
    *   Added `isPrivate` field to Media collection.
    *   Updated Access Control: If `isPrivate` is true, only Admin/Staff can view the file.
    *   Signature images are automatically marked as `isPrivate: true`.

**Result:**
*   **Digital Fingerprint:** Every signed form includes IP, User Agent, and Timestamp.
*   **Tamper Proofing:** The `signatureHash` ensures the image file hasn't been swapped.
*   **Privacy:** Signature images are protected from public access.

---

## 3. 🔒 Security Recommendation: Signature Image Protection

**Current Status:**
*   Signature images are stored in the `media` collection.
*   **Risk:** If the `media` collection has public read access (default for website images), signature images could theoretically be accessed if the URL is guessed or leaked.

**Recommendations:**

1.  **Access Control (Recommended):**
    *   Separate signature images into a dedicated collection (e.g., `secure-media`) OR
    *   Implement strict Access Control on the `media` collection to restrict access to signature files based on user role (Admin/Staff only) or ownership (Customer).

2.  **Encryption (Optional):**
    *   Encryption at rest is not strictly necessary for standard spa operations unless HIPAA compliance is explicitly required. Access Control is the primary defense.

---

## 4. ✅ Action Plan

- [x] **Audit Trail:** Add `ipAddress` and `userAgent` to `SignedConsents`. (Completed Dec 6, 2025)
- [x] **Access Control:** Review `media` collection permissions to ensure signature images are not publicly listed. (Completed Dec 6, 2025)
- [x] **Integrity:** Add SHA-256 Hash for signature images. (Completed Dec 6, 2025)
- [ ] **UI Update:** Display the "Digital Fingerprint" (IP/Date) on the PDF export or Admin View of the signed form for verification purposes.
