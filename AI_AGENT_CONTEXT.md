# IVY BEAUTY SPA - AI AGENT CONTEXT

**Last Updated:** November 23, 2025

This file serves as the **Universal Context Entry Point** for any AI Agent (GitHub Copilot, Cursor, Gemini, Claude, etc.) working on this project.

---

## 1. 📚 CRITICAL DOCUMENTATION (REQUIRED READING)

**Before generating code, you MUST reference these "Source of Truth" documents:**

1.  **Implementation Guide (Booking & POS):** `docs/IMPLEMENTATION-GUIDE-BOOKING-ORDER.md`
    *   *Why:* Contains the exact Data Architecture, API Logic, and Step-by-Step implementation plan for the current active task.
2.  **Master Architecture:** `Project_Plan/analysis/MASTER-ARCHITECTURE-AND-REFACTORING-PLAN.md`
    *   *Why:* Defines the **Modular Monolith** structure and **Unified Stack** (Payload CMS + Next.js) strategy.
3.  **Migration Plan:** `docs/Root_Docs/Nextjs_Migration/NEXTJS-MIGRATION-PLAN.md`
    *   *Why:* Explains how to migrate from the legacy SmartMeal/Firebase system to the new Payload system.
4.  **Design Rules:** `.cursorrules`
    *   *Why:* Contains strict UI/UX guidelines (Tiffany Blue color usage, Typography weights).

---

## 2. 🏗️ ARCHITECTURE OVERVIEW

*   **Stack:** Next.js 15 (App Router) + Payload CMS 3.0 (MongoDB).
*   **Pattern:** Modular Monolith.
*   **Location:** `src/modules/` (NOT `collections/` root).
*   **Modules:**
    *   `core`: Auth, Media, Settings.
    *   `service-ops`: **Bookings**, Services, Staff.
    *   `sales`: **Orders**, Products, Inventory (POS).
    *   `crm`: Customers, Memberships.

---

## 3. 🚀 CURRENT FOCUS: BOOKING & POS

We are currently building the **Booking System** (Client-side) and **POS System** (Staff-side).

*   **Goal:** Replace SmartMeal (Firebase) with a native Payload CMS solution.
*   **Key Task:** Create `Bookings` and `Orders` collections in `src/modules/`.
*   **Constraint:** The `Orders` collection MUST support both **Services** (Time-based) and **Products** (Inventory-based) in the same cart.

---

## 4. ⚠️ COMMON PITFALLS TO AVOID

1.  **Do NOT use Firebase:** All data must live in Payload CMS (MongoDB).
2.  **Do NOT use `collections/` root:** All new collections go into `src/modules/...`.
3.  **Do NOT break UI Rules:** Follow `.cursorrules` strictly (e.g., no bold Futura font).
4.  **Do NOT forget UTF-8:** Always use UTF-8 encoding for file operations to preserve Vietnamese characters.
