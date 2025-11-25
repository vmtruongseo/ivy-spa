# Beauty Journey Module

## Overview

The Beauty Journey module showcases customer transformation stories (Before/After) for marketing purposes. It is strictly regulated by consent forms.

## Data Structure

- **Collection:** `beauty-journeys`
- **Path:** `src/modules/crm/collections/BeautyJourneys.ts`

## Key Fields

- `isPublic` (Boolean): **CRITICAL**. Only journeys with this checked are shown on the website.
- `consentForm` (Relationship): Link to the signed media consent form (proof of permission).
- `customer` (Relationship): Link to the CRM customer profile.
- `beforeImage` / `afterImage`: Visual evidence.
- `keyResults`: Bullet points of improvements.

## Public API

- **Endpoint:** `/api/beauty-journeys`
- **Filter:** `where[isPublic][equals]=true`
- **Access Control:** Public users can only read items where `isPublic` is true. Staff can read all.

## Workflow

1. Staff creates a Beauty Journey record after a treatment series.
2. Staff checks if the customer signed the "Media Consent Form".
3. If signed, Staff checks `isPublic` and links the `consentForm`.
4. The website automatically fetches and displays the journey on `/beauty-journeys`.
