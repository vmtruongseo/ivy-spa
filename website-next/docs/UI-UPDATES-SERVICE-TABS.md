# UI Updates - Service Tabs

## Changes
- **File**: `components/services/ServicesTabs.tsx`
- **Style Update**: Converted from simple border-bottom tabs to a "Pill" style navigation bar.
- **Classes**: Added `services-tab` class for reference.
- **Visuals**:
  - **Container**: White background, rounded corners (`rounded-2xl`), shadow, sticky positioning.
  - **Active Tab**: Gradient background (`from-ivy-primary to-[#088C88]`), white text, shadow, slight scale up.
  - **Inactive Tab**: Transparent background, dark text (`text-ivy-ink/60`), hover effect (`bg-ivy-primary/5`).
- **Icons**: Added transition effects to icons.

## Verification
- Check the "Service Categories" section on the Services page.
- The tabs should look like a floating navigation bar.
- Clicking tabs should switch content with a smooth visual transition on the button.
