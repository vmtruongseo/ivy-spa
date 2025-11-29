# TEST PLAN: COMMISSION & TIPS MODULES

**Date:** 2025-11-29
**Scope:** Unit testing for Commission Calculation and Tip Extraction logic.

---

## 1. Test Environment
- **Framework:** Standalone TypeScript script using Payload Local API.
- **Database:** Connects to the development database (or a test database if configured).
- **Execution:** `npx tsx scripts/test-commission-tips.ts`

## 2. Test Scenarios

### 2.1. Commission Calculation (`calculateCommissionOnOrder`)

| ID | Scenario | Input Data | Expected Output |
| :--- | :--- | :--- | :--- |
| **COM-01** | **Default Service Rate** | Staff with no config. Global Default Service Rate = 5%. Order Item: Service 1,000,000 VND. | Commission Record: 50,000 VND. |
| **COM-02** | **Default Product Rate** | Staff with no config. Global Default Product Rate = 10%. Order Item: Product 500,000 VND. | Commission Record: 50,000 VND. |
| **COM-03** | **Staff Specific Rate** | Staff Config: Service Rate = 15%. Order Item: Service 1,000,000 VND. | Commission Record: 150,000 VND. |
| **COM-04** | **Grade Based Rate** | Staff Grade: "Master". Global Grade Rate (Master): Service = 20%. Order Item: Service 1,000,000 VND. | Commission Record: 200,000 VND. |
| **COM-05** | **Exclusion** | Staff Role: "Receptionist". Global Exclusion: "Receptionist". | No Commission Record created. |
| **COM-06** | **Void on Cancel** | Order Status changes to `cancelled`. | Existing Commission Records status = `voided`. |

### 2.2. Tip Extraction (`extractTipOnOrder`)

| ID | Scenario | Input Data | Expected Output |
| :--- | :--- | :--- | :--- |
| **TIP-01** | **Cash Tip** | Tip Amount: 100,000 VND. Method: `cash`. | Tip Record: 100,000 VND. Status: `kept_by_staff`. |
| **TIP-02** | **Digital Tip (No Fee)** | Tip Amount: 100,000 VND. Method: `digital`. Global Fee: 0%. | Tip Record: 100,000 VND. Status: `held_by_spa`. |
| **TIP-03** | **Digital Tip (With Fee)** | Tip Amount: 100,000 VND. Method: `digital`. Global Fee: 5%. | Tip Record: 95,000 VND. Status: `held_by_spa`. |

---

## 3. Execution Steps

1.  **Setup:** Ensure `CommissionSettings` and `TipSettings` are configured in the database.
2.  **Run:** Execute the test script.
3.  **Verify:** Check console output for PASS/FAIL status.
4.  **Cleanup:** (Optional) Delete test data created.

## 4. Test Results
*(To be filled after execution)*
