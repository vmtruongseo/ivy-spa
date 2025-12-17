# Localization Analysis & Design

## Overview
This document outlines the strategy for implementing comprehensive localization support in the IVY Beauty & Spa platform, leveraging Payload CMS's native capabilities. The goal is to support multi-region operations (Canada, Vietnam) with correct handling of languages, currencies, timezones, and address formats.

## 1. Payload CMS Localization Configuration

### 1.1. Locale Configuration
We will enable Payload's localization feature to support multiple languages.

**Config (`payload.config.ts`):**
```typescript
export default buildConfig({
  localization: {
    locales: [
      {
        label: 'English',
        code: 'en',
      },
      {
        label: 'Vietnamese',
        code: 'vi',
      },
    ],
    defaultLocale: 'en', // Default to English (Canada)
    fallback: true, // Fallback to default locale if translation missing
  },
  // ...
})
```

### 1.2. Field-Level Localization
Content fields (e.g., Service Name, Description, Blog Content) will be localized.
```typescript
{
  name: 'title',
  type: 'text',
  localized: true, // Enable localization for this field
}
```

## 2. Geographic Data Structure

### 2.1. Countries Collection
Instead of hardcoding, we will maintain a `countries` collection to manage supported regions.

**Collection: `countries`**
*   `name` (Localized Text): e.g., "Canada", "Vietnam"
*   `code` (Text, Unique): ISO 3166-1 alpha-2 (e.g., "CA", "VN")
*   `phoneCode` (Text): e.g., "+1", "+84"
*   `currency` (Relationship -> `currencies`): Default currency for this country.
*   `regions` (Array): List of provinces/states.
    *   `name` (Text)
    *   `code` (Text)

### 2.2. Cities Collection
To support the "City" dropdown feature (like the one implemented in BookingCalendar), we can either use a static list in code (for performance) or a collection if we need to attach metadata (like specific tax rates or branches) to cities.

**Recommendation:** Use a **Hybrid Approach**.
*   **Major Cities:** Store in a `cities` collection for operational branches.
*   **User Input:** Allow free text or autocomplete from a large static dataset (like `CANADIAN_CITIES` constant) for customer addresses, but link to a `cities` doc if it matches a branch location.

**Collection: `cities`** (For operational areas)
*   `name` (Localized Text)
*   `country` (Relationship -> `countries`)
*   `timezone` (Text): IANA Timezone string (e.g., "America/Toronto")
*   `isActive` (Boolean)

## 3. Timezone Management

### 3.1. Strategy
*   **Storage:** Always store dates in UTC in the database.
*   **Display:** Convert to the user's local time or the branch's local time depending on context.
*   **Booking Logic:** Bookings must respect the **Location's Timezone**.
    *   A booking at 9:00 AM in Vancouver (PST) is 12:00 PM in Toronto (EST).
    *   The `locations` collection must have a `timezone` field.

### 3.2. Implementation
*   Use `date-fns-tz` for timezone conversions.
*   **Location Collection Update:**
    ```typescript
    {
      name: 'timezone',
      type: 'select',
      options: [
        { label: 'Eastern Time (Toronto)', value: 'America/Toronto' },
        { label: 'Pacific Time (Vancouver)', value: 'America/Vancouver' },
        { label: 'Vietnam Time', value: 'Asia/Ho_Chi_Minh' },
        // ...
      ]
    }
    ```

## 4. Language & Content

### 4.1. Frontend (Next.js)
*   Use `next-intl` or similar library for UI strings (buttons, labels).
*   Fetch localized content from Payload based on the user's selected language.
*   **Route Structure:** `/[locale]/...` (e.g., `/en/services`, `/vi/services`).

### 4.2. Admin Panel
*   Payload Admin automatically handles the locale switcher for content editing.

## 5. Implementation Roadmap

1.  **Phase 1: Foundation**
    *   Enable `localization` in `payload.config.ts`.
    *   Update `services`, `categories`, `posts` collections to have `localized: true` on text fields.
    *   Run migration script to populate default locale data.

2.  **Phase 2: Geographic Data**
    *   Create `countries` and `cities` collections.
    *   Populate initial data (Canada, Vietnam).
    *   Update `locations` to link to `cities` and add `timezone`.

3.  **Phase 3: Frontend Integration**
    *   Implement language switcher in Next.js.
    *   Update API calls to pass `?locale=xx`.
    *   Update `BookingCalendar` to respect `location.timezone`.

4.  **Phase 4: User Preferences**
    *   Add `preferredLanguage` and `timezone` to `users` and `customers` collections.
    *   Auto-detect user locale/timezone on first visit.

## 6. Schema Definitions (Draft)

### Country Collection
```typescript
export const Countries: CollectionConfig = {
  slug: 'countries',
  admin: { useAsTitle: 'name' },
  fields: [
    { name: 'name', type: 'text', localized: true, required: true },
    { name: 'code', type: 'text', required: true, unique: true },
    { name: 'phoneCode', type: 'text' },
    { 
      name: 'provinces', 
      type: 'array', 
      fields: [
        { name: 'name', type: 'text' },
        { name: 'code', type: 'text' }
      ] 
    }
  ]
}
```

### City Collection
```typescript
export const Cities: CollectionConfig = {
  slug: 'cities',
  admin: { useAsTitle: 'name' },
  fields: [
    { name: 'name', type: 'text', localized: true, required: true },
    { name: 'country', type: 'relationship', relationTo: 'countries', required: true },
    { name: 'timezone', type: 'text', required: true }, // e.g., 'America/Toronto'
  ]
}
```
