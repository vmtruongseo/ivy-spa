# Beauty Journey & EMR Integration Guide

## 1. Overview
Beauty Journeys are the public-facing success stories of our customers. They are powerful marketing tools but require strict handling of sensitive data derived from the Electronic Medical Records (EMR) module.

## 2. Data Flow & Security

### 2.1. Source of Truth (EMR)
*   **Treatment Records**: Clinical notes, parameters, and private observations.
*   **Treatment Courses**: Progress tracking of a package.
*   **Media Gallery (Private)**: Raw before/after photos taken for clinical monitoring.

### 2.2. Public Projection (CRM/Marketing)
*   **Beauty Journey**: A curated, sanitized subset of the EMR data.
*   **Media Gallery (Public)**: Selected photos that have been approved for public display.

### 2.3. Security Gates
1.  **Consent Form**: No Beauty Journey can be marked `isPublic = true` without a linked `SignedConsent` with `scope: 'marketing'`.
2.  **Sanitization**: Clinical notes (e.g., "Patient complained of pain") are NEVER exposed. Only the "Summary" and "Key Results" fields in the Beauty Journey collection are public.
3.  **Anonymization**: Unless explicitly consented, use a pseudonym or first name only.

## 3. Implementation Details

### 3.1. Collection: `beauty-journeys`
*   **`isPublic` (Checkbox)**: The master switch.
*   **`consentForm` (Relationship)**: Required if `isPublic` is true.
*   **`customer` (Relationship)**: Links to the internal Customer profile.

### 3.2. Seeding Logic (Development)
*   The seeding script (`seed-content.ts`) creates Beauty Journeys with `isPublic: false` by default.
*   This forces an admin to manually review and "Publish" the journey, ensuring a human in the loop verifies the consent status (even for seed data).

## 4. Production Workflow
1.  **Doctor/Staff** completes a treatment course in EMR.
2.  **Staff** requests Marketing Consent from the customer via the App or Tablet.
3.  **Marketing Team** creates a "Draft" Beauty Journey, selecting the best photos from the private gallery.
4.  **System** blocks publishing until the Consent Form is linked.
5.  **Manager** approves and sets `isPublic = true`.
