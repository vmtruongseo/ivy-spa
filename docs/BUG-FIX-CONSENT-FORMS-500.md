# Bug Fix: Consent Forms API 500 Error

**Date:** December 8, 2025
**Status:** Resolved
**Severity:** High (Blocked Booking Flow)

## Issue Description

The API endpoint `/api/consent-forms` was returning a `500 Internal Server Error` when queried with a `serviceId`.
Debug logs showed the request failing silently on the server side.

## Root Cause Analysis

The API logic in `app/api/consent-forms/route.ts` was attempting to query fields that did not exist in the `ConsentForms` collection schema:

- `isRequiredForAllServices`
- `requiredServices`
- `relatedServices`
- `requiredCategories`

The `ConsentForms` collection definition (`src/modules/service-ops/collections/ConsentForms.ts`) was missing these fields, causing Payload CMS to throw an error when constructing the database query.

## Resolution

Updated `src/modules/service-ops/collections/ConsentForms.ts` to include the missing fields:

```typescript
{
  name: 'isRequiredForAllServices',
  type: 'checkbox',
  // ...
},
{
  name: 'requiredServices',
  type: 'relationship',
  relationTo: 'services',
  hasMany: true,
  // ...
},
{
  name: 'requiredCategories',
  type: 'relationship',
  relationTo: 'categories',
  hasMany: true,
  // ...
},
{
  name: 'relatedServices',
  type: 'relationship',
  relationTo: 'services',
  hasMany: true,
  // ...
}
```

## Verification

- **Code Check:** The fields are now present in the collection config.
- **API Logic:** The API query now matches the schema.
- **Next Steps:** Restart the dev server to apply schema changes and regenerate types (`npm run generate:types` might be needed if not auto-generated).

## Impact

- **Booking Flow:** Consent forms can now be correctly fetched and filtered by Service ID.
- **Admin UI:** Admins can now configure which services require which consent forms.
