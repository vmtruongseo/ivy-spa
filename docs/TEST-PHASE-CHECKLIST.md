# TEST PHASE CHECKLIST - TREATMENT PACKAGES

## 1. Admin Configuration
- [ ] **Create Package (Single):**
    - [ ] Go to Admin -> Services -> Create New.
    - [ ] Select Type: "Package".
    - [ ] Set Name: "Acne Treatment 10 Sessions".
    - [ ] Set Price: 5,000,000.
    - [ ] Configure Package:
        - [ ] Policy: Fixed.
        - [ ] Session Count: 10.
        - [ ] Validity: 365 days.
    - [ ] Save and Verify.
- [ ] **Create Package (Unlimited):**
    - [ ] Create New Service.
    - [ ] Set Name: "Unlimited Laser 1 Year".
    - [ ] Configure Package:
        - [ ] Policy: Unlimited.
        - [ ] Validity: 365 days.
    - [ ] Save and Verify.
- [ ] **Create Package (Combo):**
    - [ ] Create New Service.
    - [ ] Set Name: "Full Body Combo".
    - [ ] Configure Package:
        - [ ] Is Combo: Yes.
        - [ ] Add Item: "Facial" (Count: 5).
        - [ ] Add Item: "Massage" (Count: 5).
    - [ ] Save and Verify.

## 2. Sales & Ordering
- [ ] **Purchase Single Package:**
    - [ ] Go to POS / Orders.
    - [ ] Create Order for "Acne Treatment 10 Sessions".
    - [ ] Complete Payment.
    - [ ] Verify: `TreatmentCourse` created for Customer.
    - [ ] Verify: `TreatmentCourse` has 10 sessions total, 0 used.
- [ ] **Purchase Combo Package:**
    - [ ] Create Order for "Full Body Combo".
    - [ ] Complete Payment.
    - [ ] Verify: 2 `TreatmentCourses` created (one for Facial, one for Massage).
- [ ] **Purchase Unlimited Package:**
    - [ ] Create Order for "Unlimited Laser".
    - [ ] Complete Payment.
    - [ ] Verify: `TreatmentCourse` created with `policy: unlimited`.

## 3. Customer Wallet & Redemption
- [ ] **View Wallet:**
    - [ ] Go to Customer Profile (WebApp).
    - [ ] Verify "Treatment Plans" tab shows the purchased packages.
    - [ ] Verify "Unlimited" badge for unlimited packages.
- [ ] **Redeem Session (Fixed):**
    - [ ] Click "Redeem" on "Acne Treatment".
    - [ ] Confirm Redemption.
    - [ ] Verify: `completedSessions` increments by 1.
    - [ ] Verify: `TreatmentRecord` created in history.
- [ ] **Redeem Session (Unlimited):**
    - [ ] Click "Redeem" on "Unlimited Laser".
    - [ ] Confirm Redemption.
    - [ ] Verify: `completedSessions` increments.
    - [ ] Verify: Status remains "Active".
- [ ] **Redeem Last Session:**
    - [ ] Redeem until 10/10.
    - [ ] Verify: Status changes to "Completed".
    - [ ] Verify: "Redeem" button disabled or hidden.

## 4. Edge Cases
- [ ] **Expired Package:**
    - [ ] Manually set `endDate` to yesterday in DB.
    - [ ] Try to Redeem.
    - [ ] Verify: Error message "Package Expired".
- [ ] **Refund Order:**
    - [ ] Refund the original order.
    - [ ] Verify: `TreatmentCourse` status changes to "Cancelled" or "Refunded" (if implemented).
