# IVY BEAUTY SPA - NAVIGATION & MENU CSS ANALYSIS

## 📚 MỤC LỤC

1. [Header Component](#header-component)
2. [Navigation Items](#navigation-items)
3. [Mega Menu Structure](#mega-menu-structure)
4. [Mobile Navigation](#mobile-navigation)
5. [State Rules](#state-rules)
6. [Typography Hierarchy](#typography-hierarchy)
7. [Animation & Transitions](#animation--transitions)
8. [Responsive Breakpoints](#responsive-breakpoints)

---

## 🎯 HEADER COMPONENT

### **`.header-sticky` - Sticky Header Container**

```css
.header-sticky {
    position: sticky;           /* Stays fixed while scrolling */
    top: 0;                     /* Stick to top of viewport */
    z-index: 50;                /* Above content, below modals (z-100) */
    background: rgba(255, 250, 251, 0.8);  /* 80% opacity white */
    backdrop-filter: blur(16px); /* Frosted glass effect */
    border-bottom: 1px solid transparent;
    transition: background-color 0.2s ease, 
                border-color 0.2s ease, 
                box-shadow 0.2s ease;
}
```

**🔑 Key Features:**
- **Sticky Positioning**: Header remains at top when scrolling
- **Frosted Glass**: `backdrop-filter: blur(16px)` creates premium look
- **Subtle Background**: 80% opacity maintains elegance
- **High Z-Index**: `z-index: 50` ensures it overlays content

**📊 Design Rationale:**
- Tiffany approach: Minimal header, doesn't overwhelm
- Frosted glass = Modern luxury aesthetic
- Transparent border = Cleaner look until scrolled

---

### **`.header-sticky.scrolled` - Scrolled State**

```css
.header-sticky.scrolled {
    background: rgba(255, 250, 251, 0.95);  /* More opaque */
    border-bottom: 1px solid rgba(43, 44, 40, 0.1);  /* Visible border */
    box-shadow: 0 4px 12px rgba(0,0,0,0.04);  /* Subtle shadow */
}
```

**🔑 State Changes:**
- **Increased Opacity**: 80% → 95% for better readability
- **Border Appears**: Separates header from content
- **Shadow Added**: Creates depth, lifts header visually

**⚡ Trigger:**
- JavaScript adds `.scrolled` class when `window.scrollY > 10px`

**📏 Design Principle:**
> **"Progressive Enhancement"** - Header gains definition as user scrolls

---

## 🧭 NAVIGATION ITEMS

### **`.nav-item` - Navigation Container**

```css
.nav-item {
    position: relative;  /* For absolute pseudo-elements */
}
```

**🔑 Purpose:**
- Container for nav-link and megamenu
- Enables absolute positioning of indicator line

---

### **`.nav-item::before` - Active Indicator Line**

```css
.nav-item::before {
    content: '';
    position: absolute;
    bottom: -12px;           /* Below the nav-link */
    left: 0;
    width: 100%;
    height: 2px;             /* Thin Tiffany Blue line */
    background-color: #0ABAB5;  /* Tiffany Blue */
    opacity: 0;              /* Hidden by default */
    transform: scaleX(0);    /* Collapsed */
    transition: opacity 0.25s ease, transform 0.25s ease;
    transform-origin: center;  /* Grows from center */
    z-index: 51;             /* Above header (z-50) */
}
```

**🎨 Visual Behavior:**

1. **Default State**: `opacity: 0`, `scaleX(0)` = Invisible
2. **Hover/Active**: Line animates from center outward
3. **Animation**: 0.25s smooth grow effect

**📊 Design Analysis:**

```
TR Spa: Uses underline indicator
Tiffany: Subtle hover states
IVY: Combines both - Tiffany Blue animated line
```

**⚠️ Important:**
- `z-index: 51` ensures line appears above header backdrop
- `transform-origin: center` creates elegant grow-from-center effect

---

### **`.nav-item:hover::before` & `.nav-item.active::before`**

```css
.nav-item:hover::before,
.nav-item.active::before {
    opacity: 1;         /* Fully visible */
    transform: scaleX(1);  /* Full width */
}
```

**🔑 States:**
- **Hover**: Temporary preview
- **Active**: Persistent indicator for current page

---

### **`.nav-item::after` - Hover Bridge**

```css
.nav-item::after {
    content: '';
    position: absolute;
    top: 100%;           /* Starts below nav-item */
    left: 0;
    right: 0;
    height: 20px;        /* 20px tall invisible bridge */
    background: transparent;
}
```

**🔑 Purpose:**
- **Mega Menu Stability**: Prevents menu closing when mouse moves between nav-link and megamenu
- **UX Enhancement**: 20px gap remains "hoverable"

**💡 Pro Tip:**
> Without this bridge, megamenu would close immediately when cursor leaves nav-link

---

## 🔗 NAV-LINK STYLING

### **`.nav-link` - Text Link**

```css
.nav-link {
    position: relative;
    font-family: var(--ivy-font-ui);         /* Montserrat */
    font-weight: var(--ivy-weight-medium);   /* 500 */
    font-size: var(--ivy-text-base);         /* 15px / 0.9375rem */
    color: var(--ivy-text-secondary);        /* rgba(43, 44, 40, 0.75) */
    padding: 1.5rem 1.25rem;                 /* Generous click area */
    margin: 0;
    transition: color var(--ivy-transition-fast);  /* 0.2s ease */
    display: block;
    letter-spacing: var(--ivy-tracking-wide);  /* 0.03em */
}
```

**📊 Typography Breakdown:**

| Property | Value | Reason |
|----------|-------|--------|
| `font-family` | Montserrat | UI font per design system |
| `font-weight` | 500 (Medium) | Balance: Not too light, not too bold |
| `font-size` | 15px | Readable but not overwhelming |
| `color` | 75% opacity ink | Subtle, not distracting |
| `letter-spacing` | 0.03em | Opens up text for elegance |
| `padding` | 1.5rem × 1.25rem | Large touch target (accessibility) |

**🎨 Design Philosophy:**
```
Montserrat = Navigation clarity
Medium weight = Professional confidence
75% opacity = Non-aggressive presence
Wide tracking = Luxury spacing
```

---

### **`.nav-link:hover` & `.nav-link.active`**

```css
.nav-link:hover, 
.nav-link.active {
    color: var(--ivy-text-primary);          /* rgba(43, 44, 40, 1) - Full opacity */
    font-weight: var(--ivy-weight-semibold); /* 600 */
}
```

**🔑 State Changes:**
1. **Color**: 75% opacity → 100% opacity (darker, more prominent)
2. **Weight**: 500 → 600 (bolder)

**⚡ Effect:**
- Text becomes darker and slightly bolder
- Creates visual hierarchy: Active/hovered = More important

**📏 Accessibility:**
- Color contrast increases for better readability
- Font weight change provides non-color visual cue

---

## 📋 MEGA MENU STRUCTURE

### **`.megamenu` - Dropdown Container**

```css
.megamenu {
    position: fixed;         /* Fixed to viewport, not parent */
    top: 100%;               /* Below header */
    left: 0;
    width: 100vw;            /* Full viewport width */
    height: 0;               /* Collapsed by default */
    background: var(--ivy-body-bg);  /* #FFFAFB */
    border-top: 1px solid var(--ivy-border-color);  /* Subtle separation */
    overflow: hidden;        /* Hides content when collapsed */
    transition: height var(--ivy-transition-smooth) 0.15s;  /* Delay 0.15s */
    pointer-events: none;    /* Can't interact when hidden */
    z-index: 30;             /* Below header (50), above content */
    margin-top: -1px;        /* Overlaps header border */
}
```

**🔑 Critical Properties:**

| Property | Purpose |
|----------|---------|
| `position: fixed` | Spans full width regardless of container |
| `height: 0` | Hidden by default (no display:none for animation) |
| `pointer-events: none` | Prevents accidental clicks when hidden |
| `z-index: 30` | Layering: Content < Megamenu < Header < Modal |
| `transition-delay: 0.15s` | Prevents accidental opening on quick hover |

**⚠️ Important:**
- Uses `height: 0` instead of `display: none` for smooth animation
- `overflow: hidden` ensures content doesn't show when collapsed

---

### **`.megamenu-inner` - Content Wrapper**

```css
.megamenu-inner {
    padding: 3rem 0;              /* Vertical spacing */
    opacity: 0;                   /* Invisible by default */
    transform: translateY(-20px); /* Positioned 20px above */
    transition: opacity 0.3s ease 0.1s, 
                transform 0.3s ease 0.1s;  /* Delayed fade-in */
}
```

**🎨 Animation Strategy:**

```
Default State:
- opacity: 0 (invisible)
- translateY(-20px) (positioned above)

Animated State:
- opacity: 1 (fade in)
- translateY(0) (slide down)
```

**⏱️ Timing:**
- **Container** (`.megamenu`): 0.4s with 0.15s delay
- **Content** (`.megamenu-inner`): 0.3s with 0.1s delay
- **Result**: Height expands first, then content fades in

**📏 Design Principle:**
> **"Staged Animation"** - Container expands, THEN content appears

---

### **Hover States - Opening the Megamenu**

```css
.nav-item:hover .megamenu,
.megamenu:hover {
    height: 66vh;              /* Expands to 66% viewport height */
    pointer-events: auto;      /* Enables interaction */
    transition-delay: 0s;      /* Removes delay when closing */
}

.nav-item:hover .megamenu .megamenu-inner,
.megamenu:hover .megamenu-inner {
    opacity: 1;                /* Fully visible */
    transform: translateY(0);  /* Returns to normal position */
}
```

**🔑 Behavior:**

1. **Hover on `.nav-item`** OR **Hover on `.megamenu`**:
   - Megamenu expands to 66vh
   - Content fades in and slides down
   - User can interact with links

2. **Why 66vh?**
   - Large enough for content
   - Doesn't cover entire viewport
   - Maintains elegant proportions

3. **Dual Trigger**:
   - `.nav-item:hover` = Hover on navigation link
   - `.megamenu:hover` = Hover on megamenu itself (prevents closing when cursor moves from link to menu)

**💡 Pro Tip:**
> `transition-delay: 0s` on hover prevents delay when closing - menu collapses immediately

---

## 📐 MEGAMENU GRID LAYOUT

### **`.megamenu-grid` - Column Container**

```css
.megamenu-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));  /* 4 equal columns */
    gap: 2.5rem;  /* 40px spacing between columns */
}
```

**🔑 Grid Structure:**

```
┌──────────┬──────────┬──────────┬──────────┐
│ Column 1 │ Column 2 │ Column 3 │ Column 4 │
│          │          │          │          │
│ Links    │ Links    │ Links    │ Featured │
│          │          │          │          │
└──────────┴──────────┴──────────┴──────────┘
```

**📊 Design Rationale:**
- **4 Columns**: Standard for mega menus (Tiffany uses 4-5)
- **Equal Width**: `1fr` ensures balance
- **Generous Gap**: 2.5rem (40px) creates breathing room

**🎨 Custom Layouts:**
```css
/* Services Megamenu - Custom 3+1 Layout */
.megamenu-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr)) 300px;
    /* 3 equal columns + 1 fixed 300px sidebar */
}
```

**Use Cases:**
- **Standard**: 4 equal columns for balanced content
- **Custom**: 3+1 layout for featured/CTA section

---

### **`.megamenu-column-title` - Category Headings**

```css
.megamenu-column-title {
    font-family: var(--ivy-font-ui);         /* Montserrat */
    font-size: var(--ivy-text-xs);           /* 11px / 0.6875rem */
    font-weight: var(--ivy-weight-bold);     /* 700 */
    text-transform: uppercase;               /* ALL CAPS */
    letter-spacing: var(--ivy-tracking-wider);  /* 0.1em - Very wide */
    color: var(--ivy-text-muted);            /* 50% opacity */
    margin-bottom: var(--ivy-space-lg);      /* 24px below */
}
```

**📊 Typography Analysis:**

| Property | Value | Purpose |
|----------|-------|---------|
| `font-family` | Montserrat | UI consistency |
| `font-size` | 11px | Small but readable |
| `font-weight` | 700 (Bold) | Stands out despite small size |
| `text-transform` | uppercase | Luxury label style |
| `letter-spacing` | 0.1em | Wide tracking = Premium feel |
| `color` | 50% opacity | Subtle, not dominant |

**🎨 Visual Hierarchy:**

```
CATEGORY TITLE (11px, UPPERCASE, 50% opacity)
  ↓
Link Item (15px, Sentence case, 100% opacity)
Link Item (15px, Sentence case, 100% opacity)
```

**📏 Design Principle:**
> **"Whisper the category, shout the item"** - Categories guide, items sell

---

### **`.megamenu-column-title:not(:first-child)`**

```css
.megamenu-column-title:not(:first-child) {
    margin-top: 2.5rem;  /* 40px above second+ titles */
}
```

**🔑 Purpose:**
- Adds spacing between category groups
- First title has no top margin (clean top edge)
- Second+ titles get 40px separation

**Visual Example:**

```
CATEGORY 1               ← No top margin
Link                     ↕ 24px
Link                     
                         ↕ 40px spacing
CATEGORY 2               ← margin-top: 2.5rem
Link
Link
```

---

## 🔗 MEGAMENU LINKS

### **`.megamenu-link` - Link Items**

```css
.megamenu-link {
    display: flex;
    align-items: center;
    gap: 0.85rem;                             /* 13.6px between icon & text */
    padding: 0.6rem 0;                        /* Vertical spacing */
    font-family: var(--ivy-font-body);        /* Futura */
    font-size: var(--ivy-text-base);          /* 15px */
    font-weight: var(--ivy-weight-regular);   /* 400 */
    color: var(--ivy-text-primary);           /* #2B2C28 */
    transition: color var(--ivy-transition-base),    /* 0.3s */
                transform var(--ivy-transition-slow);  /* 0.5s */
    transform-origin: left center;            /* Scale from left */
}
```

**🔑 Key Features:**

1. **Flexbox Layout**:
   - `display: flex` + `align-items: center` = Vertically centered icon + text
   - `gap: 0.85rem` = Consistent icon-text spacing

2. **Typography**:
   - **Futura** (body font) vs **Montserrat** (navigation) = Visual differentiation
   - **Regular weight** = Not competing with navigation
   - **15px size** = Same as nav-link for consistency

3. **Transform Origin**:
   - `transform-origin: left center` = Scales from left edge
   - Creates natural "zoom from start" effect

**📊 Design Comparison:**

| Element | Font | Weight | Purpose |
|---------|------|--------|---------|
| `.nav-link` | Montserrat | 500 | Main navigation |
| `.megamenu-column-title` | Montserrat | 700 | Category labels |
| `.megamenu-link` | Futura | 400 | Menu items |

**Hierarchy:**
```
Navigation > Category Titles > Menu Links
Montserrat 500 > Montserrat 700 > Futura 400
```

---

### **`.megamenu-link:hover` - Interactive State**

```css
.megamenu-link:hover {
    color: var(--ivy-primary);           /* Changes to Tiffany Blue */
    transform: scale(1.2) translateX(8px);  /* Grows 20% + shifts right 8px */
}
```

**🎨 Animation Breakdown:**

| Property | Before | After | Effect |
|----------|--------|-------|--------|
| `color` | #2B2C28 (Ink) | #0ABAB5 (Tiffany Blue) | Brand color highlight |
| `scale` | 1 | 1.2 | 20% larger |
| `translateX` | 0 | 8px | Shifts right |

**⚡ Visual Effect:**

```
Default:
[icon] Link Text

Hover:
[icon]    Link Text  ← Grows 20% and shifts right
(Tiffany Blue)
```

**💡 Design Rationale:**
- **Color Change**: Tiffany Blue = Brand recognition + interactive feedback
- **Scale**: 1.2x = Noticeable but not jarring
- **Translate**: 8px right = Suggests "moving forward" / clickability
- **0.5s transition**: Slow enough to be elegant, fast enough to be responsive

**📏 Tiffany Inspiration:**
> Tiffany uses subtle scale on product cards - IVY applies same principle to links

---

### **`.megamenu-link .material-icons` - Link Icons**

```css
.megamenu-link .material-icons {
    font-size: 1.35rem;      /* 21.6px - Slightly larger than text */
    color: currentColor;     /* Inherits color from parent */
    opacity: 0.5;            /* 50% opacity by default */
    transition: opacity 0.3s ease;
}

.megamenu-link:hover .material-icons {
    opacity: 0.8;            /* 80% opacity on hover */
}
```

**🔑 Features:**

1. **`currentColor`**:
   - Inherits color from `.megamenu-link`
   - Default: Ink (#2B2C28)
   - Hover: Tiffany Blue (#0ABAB5)

2. **Opacity Strategy**:
   ```
   Default:  50% → Subtle, doesn't compete with text
   Hover:    80% → More prominent, but still supports text
   ```

3. **Size**: 1.35rem (21.6px)
   - Text is 15px (1rem base * 0.9375)
   - Icon is ~44% larger for visual balance

**📊 Visual Hierarchy:**

```
Icon (50% opacity) → Text (100% opacity)
Supporting role → Primary element
```

**💡 Design Principle:**
> **"Icons guide, text informs"** - Icons provide visual anchors, text delivers information

---

## 📱 MOBILE NAVIGATION

### **`.mobile-nav` - Mobile Drawer**

```css
.mobile-nav {
    position: fixed;
    top: 0;
    left: -100%;              /* Hidden off-screen left */
    width: 85%;               /* Takes 85% of screen width */
    max-width: 360px;         /* Never exceeds 360px */
    height: 100%;             /* Full viewport height */
    background: #FFFAFB;      /* Solid white background */
    box-shadow: 5px 0 40px rgba(0,0,0,0.1);  /* Right-side shadow */
    z-index: 100;             /* Above overlay (99) */
    transition: left 0.35s cubic-bezier(0.25, 1, 0.5, 1);  /* Smooth slide */
    padding: 1.5rem;
}
```

**🔑 Design Decisions:**

| Property | Value | Reason |
|----------|-------|--------|
| `left: -100%` | Off-screen | Hidden by default |
| `width: 85%` | Most of screen | Doesn't cover 100% (keeps context visible) |
| `max-width: 360px` | Desktop limit | Prevents oversized drawer on tablets |
| `z-index: 100` | High layer | Above header (50), overlay (99), content |
| `box-shadow` | Right shadow only | Creates depth, indicates slide direction |

**📊 Mobile UX Pattern:**

```
┌────────────────────┐
│ [X] Mobile Menu    │ ← Header
├────────────────────┤
│ Trang Chủ         │
│ Về Chúng Tôi      │
│   └ Lịch sử       │
│   └ Đội ngũ       │
│ Dịch Vụ           │
│   └ Chăm sóc da   │
│   └ Massage       │
│ Liên Hệ           │
└────────────────────┘
  85% width (max 360px)
```

---

### **`.mobile-nav.is-open` - Open State**

```css
.mobile-nav.is-open {
    left: 0;  /* Slides into view */
}
```

**⚡ JavaScript Trigger:**
```javascript
// Add class to open
mobileNav.classList.add('is-open');

// Remove class to close
mobileNav.classList.remove('is-open');
```

**🎨 Animation:**
- **Duration**: 0.35s (350ms)
- **Easing**: `cubic-bezier(0.25, 1, 0.5, 1)` = Smooth deceleration
- **Direction**: Left → Right (slides in from left edge)

---

### **`.mobile-nav-overlay` - Backdrop**

```css
.mobile-nav-overlay {
    position: fixed;
    inset: 0;                     /* Covers entire viewport */
    background: rgba(43, 44, 40, 0.4);  /* 40% dark overlay */
    backdrop-filter: blur(5px);   /* Blurs background */
    z-index: 99;                  /* Below mobile-nav (100) */
    opacity: 0;                   /* Invisible by default */
    pointer-events: none;         /* Can't click when hidden */
    transition: opacity 0.3s ease;
}

.mobile-nav-overlay.is-open {
    opacity: 1;                   /* Visible */
    pointer-events: auto;         /* Clickable (to close menu) */
}
```

**🔑 Purpose:**

1. **Focus**: Dims main content, draws attention to mobile menu
2. **Context**: `backdrop-filter: blur(5px)` shows user they're still on same page
3. **Interaction**: Click overlay to close menu (common mobile pattern)
4. **Layering**:
   ```
   Content (z-index: auto)
   ↓
   Overlay (z-index: 99)
   ↓
   Mobile Nav (z-index: 100)
   ```

**📏 Design Principle:**
> **"Progressive Disclosure"** - Dim context, highlight action

---

## 🎨 STATE RULES SUMMARY

### **Navigation States**

| State | Trigger | Visual Changes | CSS Properties |
|-------|---------|----------------|----------------|
| **Default** | - | Gray text (75% opacity), no indicator | `color: rgba(43,44,40,0.75)` |
| **Hover** | Mouse over | Darker text, bold weight, indicator line | `color: rgba(43,44,40,1)`, `font-weight: 600` |
| **Active** | Current page | Same as hover, persistent | `.active` class |
| **Scrolled** | Scroll > 10px | Header more opaque, shadow added | `.scrolled` class |

---

### **Megamenu States**

| State | Properties | Timing |
|-------|-----------|--------|
| **Closed** | `height: 0`, `opacity: 0`, `translateY(-20px)` | - |
| **Opening** | `height: 66vh` (0.4s) → Content fades in (0.3s) | 0.15s delay |
| **Open** | `height: 66vh`, `opacity: 1`, `translateY(0)` | - |
| **Closing** | Reverse animation, no delay | Instant |

---

### **Link States**

| Element | Default | Hover | Transition |
|---------|---------|-------|------------|
| **Nav Link** | Montserrat 500, 75% opacity | 100% opacity, weight 600 | 0.2s color |
| **Megamenu Link** | Futura 400, Ink color | Tiffany Blue, scale 1.2, translate 8px | 0.5s transform |
| **Link Icon** | 50% opacity | 80% opacity | 0.3s opacity |

---

### **Mobile States**

| Element | Closed | Open | Transition |
|---------|--------|------|------------|
| **Mobile Nav** | `left: -100%` | `left: 0` | 0.35s cubic-bezier |
| **Overlay** | `opacity: 0`, no pointer events | `opacity: 1`, clickable | 0.3s opacity |

---

## 📏 TYPOGRAPHY HIERARCHY

### **Navigation Text Hierarchy**

```
Level 1: Page Heading (Not shown in nav)
  3rem / 48px - Playfair Bold

Level 2: Navigation Links
  0.9375rem / 15px - Montserrat Medium (500)
  Tracking: 0.03em
  
Level 3: Megamenu Category Titles
  0.6875rem / 11px - Montserrat Bold (700)
  Tracking: 0.1em
  Text-transform: UPPERCASE
  
Level 4: Megamenu Links
  0.9375rem / 15px - Futura Regular (400)
  Tracking: Normal
```

**📊 Visual Scale:**

```
Navigation Link    ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  (15px, Medium)
Category Title     ▓▓▓▓▓▓▓▓▓▓▓      (11px, Bold, UPPERCASE)
Megamenu Link      ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  (15px, Regular)
```

**🔑 Design Strategy:**

1. **Font Family Differentiation**:
   - Montserrat = Labels, navigation, UI elements
   - Futura = Content, links, descriptions

2. **Weight Contrast**:
   - Bold (700) for tiny labels (11px)
   - Medium (500) for navigation
   - Regular (400) for content

3. **Letter Spacing**:
   - Wide (0.1em) for UPPERCASE labels
   - Moderate (0.03em) for navigation
   - Normal for body text

**💡 Luxury Brand Pattern:**
> Small + Bold + Wide Tracking = Premium label aesthetic (see Tiffany product tags)

---

## ⚡ ANIMATION & TRANSITIONS

### **Transition Timing Functions**

```css
:root {
    --ivy-transition-fast: 0.2s ease;           /* Quick feedback */
    --ivy-transition-base: 0.3s ease;           /* Standard */
    --ivy-transition-slow: 0.5s ease;           /* Dramatic effects */
    --ivy-transition-smooth: 0.4s cubic-bezier(0.25, 1, 0.5, 1);  /* Custom easing */
}
```

**📊 When to Use Each:**

| Timing | Use Case | Example |
|--------|----------|---------|
| **Fast (0.2s)** | Color changes, opacity | Nav link hover |
| **Base (0.3s)** | Standard interactions | Icon opacity, overlay |
| **Slow (0.5s)** | Transform animations | Megamenu link scale |
| **Smooth (0.4s)** | Custom cubic-bezier | Header scroll, megamenu expand |

**🎨 Cubic Bezier Curve:**

```
cubic-bezier(0.25, 1, 0.5, 1)
             ↓    ↓   ↓   ↓
             P1x  P1y P2x P2y

Effect: Starts medium speed, ends with gentle deceleration
Feel: Luxurious, not linear
```

**Visual:**
```
Speed
  ↑    /----
  |   /
  |  /
  | /
  |/________→ Time
  Fast→Medium→Slow
```

**💡 Tiffany Principle:**
> Animations should feel "weighted" - like luxury items have substance

---

### **Animation Choreography**

**Megamenu Opening Sequence:**

```
Step 1: User hovers on nav-item
  ↓ 0.15s delay (prevents accidental trigger)
  
Step 2: .megamenu height: 0 → 66vh (0.4s smooth)
  ↓ Container expands
  
Step 3: .megamenu-inner opacity: 0 → 1 (0.3s + 0.1s delay)
        translateY(-20px) → 0
  ↓ Content fades in and slides down
  
Result: Staged animation - container first, content second
```

**Timing Diagram:**

```
0ms     150ms   550ms   850ms
|-------|-------|-------|
  Delay   Container   Content
          expands     fades in
```

**🔑 Why Staged?**
- Creates anticipation
- Feels more organic
- Prevents content "popping" in
- Luxury brands use delayed reveals

---

### **Performance Considerations**

**GPU-Accelerated Properties:**

✅ **Fast** (use these):
- `transform: translateX()`, `translateY()`, `scale()`
- `opacity`
- `backdrop-filter` (with caution)

❌ **Slow** (avoid animating):
- `height` (but used for megamenu due to overflow needs)
- `width`
- `top`, `left`, `right`, `bottom`
- `margin`, `padding`

**💡 IVY Navigation Approach:**
- Uses `height` for megamenu (necessary for overflow control)
- Uses `transform` for links (GPU-accelerated)
- Uses `opacity` for fade effects (GPU-accelerated)

**Trade-off:**
> `height` animation isn't ideal for performance, but enables `overflow: hidden` which is critical for visual polish

---

## 📱 RESPONSIVE BREAKPOINTS

### **Breakpoint Strategy**

```css
/* Mobile First Approach */

/* Default: Mobile (< 768px) */
.header { padding: 0.75rem 1rem; }
.logo { max-width: 100px; }
.nav-item { display: none; }  /* Hidden, use mobile nav */

/* Tablet: 768px+ */
@media (min-width: 768px) {
    .megamenu-grid { 
        grid-template-columns: repeat(2, 1fr); 
    }
}

/* Desktop: 1024px+ */
@media (min-width: 1024px) {
    .nav-item { display: block; }
    .megamenu-grid { 
        grid-template-columns: repeat(4, 1fr); 
    }
}
```

**📊 Layout Changes:**

| Screen | Navigation | Megamenu Columns | Logo Size |
|--------|-----------|------------------|-----------|
| < 768px | Mobile drawer | N/A | 100px |
| 768px - 1023px | Desktop nav | 2 columns | 120px |
| 1024px+ | Desktop nav | 4 columns | 140px |

---

### **Mobile-Specific Rules**

```css
@media (max-width: 767px) {
    .sticky-nav { 
        padding: 0.75rem 1rem;  /* Tighter padding */
    }
    
    .logo { 
        max-width: 100px;  /* Smaller logo */
    }
    
    .hero-slider-dots { 
        bottom: 4.5rem;  /* Lower position (avoids nav overlap) */
    }
    
    .nav-item {
        display: none;  /* Hide desktop nav */
    }
    
    .mobile-menu-button {
        display: block;  /* Show hamburger */
    }
}
```

**🔑 Mobile Optimizations:**

1. **Reduced Padding**: More screen space for content
2. **Smaller Logo**: Doesn't dominate mobile header
3. **Touch Targets**: Min 44px height per Apple HIG
4. **Simplified Navigation**: Accordion-style mobile menu

---

## 🎯 KEY DESIGN PRINCIPLES

### **1. Progressive Enhancement**

```
Base → Interaction → Feedback
```

Example:
- Base: Gray nav link
- Interaction: Hover → Darker, bolder
- Feedback: Tiffany Blue indicator line

---

### **2. Visual Hierarchy**

```
Navigation (Montserrat 500, 15px)
  ↓
Category Labels (Montserrat 700, 11px, UPPERCASE)
  ↓
Menu Items (Futura 400, 15px)
```

---

### **3. Micro-Interactions**

Every interaction has feedback:
- Link hover: Color + weight change
- Megamenu link: Color + scale + translate
- Icon hover: Opacity increase
- Header scroll: Background + border + shadow

---

### **4. Accessibility**

- ✅ WCAG AA contrast ratios
- ✅ Keyboard navigation support (`:focus` states)
- ✅ ARIA labels for screen readers
- ✅ Touch targets min 44px height
- ✅ Non-color indicators (weight change, scale)

---

### **5. Performance**

- ✅ CSS custom properties (--ivy-*)
- ✅ Transform over position properties
- ✅ Transition delays prevent accidental triggers
- ✅ `pointer-events: none` when hidden
- ✅ `will-change` on animated elements (implicit via transform)

---

## 📋 COMPONENT CHECKLIST

### **Navigation Implementation Checklist**

- [ ] **Header**
  - [ ] Sticky positioning working
  - [ ] Frosted glass effect visible
  - [ ] Scrolled state triggers at correct scroll position
  - [ ] Shadow appears on scroll

- [ ] **Navigation Items**
  - [ ] Indicator line animates on hover
  - [ ] Active state persists on current page
  - [ ] Bridge (::after) prevents megamenu closing
  - [ ] Typography matches design system

- [ ] **Mega Menu**
  - [ ] Opens on hover with delay
  - [ ] Closes immediately on mouse leave
  - [ ] Content fades in after container expands
  - [ ] Grid layout adapts to content type
  - [ ] Featured sections styled correctly

- [ ] **Links**
  - [ ] Hover state scales and translates
  - [ ] Icons inherit color and change opacity
  - [ ] Transitions feel smooth (not jarring)
  - [ ] Click areas large enough (accessibility)

- [ ] **Mobile Navigation**
  - [ ] Drawer slides from left
  - [ ] Overlay dims background
  - [ ] Click overlay to close works
  - [ ] Touch targets min 44px
  - [ ] Scrollable if content overflows

- [ ] **States & Animations**
  - [ ] All transitions use CSS variables
  - [ ] Timing feels consistent across components
  - [ ] No animation jank or stuttering
  - [ ] Reduced motion preference respected

---

## 🚀 USAGE EXAMPLES

### **Example 1: Adding New Navigation Item**

```html
<!-- HTML Structure -->
<div class="nav-item">
    <a href="#" class="nav-link">New Page</a>
    <div class="megamenu">
        <div class="megamenu-inner">
            <div class="megamenu-grid container mx-auto px-6">
                <!-- Columns here -->
            </div>
        </div>
    </div>
</div>
```

**Required Elements:**
1. `.nav-item` wrapper
2. `.nav-link` for text
3. `.megamenu` container
4. `.megamenu-inner` for animation
5. `.megamenu-grid` for columns

---

### **Example 2: Custom Megamenu Layout**

```css
/* 3 Content Columns + 1 Sidebar */
.services-megamenu .megamenu-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr)) 300px;
}

/* 2 Columns Only */
.about-megamenu .megamenu-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}
```

---

### **Example 3: Active State Management**

```javascript
// Add active class to current page nav item
document.querySelectorAll('.nav-item').forEach(item => {
    const link = item.querySelector('.nav-link');
    if (link.href === window.location.href) {
        item.classList.add('active');
    }
});
```

---

## 💡 OPTIMIZATION TIPS

### **Performance**

1. **Use CSS Containment**:
```css
.megamenu {
    contain: layout style paint;
}
```

2. **Limit Repaints**:
- Only animate `transform` and `opacity`
- Avoid animating `height` if possible (but acceptable for megamenu)

3. **Debounce Scroll Events**:
```javascript
let scrollTimer;
window.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
        // Update header state
    }, 10);
});
```

---

### **Accessibility**

1. **ARIA Attributes**:
```html
<div class="nav-item" aria-haspopup="true" aria-expanded="false">
    <a href="#" class="nav-link">Services</a>
    <div class="megamenu" role="menu" aria-label="Services submenu">
        <!-- Content -->
    </div>
</div>
```

2. **Keyboard Navigation**:
```javascript
// Close megamenu on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelector('.nav-item:hover')?.blur();
    }
});
```

---

## 📊 BROWSER SUPPORT

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| CSS Variables | ✅ 49+ | ✅ 31+ | ✅ 9.1+ | ✅ 15+ |
| CSS Grid | ✅ 57+ | ✅ 52+ | ✅ 10.1+ | ✅ 16+ |
| `backdrop-filter` | ✅ 76+ | ⚠️ 103+ | ✅ 9+ | ✅ 17+ |
| `:hover` on touch | ⚠️ Yes | ⚠️ Yes | ⚠️ Yes | ⚠️ Yes |

**⚠️ Notes:**
- `backdrop-filter` in Firefox requires `layout.css.backdrop-filter.enabled`
- Touch devices: `:hover` becomes "sticky" - test mobile nav carefully

---

## 🎨 FINAL NOTES

### **Design Philosophy Summary**

```
IVY SPA Navigation =
  Tiffany Minimalism +
  TR Spa Clarity +
  Modern Interactions
```

**Core Principles:**
1. **Elegance**: Every animation serves a purpose
2. **Clarity**: Users know where they are and where they can go
3. **Performance**: Smooth, no jank
4. **Accessibility**: Everyone can navigate
5. **Brand**: Tiffany Blue as signature element

**Color Usage:**
- **85% White**: Background dominance
- **10% Ink**: Text and borders
- **4% Tiffany Blue**: Strategic accents (indicator line, hover states)
- **1% Gold**: Not used in navigation (reserved for badges)

---

**Last Updated**: October 30, 2025  
**Component Version**: 2.0  
**Status**: Production Ready ✅
