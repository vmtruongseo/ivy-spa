# 📋 Search Module Implementation Checklist

**Status:** In Progress
**Based on:** `docs/DOCS_Module_Search.md`
**Target:** `src/modules/search`

---

## Phase 1: Foundation & Structure (Completed)

- [x] **Directory Structure Setup**
    - [x] Create `src/modules/search/api/search`
    - [x] Create `src/modules/search/components`
    - [x] Create `src/modules/search/core`
    - [x] Create `src/modules/search/providers`
    - [x] Create `src/modules/search/types`

- [x] **Core Definitions**
    - [x] Define Permissions in `src/modules/search/permissions.ts`
    - [x] Define Interfaces in `src/modules/search/types/index.ts` (`SearchResult`, `SearchProvider`)

- [x] **Core Logic Implementation**
    - [x] Implement `SearchRegistry` in `src/modules/search/core/SearchRegistry.ts`
    - [x] Implement `SearchEngine` in `src/modules/search/core/SearchEngine.ts` (with RBAC checks)

## Phase 2: Public Search Implementation (Completed)

- [x] **Search Providers (Public)**
    - [x] Implement `ServiceSearchProvider` (Services Collection)
    - [x] Implement `PostSearchProvider` (Blog Posts Collection)
    - [x] Register providers in `SearchRegistry`

- [x] **API Endpoint**
    - [x] Create `src/modules/search/api/search/route.ts`
    - [x] Implement `GET` handler with `query` and `context` params
    - [x] Add Input Validation (Zod)
    - [x] Add Rate Limiting (Basic)

- [x] **UI Integration**
    - [x] Refactor `GlobalSearch.tsx` to use the new API instead of static data
    - [x] Update `GlobalSearch.tsx` to handle loading states and empty results

## Phase 3: Admin Search & RBAC (Completed)

- [x] **Search Providers (Internal)**
    - [x] Implement `CustomerSearchProvider` (CRM)
    - [x] Implement `BookingSearchProvider` (Service Ops)
    - [x] Add `requiredPermission` to internal providers

- [x] **Security Hardening**
    - [x] Verify `payload.find` uses `user` context for all providers
    - [x] Test RBAC filtering (Implemented `checkPermission` helper in `SearchEngine`)
    - [x] Test Branch filtering (Enforced via `overrideAccess: false`)

## Phase 4: Advanced Features (Future)

- [ ] **Search Analytics**
    - [ ] Log search queries to `SearchLogs` collection
- [ ] **Enhanced UX**
    - [ ] Add "Recent Searches" sync with User Profile
    - [ ] Add Synonyms support

## Phase 5: Testing & QA (Completed)

- [x] **Test Environment Setup**
    - [x] Install `jest` and `@testing-library/react` (or `vitest`)
    - [x] Configure Test Runner for TypeScript & Next.js

- [x] **Unit Tests (Automated)**
    - [x] **Core Logic (`src/modules/search/core`)**
        - [x] `SearchRegistry`: Test registration and retrieval of providers.
        - [x] `SearchEngine`: Test `execute()` with Public vs Admin context.
        - [x] `SearchEngine`: Test RBAC permission filtering (Mocked User).
    - [x] **Providers (`src/modules/search/providers`)**
        - [x] `ServiceSearchProvider`: Test query construction and result mapping.
        - [x] `CustomerSearchProvider`: Test strict admin context enforcement.
        - [x] `BookingSearchProvider`: Test status and ID search logic.
    - [ ] **API (`src/modules/search/api`)**
        - [ ] Test Input Validation (Zod) - Invalid context/query.
        - [ ] Test Auth Guard - Admin search without user.

- [ ] **Integration Tests (Manual/E2E)**
    - [ ] Verify "Public Search" returns Services/Blogs for anonymous users.
    - [ ] Verify "Admin Search" returns Customers/Bookings for logged-in Staff.
    - [ ] Verify "Branch Isolation" (Staff A cannot find Customer B from another branch).
