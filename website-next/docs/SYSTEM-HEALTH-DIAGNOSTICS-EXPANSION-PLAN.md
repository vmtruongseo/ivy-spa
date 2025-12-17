# System Health Diagnostics - Expansion & Completion Plan

## 1. Executive Summary
The current System Diagnostics module provides a baseline check of configuration and connectivity. To evolve this into a production-grade observability tool, we need to expand into **Infrastructure Monitoring**, **External Integration Validation**, **Data Integrity**, and **Security Posture**.

## 2. Detailed Feature Analysis & Roadmap

### Phase 1: Infrastructure & Performance (High Priority)
*Goal: Ensure the underlying runtime environment is stable.*

-   **Resource Usage**:
    -   [ ] **Memory**: Check Heap usage vs Limit. Alert if > 80%.
    -   [ ] **Uptime**: Report system uptime.
    -   [ ] **Node Version**: Verify Node.js version matches `package.json` engine requirements.
-   **Performance Metrics**:
    -   [ ] **DB Latency**: Measure round-trip time for a simple query. Warning if > 200ms.
    -   [ ] **API Response**: Self-ping the `/api/globals/general-settings` endpoint to verify HTTP stack.

### Phase 2: External Integrations (Critical for Business)
*Goal: Verify that third-party services are reachable and authenticated.*

-   **Email Service (Resend/SMTP)**:
    -   [ ] Check `RESEND_API_KEY` presence.
    -   [ ] *Advanced*: Send a "dry-run" or verify credentials endpoint (if available).
-   **Storage (Media)**:
    -   [ ] **Upload Directory**: Verify write permissions to `media` folder (or S3 bucket connectivity).
    -   [ ] **File Accessibility**: Check if the most recent uploaded image returns a 200 OK.
-   **Payment Gateway (Stripe/Momo)**:
    -   [ ] Check API Keys presence.
    -   [ ] Validate Webhook Secret presence.

### Phase 3: Data Integrity & Logic (Medium Priority)
*Goal: Detect "silent" data issues that break the UI.*

-   **Orphaned Data**:
    -   [ ] **Bookings**: Check for Bookings linked to non-existent Customers.
    -   [ ] **Media**: Check for Media records where the file is missing from disk.
-   **Business Logic**:
    -   [ ] **Staff Rosters**: Warn if no active rosters exist for the current week.
    -   [ ] **Services**: Warn if active services have $0 price (unless intended).

### Phase 4: Security Posture (High Priority)
*Goal: Prevent common security misconfigurations.*

-   **Access Control**:
    -   [ ] **Admin Count**: Ensure at least 1 user with `admin` role exists.
    -   [ ] **Public Access**: Verify critical collections (Users, Orders) are NOT publicly readable.
-   **Configuration**:
    -   [ ] **Debug Mode**: Warn if `PAYLOAD_PUBLIC_DEBUG` is true in production.
    -   [ ] **Secret Strength**: Check `PAYLOAD_SECRET` length (> 32 chars).

### Phase 5: Automation & UI (Completion)
*Goal: Make diagnostics actionable.*

-   **UI Dashboard**: Create a dedicated Admin View (`/admin/diagnostics`) to visualize the report.
-   **Scheduled Checks**: Run diagnostics daily via Cron.
-   **Alerting**: Send an email/Slack notification if Status = `CRITICAL`.

## 3. Implementation Specifications

### Enhanced `DiagnosticCheckResult` Interface
```typescript
interface DiagnosticCheckResult {
  // ... existing fields
  latencyMs?: number; // For performance checks
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
  actionable?: boolean; // Can the user fix this via UI?
  fixUrl?: string; // Link to settings page
}
```

## 4. Immediate Next Steps
1.  Implement **DB Latency** check.
2.  Implement **Storage/Media** check.
3.  Implement **Admin User** check.
4.  Implement **Memory Usage** check.
