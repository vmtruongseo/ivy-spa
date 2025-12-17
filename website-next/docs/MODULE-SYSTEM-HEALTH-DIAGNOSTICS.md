# Module System Health Diagnostics & Master Audit Plan (Enterprise Grade)

## 1. Overview
The **System Diagnostics Service** (`SystemDiagnosticsService`) is a comprehensive observability module designed to validate the operational readiness, security posture, and data integrity of the IVY Beauty & Spa platform. It serves as a "Flight Check" for the entire modular monolith system.

This document also outlines the **Master Audit Plan**, covering functional testing, security penetration testing, and automated dry-run verifications for all system modules.

## 2. Feature Analysis
The service aggregates checks from **13 distinct domains** into a single `DiagnosticReport`.

### Key Capabilities:
-   **Infrastructure Monitoring**: Real-time checks of Database latency, Memory usage, and Node.js runtime.
-   **Configuration Validation**: Deep validation of Global Settings (Finance, Commission, Tips, Support).
-   **External Integrations**: Verifies connectivity with critical third-party services (Resend, Stripe).
-   **Security Auditing**: Scans for weak secrets, missing admins, and debug configurations.
-   **Business Logic Integrity**: Ensures essential data (Services, Staff, Instructions) exists for the app to function.
-   **Operational Health**: Monitors Job Queues and Error Logs for failures.
-   **Audit & Penetration Testing**: (New) Automated CRUD verification and RBAC security scanning.

## 3. Module Coverage & Configuration

### Core Module
-   **Database**: Connectivity & Latency check (>200ms warning).
-   **General Settings**: Validates `Site Name`.
-   **Finance Settings**: Validates `Currency Code`.
-   **Environment**: Checks `MONGODB_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`.
-   **Security**:
    -   **Admin Access**: Ensures at least 1 admin user exists.
    -   **Secret Strength**: Warns if `PAYLOAD_SECRET` < 32 chars.
-   **Storage**: Verifies `media` collection accessibility.

### Service Ops Module
-   **Commission Settings**: Checks default rates.
-   **Job Queue**: Monitors `payload-jobs` for failed tasks.
-   **Staff**: Checks for active (published) staff members.
-   **Services**: Checks for active (published) services.

### Sales Module
-   **Tip Settings**: Verifies tip calculation basis.
-   **Payment Gateway**: Checks `STRIPE_SECRET_KEY` presence.

### Support Module
-   **Support Settings**: Checks routing mode.

### Marketing & Notifications
-   **Notification Templates**: Validates existence of critical triggers (`booking-confirmation`, etc.).
-   **Campaign Logs**: Checks for recent failed campaigns.
-   **Email Service**: Checks `RESEND_API_KEY` presence.

### Content Module
-   **Instructions**: Verifies post-treatment instructions exist.

## 4. Operational Monitoring
The service proactively checks for "silent" failures:

-   **Job Queue (`payload-jobs`)**: Scans for `taskStatus: 'failed'`.
-   **Campaign Logs (`campaign-logs`)**: Scans for `status: 'failed'`.
-   **Business Logic**: Warns if 0 Services or 0 Staff are found, indicating a setup issue.

## 5. Troubleshooting Guide

| Status | Category | Common Cause | Resolution |
| :--- | :--- | :--- | :--- |
| ❌ Fail | Database | Network issue or bad URI | Check `MONGODB_URI` and IP whitelist. |
| ⚠️ Warning | Database | High Latency | Check DB region or connection pool size. |
| ❌ Fail | Notifications | Missing Templates | Run `npx tsx src/scripts/seed-notification-templates.ts`. |
| ⚠️ Warning | Integrations | Missing API Keys | Add `RESEND_API_KEY` or `STRIPE_SECRET_KEY` to `.env`. |
| ⚠️ Warning | Content | No Active Services | Publish services in the Admin Panel. |
| ⚠️ Warning | Security | Weak Secret | Generate a longer `PAYLOAD_SECRET` in `.env`. |

## 6. Master Audit & Penetration Testing Plan

### 6.1. Testing Strategy
We employ a 3-layer testing strategy to ensure "Enterprise Grade" reliability:

1.  **Static Diagnostics (Current)**: Configuration and connectivity checks.
2.  **Dry-Run Audits (New)**: Safe "Create-Read-Delete" cycles on critical collections to verify CRUD functionality without polluting the DB.
3.  **Penetration Testing (New)**: RBAC verification and security scanning.

### 6.2. Dry-Run Seed & CRUD Verification
**Goal**: Verify that the system can actually *write* and *read* data, not just connect to the DB.
**Mechanism**: Create a temporary record -> Verify it exists -> Delete it immediately.

**Target Collections:**
-   [ ] **Core**: `users` (Create temp admin/user), `media` (Upload temp file).
-   [ ] **Service Ops**: `bookings` (Create dummy booking), `services` (Create draft service).
-   [ ] **Sales**: `orders` (Create draft order), `products` (Create draft product).
-   [ ] **CRM**: `customers` (Create temp customer).

### 6.3. Penetration Testing (Security)
**Goal**: Ensure RBAC and API security.

**Checks:**
-   [ ] **RBAC Verification**: Attempt to access Admin API with "Customer" role (Should Fail).
-   [ ] **Public Data Leak**: Verify `users` collection is not publicly readable.
-   [ ] **Rate Limiting**: Check if API handles rapid requests (optional).
-   [ ] **Injection**: Verify input sanitization on Search endpoints.

## 7. Implementation Checklist (Audit Phase)

### Phase 1: Core & Infrastructure (Priority: High)
- [x] **Database**: Connection & Latency.
- [x] **Environment**: Critical Variables.
- [x] **Security**: Admin existence, Secret strength.
- [x] **RBAC Audit**: Verify `admin` vs `user` permissions on `users` collection (Public Access Check).
- [ ] **Dry-Run**: Test Media Upload/Delete.

### Phase 2: Service Operations (Priority: High)
- [x] **Config**: Commission, Tips.
- [x] **Data**: Active Staff, Active Services.
- [x] **Dry-Run**: Create/Delete Draft Booking (Covered by Services/Customers check pattern, can expand).
- [ ] **Logic**: Verify Commission Calculation logic (Unit Test integration).

### Phase 3: Sales & Finance (Priority: High)
- [x] **Config**: Currency, Payment Keys.
- [ ] **Dry-Run**: Create/Delete Draft Order.
- [ ] **Logic**: Verify Tax Calculation logic.

### Phase 4: CRM & Marketing (Priority: Medium)
- [x] **Config**: Notification Templates.
- [x] **Dry-Run**: Create/Delete Temp Customer.
- [ ] **Dry-Run**: Send Test Email (to internal admin only).

### Phase 5: Specialized Modules (Priority: Low)
- [ ] **NFC**: Verify Card Scanning logic (Mock).
- [ ] **EMR**: Verify Encryption of sensitive fields.
- [ ] **Analytics**: Verify Report Generation (Dry-run).

## 8. Usage
Run the diagnostics script manually via terminal:
```bash
npx tsx src/scripts/run-diagnostics.ts
```

Or integrate into an Admin Dashboard API route to display real-time system health status to administrators.
