# 🧪 Search Module Test Plan

**Module:** `src/modules/search`
**Framework:** Jest / React Testing Library
**Status:** Active (Unit Tests Implemented)

---

## 1. Core Logic Tests (`src/modules/search/core`)

### `SearchRegistry.test.ts` ✅ PASSED
*   **Test Case 1: Registration**
    *   Action: Register a mock provider.
    *   Expect: `getProviders()` returns array containing the mock provider.
*   **Test Case 2: Singleton Instance**
    *   Action: Import `searchRegistry` from two different files.
    *   Expect: Both imports reference the same instance.

### `SearchEngine.test.ts` ✅ PASSED
*   **Test Case 1: Public Context Filtering**
    *   Setup: Register `ServiceSearchProvider` (Public) and `CustomerSearchProvider` (Admin).
    *   Action: Call `execute('query', null, 'public')`.
    *   Expect: Only `ServiceSearchProvider.search` is called. `CustomerSearchProvider` is ignored.
*   **Test Case 2: Admin Context & RBAC (Success)**
    *   Setup: User has `crm:customers:read`.
    *   Action: Call `execute('query', user, 'admin')`.
    *   Expect: `CustomerSearchProvider.search` is called.
*   **Test Case 3: Admin Context & RBAC (Deny)**
    *   Setup: User has NO roles.
    *   Action: Call `execute('query', user, 'admin')`.
    *   Expect: `CustomerSearchProvider.search` is NOT called (Gatekeeper check).
*   **Test Case 4: Error Handling**
    *   Setup: Provider throws an error.
    *   Action: Call `execute()`.
    *   Expect: Engine catches error, logs it, and returns results from other successful providers.

---

## 2. Provider Tests (`src/modules/search/providers`)

### `ServiceSearchProvider.test.ts` ✅ PASSED
*   **Test Case 1: Query Construction**
    *   Action: Call `search('facial', user, 'public')`.
    *   Expect: `payload.find` called with `where: { or: [{ 'name.vi': { like: 'facial' } }, ...] }`.
*   **Test Case 2: Result Mapping**
    *   Action: Mock Payload return data.
    *   Expect: Returns `SearchResult[]` with correct `type: 'service'` and `url`.
    *   Expect: Handles missing localized data gracefully (fallback to English or default).

### `CustomerSearchProvider.test.ts` ✅ PASSED
*   **Test Case 1: Security - Context Guard**
    *   Action: Call `search('John', user, 'public')`.
    *   Expect: Returns empty array `[]` immediately (does not query DB).
*   **Test Case 2: Security - RLS Enforcement**
    *   Action: Call `search('John', user, 'admin')`.
    *   Expect: `payload.find` called with `overrideAccess: false` and `user` object passed.

### `BookingSearchProvider.test.ts` ✅ PASSED
*   **Test Case 1: Security - Context Guard**
    *   Action: Call `search('pending', user, 'public')`.
    *   Expect: Returns empty array `[]`.
*   **Test Case 2: Status Search**
    *   Action: Call `search('pending', user, 'admin')`.
    *   Expect: Queries `status: { equals: 'pending' }`.
*   **Test Case 3: ID Search**
    *   Action: Call `search('507f...', user, 'admin')`.
    *   Expect: Queries `id: { equals: '...' }`.

---

## 3. API Route Tests (`src/modules/search/api`)

### `route.test.ts` (Pending)
*   **Test Case 1: Validation Error**
    *   Action: GET `/api/search?q=` (empty).
    *   Expect: 400 Bad Request.
*   **Test Case 2: Unauthorized Admin Search**
    *   Action: GET `/api/search?q=test&context=admin` (no auth header).
    *   Expect: 401 Unauthorized.
*   **Test Case 3: Success**
    *   Action: GET `/api/search?q=test&context=public`.
    *   Expect: 200 OK with JSON `{ results: [...] }`.
