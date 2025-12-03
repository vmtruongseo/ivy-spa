# Fix Best Seller Category Data Source

## Issue

The `BestSellerServices` component was using a hardcoded `CATEGORIES` array from `@/data/services` to display category names. This caused inconsistencies when the actual data in the CMS/Database was different or updated.

## Solution

1. Modified `components/home/BestSellerServices.tsx` to accept a `categories` prop.
2. Removed the import of `CATEGORIES` from `@/data/services`.
3. Updated the component to use the passed `categories` prop to look up the category name.
4. Updated `app/(website)/page.tsx` to pass the `categories` fetched from Payload CMS to `BestSellerServices`.

## Files Changed

- `components/home/BestSellerServices.tsx`
- `app/(website)/page.tsx`

## Verification

- The Best Seller section on the homepage should now display category names based on the data fetched from the CMS.
- If a category is not found in the passed `categories` array, it falls back to 'Dịch Vụ'.
