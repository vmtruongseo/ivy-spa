# Testing Guide

This project uses **Jest** for Unit Testing and **Playwright** for End-to-End (E2E) Testing.

## Prerequisites

Run the following command to install testing dependencies:

```bash
npm install --save-dev jest ts-jest @types/jest jest-environment-jsdom @testing-library/jest-dom @testing-library/dom @playwright/test
npx playwright install
```

## Running Tests

### Unit Tests (Jest)
Run unit tests for TypeScript files in `assets/js/src`:

```bash
npm run test:unit
```

### E2E Tests (Playwright)
Run end-to-end tests to verify user flows (Booking, Navigation, etc.):

```bash
npm run test:e2e
```

## Writing Tests

### Unit Tests
Place unit tests alongside source files or in a `__tests__` directory.
Naming convention: `filename.test.ts`

Example:
```typescript
import { sum } from './math';

test('adds 1 + 2 to equal 3', () => {
  expect(sum(1, 2)).toBe(3);
});
```

### E2E Tests
Place E2E tests in `tests/e2e/`.

Example:
```typescript
import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/IVY Beauty/);
});
```
