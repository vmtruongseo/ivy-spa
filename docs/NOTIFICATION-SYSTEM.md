# Notification System Documentation

## Overview

The IVY Beauty & Spa notification system is designed to automate communication with customers throughout their booking journey. It uses **Payload CMS Hooks** and **Payload Jobs Queue** to trigger emails asynchronously based on booking status changes, ensuring high performance and reliability.

## Architecture

### 1. Automated Triggers (Hooks & Queues)

Emails are triggered when a booking status changes. The logic is decoupled:

1. **Hook:** `src/modules/service-ops/hooks/sendBookingEmails.ts` detects the status change.
2. **Queue:** The hook adds a job to the `payload-jobs` queue.
3. **Task:** `src/modules/service-ops/tasks/sendBookingEmailTask.ts` processes the job in the background.

| Trigger Event | Condition | Email Type | Content Source |
| :--- | :--- | :--- | :--- |
| **Booking Confirmed** | Status changes to `confirmed` | **Confirmation & Pre-Treatment** | `TreatmentInstructions` (Type: `pre-treatment`) |
| **Booking Completed** | Status changes to `completed` | **Aftercare Instructions** | `TreatmentInstructions` (Type: `after-care`) |

### 2. Manual Triggers (API)

Staff can manually send instructions via the Dashboard or POS. This API also uses the Jobs Queue.

- **Endpoint:** `POST /api/bookings/[id]/send-instructions`
- **Body:** `{ "type": "pre-treatment" | "after-care" }`
- **Behavior:** Queues a background job and returns immediate success.

### 3. Data Source

All instruction content is managed in the **Treatment Instructions** collection in the CMS.

- **Fields:** `title`, `type`, `service` (Relationship), `category` (Relationship), `description_text`.
- **Logic:** The system looks for instructions that match the booking's **Service** OR the service's **Category**.

## Configuration

### Jobs Queue

- **Config:** Enabled in `payload.config.ts`.
- **Collection:** `payload-jobs` (Visible in Admin Panel under "Admin" group).
- **Retention:** Completed jobs are kept (`deleteJobOnComplete: false`) for audit history.

### Email Provider

The system uses `@payloadcms/email-nodemailer`.

- **Development:** Defaults to Ethereal Email (logs to console).
- **Production:** Requires SMTP environment variables (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`).

## Usage Guide

### For Developers

- **Adding new triggers:** Edit `src/modules/service-ops/hooks/sendBookingEmails.ts` to queue a new task.
- **Task Logic:** Edit `src/modules/service-ops/tasks/sendBookingEmailTask.ts`.
- **Monitoring:** Use `npx tsx check-jobs.ts` or view the **Jobs** collection in the Admin Panel.

### For Staff

- **Dashboard:** Use the "Pre-T" and "Post-T" buttons in the Booking List actions.
- **POS:** Use the "Send Instructions" options in the Booking Details modal.
- **Monitoring:** Admin users can view the status of sent emails in the **Jobs** section of the CMS.
