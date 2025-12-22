# Bug Fix: Global Search 401 Unauthorized

## Issue

The Global Search feature was returning a `401 Unauthorized` error when accessed, even for logged-in users in the admin dashboard.

## Cause

The API route `app/api/globalsearch/route.ts` was using `req.headers` directly from `NextRequest` to authenticate the user via `payload.auth()`. In the Next.js App Router environment, this method of passing headers proved unreliable for session cookie resolution, leading to authentication failure.

## Fix

Updated `app/api/globalsearch/route.ts` to use the `headers()` helper from `next/headers`, which is the recommended way to access headers (including cookies) in Next.js Server Components and Route Handlers.

## Files Changed

- `app/api/globalsearch/route.ts`

## Verification

- Access the Admin Dashboard.
- Use the Global Search bar in the header.
- The search should execute successfully without a 401 error.
- Verified code consistency with other working API routes (e.g., `push/subscribe`).

