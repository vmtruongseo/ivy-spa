# Bug Fix - Best Seller Carousel Category

## Issue
The Best Seller Carousel on the home page (`BestSellerServices.tsx`) was displaying incorrect category names. It had hardcoded logic that only checked for 'facial' and defaulted everything else to 'Điều Trị'.

## Fix
- **File**: `components/home/BestSellerServices.tsx`
- **Change**: Imported `CATEGORIES` from `@/data/services` and replaced the hardcoded logic with a dynamic lookup:
  ```tsx
  {CATEGORIES.find(c => c.id === service.categoryId)?.name.vi || 'Dịch Vụ'}
  ```

## Verification
- Check the Best Seller Carousel on the home page.
- Verify that services show their correct category name (e.g., "Chăm Sóc Da Chuyên Sâu", "Triệt Lông Công Nghệ Cao", etc.) instead of just "Điều Trị".
