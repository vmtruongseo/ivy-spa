# Customer Profile 360 & Treatment Course Design

## 1. Overview

The **Customer Profile 360** is a centralized dashboard within the Admin Panel that provides a holistic view of a customer's journey, medical history, and engagement with IVY Beauty & Spa. It is designed to serve multiple roles (Reception, Therapists, Marketing) with role-based visibility.

## 2. New Data Structures

### 2.1 Treatment Course (Liệu trình)

A new collection `TreatmentCourses` has been added to manage long-term treatment plans.

- **Definition:** A series of repeated treatment cycles (treatment + rest) over a period of time.
- **Key Fields:**
  - `customer`: Link to Customer.
  - `service`: The package/service being performed.
  - `totalSessions`: Total number of planned sessions.
  - `completedSessions`: Progress tracking.
  - `schedule`: Array of planned dates and statuses.
  - `status`: Planned, Active, Completed, Cancelled.

### 2.2 Treatment Records Integration

`TreatmentRecords` now link to a `TreatmentCourse`, allowing therapists to see the context of a single session within the broader plan.

## 3. Profile 360 UI Components

The Profile 360 view is injected into the Customer Edit view and includes:

### 3.1 Summary Metrics

- **Total Visits:** Calculated from Bookings.
- **Active Courses:** Number of ongoing treatment plans.
- **Satisfaction Score:** Aggregated from Reviews/Feedback.
- **Next Appointment:** Upcoming booking date.

### 3.2 Activity Feed (Enrichment)

A chronological timeline of customer interactions:

- **Bookings:** Created, Completed, Cancelled.
- **Orders:** Product purchases (POS).
- **Reviews:** Feedback submitted.
- **Consents:** Forms signed.

### 3.3 Treatment Gallery

- Visual history of "Before & After" photos.
- Linked from `BeautyJourneys` and `TreatmentRecords`.

## 4. Role-Based Access Control (RBAC) Proposals

To ensure data privacy and relevance:

| Role | Visible Sections | Hidden Sections |
|------|------------------|-----------------|
| **Receptionist** | Summary, Bookings, Orders, Preferences | Medical History, Clinical Notes, Gallery (Sensitive) |
| **Therapist/Doctor** | Medical History, Treatment Courses, Gallery, Clinical Notes | Financial Totals (Optional) |
| **Marketing** | Demographics, Spending Habits, Reviews, Social Media | Medical History, Clinical Notes |
| **Customer (Portal)** | My Bookings, My Orders, Aftercare, Public Gallery | Internal Notes, Staff Comments |

## 5. Future Improvements

1. **Automated Satisfaction Calculation:** Implement a job to calculate average rating from `Reviews` collection and update `Customers.satisfactionScore`.
2. **Loyalty Integration:** Display points history and tier status in the Summary.
3. **AI Insights:** Suggest next treatments based on history and "Treatment Course" gaps.
4. **Digital Signature Integration:** Show signed consent forms directly in the timeline.

## 6. Implementation Status

- [x] `TreatmentCourses` Collection created.
- [x] `TreatmentRecords` updated.
- [x] `CustomerProfile360Field` component created and linked.
- [x] Frontend Gallery implementation (Integrated in Admin Dashboard).
- [x] Activity Feed API integration (Live data from Bookings, Orders, Reviews).

## 7. Access Links

### Staff Dashboard (Operational View)
- **Customer List:** `/dashboard/customers`
- **Customer Detail (360 View):** `/dashboard/customers/[id]` (Optimized UI)

### Admin Panel (Data Management)
- **Customer List (Admin):** `/admin/collections/customers`
- **Treatment Courses:** `/admin/collections/treatment-courses`
- **Beauty Journeys:** `/admin/collections/beauty-journeys`
- **Treatment Records:** `/admin/collections/treatment-records`

