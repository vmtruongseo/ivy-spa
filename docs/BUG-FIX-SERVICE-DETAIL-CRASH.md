# Bug Fix: Service Detail Page Runtime Error

## Issue
The Service Detail page (`/services/[slug]`) was crashing with the error:
`Objects are not valid as a React child (found: object with keys {root})`

## Cause
The `RelatedServices` component was trying to render the `description` field of related services directly. However, the data fetched from Payload CMS for `description` is often a Lexical Rich Text object (containing a `root` key), not a simple string. React cannot render objects directly.

## Fix
Updated `app/(website)/services/[slug]/page.tsx` to properly process the `description` field when mapping `relatedServices`.
-   Used the existing `extractTextFromLexical` helper function to convert the Lexical object into a plain string before passing it to the component.

## Files Changed
-   `app/(website)/services/[slug]/page.tsx`

## Verification
-   Access any service detail page.
-   Scroll down to the "Related Services" section.
-   The page should render correctly without crashing.
