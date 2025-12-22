# Quick Settings & Utility Menu - Analysis & Proposal

**Module:** Core / UI UX  
**Status:** Implemented (Phase 1)  
**Date:** December 13, 2025  

## 1. Overview
To improve operational efficiency and UI/UX performance, we propose adding a **Quick Settings & Utility Menu** directly in the application header. This allows staff and managers to toggle frequently used states and access critical utilities without navigating away from their current task (e.g., POS, Calendar).

**Implementation Note:**
- Component: `components/webapp/QuickSettingsMenu.tsx`
- Integrated into: `components/webapp/Header.tsx`
- Features: Staff Status (UI), Journey Tracker (LocalStorage), Kiosk Mode Link.

## 2. Core Features (User Requested)

### 2.1. Staff Availability Toggle (Quick Status)
*   **Problem:** Staff need to step away for lunch, breaks, or emergency leave but don't want to go deep into settings to update their schedule.
*   **Solution:** A simple toggle or dropdown in the header.
*   **Options:**
    *   🟢 **Available**: Normal booking reception.
    *   🔴 **Busy / Do Not Disturb**: Temporarily blocks new "Walk-in" assignments or immediate bookings.
    *   ⏸️ **Away (1 Hour)**: Auto-resets to Available after 1 hour.
    *   ⛔ **Off for Today**: Marks staff as unavailable for the rest of the shift.
*   **Technical:** Updates `users.staffStatus` in database + Real-time socket broadcast to reception.
*   **Reference:** See `docs/DOCS_LOGIC_STAFF_CAPACITY.md` for advanced multi-tasking and capacity logic.

### 2.2. Journey Tracker Visibility
*   **Problem:** The "Booking Journey Tracker" (Booking -> Check-in -> Service -> Payment) takes up vertical screen space, which might not be needed for all roles (e.g., pure cashier vs. receptionist).
*   **Solution:** Global toggle to Show/Hide the Journey Tracker bar across the application.
*   **Technical:** Persisted in `localStorage` or User Preferences (`user.preferences.showJourneyTracker`).

### 2.3. AI Agent / Chat Status
*   **Problem:** Staff may want to take over manual control of chat support during peak hours or let AI handle it during off-hours.
*   **Solution:** Toggle for "AI Auto-Reply".
*   **Options:**
    *   🤖 **AI Auto-Pilot**: AI handles initial responses.
    *   👤 **Manual Mode**: AI is paused, staff handles chats.
    *   🌑 **Offline**: Auto-message "We are closed".

## 3. Additional Proposed Utilities (Performance & UX)

### 3.1. Quick Actions (Floating Action Button / Menu)
*   **Purpose:** Reduce clicks for high-frequency tasks.
*   **Items:**
    *   ➕ **New Booking** (Keyboard Shortcut: `Alt+B`)
    *   ➕ **New Walk-in Sale** (Keyboard Shortcut: `Alt+S`)
    *   ➕ **New Customer** (Keyboard Shortcut: `Alt+C`)
    *   🔍 **Global Search** (Focus search bar)

### 3.2. Hardware & System Status
*   **Purpose:** Immediate visibility of POS hardware health.
*   **Indicators:**
    *   🖨️ **Printer Status**: Connected/Disconnected.
    *   📶 **Socket Connection**: Real-time sync status (Green/Red).
    *   💰 **Cash Drawer**: Open/Closed state.

### 3.3. View Density (Compact Mode)
*   **Purpose:** For power users who want to see more data on the screen (Calendar/Lists).
*   **Toggle:** **Comfortable** (Standard padding) vs. **Compact** (Reduced padding/font size).

### 3.4. Focus Mode (Zen Mode)
*   **Purpose:** Remove distractions when performing complex tasks (e.g., End of Day Report).
*   **Action:** Hides sidebar and non-essential header elements.

### 3.5. Privacy & Kiosk Mode (Client Hand-off)
*   **Context:** Receptionist hands iPad to customer for Check-in or Consent Signing.
*   **Problem:** Risk of customer navigating away or seeing sensitive business data.
*   **Solution:** **"Guest Lock"** (Kiosk Mode).
    *   **Action:** Locks the UI to the current specific screen (e.g., Consent Form, Feedback, Service Menu).
    *   **Security:** Hides all navigation, sidebars, and notifications.
    *   **Exit:** Requires a 4-digit PIN to unlock and return to Staff Mode.
*   **Reference:** See `docs/DOCS_MODULE_KIOSK_MODE.md` for full Kiosk module design.

### 3.6. Quick Scratchpad (Sticky Notes)
*   **Purpose:** Replace physical post-it notes for receptionists.
*   **Feature:** A small text area to jot down temporary info (e.g., "Call Mrs. Lan back at 3 PM").
*   **Storage:** LocalStorage (persists across reloads but private to device).

### 3.7. Notification Snooze (DND)
*   **Purpose:** Prevent audio/visual interruptions during VIP consultations.
*   **Action:** "Mute for 30m / 1h".

### 3.8. Branch Capacity Pulse (Performance)
*   **Purpose:** Instant view of "How busy are we?" for managers.
*   **Indicators:**
    *   **Staff Load:** 4/6 Active (66%).
    *   **Room Status:** 3/5 Rooms Occupied.
    *   **Traffic Light:** 🟢 Low / 🟡 Moderate / 🔴 Full Capacity.

### 3.9. Smart Flow / Ending Soon (Queue Optimization)
*   **Purpose:** Proactive management of room turnover and checkout flow.
*   **Logic:** Compares `Journey Tracker` duration vs. Real-time.
*   **Feature:** "Ending Soon" List.
    *   Shows sessions finishing in < 10 mins.
    *   **Action:** Alert reception to prepare invoice/tea for checkout.
    *   **Action:** Alert cleaning staff for upcoming room turnover.

## 4. UI/UX Implementation Strategy

### 4.1. Design Principles (Low-Tech Friendly)
*   **Big Touch Targets:** Minimum 44px height for all buttons (iPad friendly).
*   **Clear Language:** Use "Busy/Free" instead of "Capacity 80%". Use "Lock Screen" instead of "Kiosk Mode".
*   **Visual Feedback:** Immediate color change when a setting is toggled.
*   **One-Handed Use:** Place critical toggles within thumb reach on mobile.

### 4.2. Location
*   **Placement:** Top Right Header (near User Profile).

### 4.1. Location
*   **Placement:** Top Right Header (near User Profile).
*   **Icon:** `Settings` (Gear) or `Grid` (Waffle icon).

### 4.2. Component Structure
```tsx
// Concept
<Popover>
  <PopoverTrigger>
    <Button variant="ghost" size="icon"><Settings2 /></Button>
  </PopoverTrigger>
  <PopoverContent className="w-80">
    <div className="grid gap-4">
      <div className="space-y-2">
        <h4 className="font-medium leading-none">Quick Status</h4>
        <StaffStatusToggle /> {/* Available / Busy / Away */}
      </div>
      <Separator />
      <div className="space-y-2">
        <h4 className="font-medium leading-none">Interface</h4>
        <div className="flex items-center justify-between">
          <Label>Journey Tracker</Label>
          <Switch checked={showTracker} onCheckedChange={setShowTracker} />
        </div>
        <div className="flex items-center justify-between">
          <Label>Compact Mode</Label>
          <Switch checked={isCompact} onCheckedChange={setIsCompact} />
        </div>
      </div>
      <Separator />
      <div className="space-y-2">
        <h4 className="font-medium leading-none">AI Assistant</h4>
        <div className="flex items-center justify-between">
          <Label>Auto-Reply</Label>
          <Switch checked={aiEnabled} onCheckedChange={setAiEnabled} />
        </div>
      </div>
    </div>
  </PopoverContent>
</Popover>
```

## 5. Data Persistence Strategy
*   **Session-based settings** (e.g., Compact Mode, Journey Tracker): Store in `localStorage` for immediate UI performance (no DB call needed).
*   **Operational settings** (e.g., Staff Status, AI Status): Store in Database (`users` collection or `global-settings`) to sync across devices/users.

## 6. Next Steps
1.  **Design:** Create a mock-up of the Quick Menu Popover.
2.  **Backend:** Add `staffStatus` field to User schema.
3.  **Frontend:** Implement the `QuickSettingsMenu` component.
4.  **Integration:** Add component to `MainLayout` header.
