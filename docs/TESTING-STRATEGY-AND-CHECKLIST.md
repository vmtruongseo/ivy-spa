# Testing Strategy & Checklist - Phase 3

**Date:** November 26, 2025
**Focus:** Automated Unit Testing for Modular Monolith Architecture
**Framework:** Jest + React Testing Library + PayloadCMS Mocks

---

## 🧪 Testing Architecture

We use **Jest** as the test runner with **ts-jest** for TypeScript support.
Due to the complexity of PayloadCMS (which uses ESM-only packages) running in a Node.js environment (CommonJS), we have implemented a robust mocking strategy.

### Key Components

1.  **Test Runner:** `jest` (configured via `jest.config.cjs`)
2.  **Environment:** `jsdom` (for React components) / `node` (for logic)
3.  **Mocks:**
    -   `src/mocks/payload.ts`: Mocks the `payload` package (Local API).
    -   `src/mocks/payloadConfig.ts`: Mocks `@payloadcms/*` plugins and the project's `payload.config.ts`.
    -   **Reason:** Prevents loading the real Database connection and ESM-only plugins during unit tests, ensuring fast and isolated execution.

---

## ✅ Automated Unit Tests Checklist

### 🔍 Search Module (`src/modules/search`)

The Search Module is the first module to have 100% unit test coverage.

#### 1. Search Engine Core (`SearchEngine.test.ts`)
- [x] **Singleton Pattern:** Verify `SearchEngine.getInstance()` returns the same instance.
- [x] **Provider Registration:** Verify providers can be registered.
- [x] **Search Execution:** Verify `search()` calls all registered providers.
- [x] **Results Aggregation:** Verify results from multiple providers are combined.
- [x] **Sorting:** Verify results are sorted by `score` (relevance).
- [x] **Error Handling:** Verify that if one provider fails, others still return results.

#### 2. Search Registry (`SearchRegistry.test.ts`)
- [x] **Initialization:** Verify `initialize()` registers default providers (`Service`, `Customer`).
- [x] **RBAC - Public User:** Verify `CustomerSearchProvider` is **NOT** registered for public users (or users without permission).
- [x] **RBAC - Admin User:** Verify `CustomerSearchProvider` **IS** registered for Admin users.
- [x] **RBAC - Staff User:** Verify `CustomerSearchProvider` **IS** registered for Staff users.

#### 3. Customer Search Provider (`CustomerSearchProvider.test.ts`)
- [x] **Permission Check:** Verify `search()` returns empty array if user lacks `customers:read` permission.
- [x] **Query Execution:** Verify `payload.find()` is called with correct `where` clause (searching `name`, `email`, `phone`).
- [x] **Result Mapping:** Verify Payload documents are correctly mapped to `SearchResult` interface.
- [x] **Security:** Verify sensitive data (like passwords) is NOT exposed in search results.

---

## 🛠️ How to Run Tests

### Run All Tests
```bash
npm test
# OR
npx jest
```

### Run Specific Module Tests
```bash
npx jest src/modules/search/tests
```

### Run with No Cache (If you encounter import errors)
```bash
npx jest --no-cache
```

---

## 🐛 Troubleshooting Common Issues

### 1. `SyntaxError: Cannot use import statement outside a module`
**Cause:** Jest (CommonJS) trying to load an ESM-only package (like `@payloadcms/richtext-lexical`) without transformation.
**Fix:** Ensure `jest.config.cjs` has the correct `transformIgnorePatterns` and `moduleNameMapper` to mock these packages.
**Current Fix:** We mock these packages to `src/mocks/payloadConfig.ts`.

### 2. `TypeError: (0 , _pluginseo.seoPlugin) is not a function`
**Cause:** The mock for `payload.config.ts` or its plugins is missing an export.
**Fix:** Check `src/mocks/payloadConfig.ts` and ensure it exports dummy functions for all used plugins.

---

## 📅 Next Steps (Test Coverage Expansion)

- [ ] **Sales Module:** Add unit tests for `deductStock` hook.
- [ ] **Marketing Module:** Add unit tests for `validateCoupon` logic.
- [ ] **Booking Module:** Add unit tests for `TimeSlot` generation logic.
