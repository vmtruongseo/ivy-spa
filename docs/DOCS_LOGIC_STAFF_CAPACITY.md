# Staff Capacity & Multi-tasking Logic - Analysis & Design

**Module:** Service Ops / Staff Management  
**Status:** Implemented (Phase 1)  
**Date:** December 13, 2025  

## 1. Overview
This document defines the logic and configuration requirements for managing **Staff Capacity** and **Multi-tasking**. The goal is to allow the booking system to intelligently assign appointments based on a staff member's ability to handle multiple customers simultaneously (e.g., during numbing or machine processing times).

**Implementation Note:**
- Core logic is implemented in `src/modules/service-ops/utils/capacity.ts`.
- Verification script available at `src/scripts/test-capacity.ts`.
- See `docs/TEST-PLAN-KIOSK-CAPACITY.md` for test results.

## 2. Problem Statement
Currently, the system likely assumes **1 Staff = 1 Customer** at a time.
However, in a medical spa context:
*   **Scenario A:** Staff applies numbing cream (15 mins) -> Staff is free to start another consultation -> Staff returns to remove numbing.
*   **Scenario B:** Senior staff can supervise 2 junior staff or handle 2 machine treatments simultaneously.
*   **Scenario C:** A specific service (e.g., "Full Body Massage") requires 100% dedication and cannot be multi-tasked.

## 3. Configuration Levels (Hierarchy)

The system must check capacity settings in this specific order (Specific overrides General):

### 3.1. Level 1: Global Default (System Wide)
*   **Location:** `GlobalSettings > BookingRules`
*   **Setting:** `DefaultStaffConcurrency` (Default: 1)
*   **Description:** Unless specified otherwise, a staff member can only serve 1 customer at a time.

### 3.2. Level 2: Staff Profile (User Specific)
*   **Location:** `User > StaffProfile`
*   **Setting:** `MaxConcurrentCustomers` (e.g., Senior = 2, Junior = 1)
*   **Description:** Defines the absolute maximum number of active tickets a staff member can hold, regardless of service type.

### 3.3. Level 3: Service Configuration (Service Specific)
*   **Location:** `Service > ServiceConfig`
*   **Setting:** `CapacityCost` (Float: 0.0 to 1.0)
    *   `1.0`: Requires full attention (e.g., Manual Massage, Injection).
    *   `0.5`: Requires partial attention (e.g., Monitoring a machine).
    *   `0.1`: Passive time (e.g., Numbing, LED Mask).
*   **Setting:** `AllowOverlap` (Boolean)
    *   `true`: This service allows the staff to take another booking during specific phases.

### 3.4. Level 4: Staff-Service Exception (Skill Based)
*   **Location:** `User > StaffProfile > ServiceSkills`
*   **Setting:** `CustomCapacityForService`
*   **Example:** "Staff A is an expert at 'Laser Hair Removal' and can handle 2 machines at once, but Staff B can only handle 1."

## 4. Logic & Algorithm

### 4.1. Capacity Calculation
When checking availability for a new booking slot:

```typescript
// Pseudo-code
function isStaffAvailable(staffId, timeSlot, newService) {
    const activeBookings = getActiveBookings(staffId, timeSlot);
    
    // 1. Check Hard Limit (Headcount)
    const staffProfile = getStaffProfile(staffId);
    if (activeBookings.length >= staffProfile.maxConcurrentCustomers) {
        return false; // Staff is physically fully booked
    }

    // 2. Check Load Capacity (Effort)
    let currentLoad = 0;
    activeBookings.forEach(booking => {
        currentLoad += booking.service.capacityCost; // e.g., 0.5 + 0.5 = 1.0
    });

    const newServiceCost = newService.capacityCost;
    
    // If adding this service exceeds 100% effort (or staff's max effort factor)
    if (currentLoad + newServiceCost > staffProfile.maxEffortFactor) { // Default maxEffortFactor = 1.0
        return false;
    }

    return true;
}
```

### 4.2. Time-Based Overlap (Advanced)
Instead of a flat "Service Cost", we can define **Service Phases**:
1.  **Prep/Start (Active):** 10 mins (Cost: 1.0)
2.  **Processing (Passive):** 20 mins (Cost: 0.0 - Staff Free)
3.  **Finish/Clean (Active):** 10 mins (Cost: 1.0)

*   **Logic:** The scheduler looks for "Passive" gaps in existing bookings to fit new "Active" blocks.

## 5. UI/UX Requirements

### 5.1. Admin Settings UI
*   **Service Detail Page:** Add "Multi-tasking Settings" section.
    *   Input: "Capacity Cost" (Slider 0-100%).
    *   Toggle: "Allow Overlap".
*   **Staff Profile Page:** Add "Capacity Settings".
    *   Input: "Max Concurrent Customers".

### 5.2. Booking Calendar UI
*   **Visual Indicator:** When a staff member has >1 booking in a slot, show them side-by-side or stacked within the staff's row.
*   **Conflict Warning:** If a manual override attempts to overbook capacity, show a warning: "⚠️ Staff A is at 150% capacity. Proceed?"

## 6. Database Schema Updates

### 6.1. Collection: `users` (Staff)
```json
{
  "staffConfig": {
    "maxConcurrent": 2,
    "efficiencyRating": 1.0,
    "serviceExceptions": [
      { "serviceId": "laser-xyz", "maxConcurrent": 2 }
    ]
  }
}
```

### 6.2. Collection: `services`
```json
{
  "capacityConfig": {
    "cost": 0.5, // 50% attention required
    "allowOverlap": true,
    "phases": [
      { "name": "Numbing", "duration": 15, "cost": 0.1 },
      { "name": "Treatment", "duration": 30, "cost": 1.0 }
    ]
  }
}
```
