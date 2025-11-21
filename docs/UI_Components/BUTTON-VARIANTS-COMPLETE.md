# ✅ Button Variants - Complete System

## 📦 Button Classes Available

### 1️⃣ Standard Buttons (Tiffany Blue Theme)
**No fill animation - Classic solid colors**

```html
<!-- Primary (Tiffany Blue background) -->
<button class="ivy-btn ivy-btn-primary">Đặt lịch ngay</button>

<!-- Secondary (Outline Tiffany Blue) -->
<button class="ivy-btn ivy-btn-secondary">Tìm hiểu thêm</button>

<!-- Outline -->
<button class="ivy-btn ivy-btn-outline">Xem chi tiết</button>

<!-- Ghost -->
<button class="ivy-btn ivy-btn-ghost">Cancel</button>
```

**Use case:** Forms, navigation, general UI elements

---

### 2️⃣ Simple Light & Dark Buttons
**No fill animation - Clean white/black**

```html
<!-- Light Button (White background) -->
<button class="ivy-btn ivy-btn-light">Button Text</button>

<!-- Dark Button (Black background) -->
<button class="ivy-btn ivy-btn-dark">Button Text</button>
```

**Behavior:**
- `.ivy-btn-light` - White → Light gray on hover
- `.ivy-btn-dark` - Dark (#131515) → Lighter shade on hover

**Use case:** Minimal designs, secondary actions, clean interfaces

---

### 3️⃣ Fill Effect Buttons ✨
**WITH fill animation - Premium Tiffany Blue fill from bottom to top**

```html
<!-- Light Button with Fill -->
<button class="ivy-btn ivy-btn-light-fill">Button Text</button>

<!-- Dark Button with Fill -->
<button class="ivy-btn ivy-btn-dark-fill">Button Text</button>
```

**Behavior:**
- `.ivy-btn-light-fill` - White → Tiffany Blue fills bottom to top (0→100%)
- `.ivy-btn-dark-fill` - Dark → Tiffany Blue fills bottom to top (0→100%)

**Animation:**
- Duration: 0.5s
- Easing: cubic-bezier(0.25, 1, 0.5, 1)
- Direction: Bottom → Top
- Fill color: Tiffany Blue (#0ABAB5)

**Use case:** Premium CTAs, hero sections, landing pages, special actions

---

## 🎨 CSS Implementation

### Simple Buttons (No Fill)
```css
.ivy-btn-light {
    background-color: #FFFFFF;
    color: #2B2C28;
    border-color: rgba(43, 44, 40, 0.15);
}

.ivy-btn-light:hover {
    background-color: #f8f9fa;
}

.ivy-btn-dark {
    background-color: #131515;
    color: #FFFFFF;
    border-color: rgba(255, 255, 255, 0.2);
}

.ivy-btn-dark:hover {
    background-color: #1f2222;
}
```

### Fill Effect Buttons
```css
.ivy-btn-light-fill {
    background: linear-gradient(
        to top,
        #0ABAB5 0%,      /* Tiffany Blue bottom */
        #0ABAB5 50%,     /* Tiffany Blue middle */
        #FFFFFF 50%      /* White top */
    );
    background-size: 100% 200%;    /* Double height */
    background-position: 0 100%;   /* Start at bottom */
    transition: background-position 0.5s cubic-bezier(0.25, 1, 0.5, 1);
}

.ivy-btn-light-fill:hover {
    background-position: 0 0;      /* Move to top (fills upward) */
}

.ivy-btn-dark-fill {
    background: linear-gradient(
        to top,
        #0ABAB5 0%,      /* Tiffany Blue bottom */
        #0ABAB5 50%,     /* Tiffany Blue middle */
        #131515 50%      /* Dark top */
    );
    background-size: 100% 200%;
    background-position: 0 100%;
    transition: background-position 0.5s cubic-bezier(0.25, 1, 0.5, 1);
}

.ivy-btn-dark-fill:hover {
    background-position: 0 0;
}
```

---

## 📋 Usage Guidelines

### When to Use Each Type:

#### Standard Buttons (Tiffany Blue)
✅ Forms and input fields  
✅ Navigation menus  
✅ General UI actions  
✅ Default choice for most buttons  

#### Simple Light/Dark
✅ Minimal/clean designs  
✅ Secondary actions  
✅ Text-heavy layouts  
✅ When you want subtle interaction  

#### Fill Effect Buttons
✅ Hero sections  
✅ Primary CTAs on landing pages  
✅ Premium/luxury presentations  
✅ Special promotions  
✅ Booking/conversion actions  
❌ Don't overuse - use sparingly for impact  

---

## 🎯 Examples

### Hero Section (Premium Feel)
```html
<section class="hero bg-dark">
    <h1>Welcome to IVY Beauty & Spa</h1>
    <button class="ivy-btn ivy-btn-light-fill ivy-btn-lg">
        Đặt lịch ngay
    </button>
</section>
```

### Form Section (Clean & Simple)
```html
<form>
    <input type="text" placeholder="Name">
    <input type="email" placeholder="Email">
    <button class="ivy-btn ivy-btn-primary">Submit</button>
    <button class="ivy-btn ivy-btn-light">Cancel</button>
</form>
```

### Dark Background Section
```html
<section class="bg-dark">
    <h2>Special Offer</h2>
    <button class="ivy-btn ivy-btn-dark-fill">
        Claim Now
    </button>
</section>
```

---

## 📊 Button Hierarchy

**Priority Level:**

1. **Primary CTA** → `.ivy-btn-light-fill` or `.ivy-btn-dark-fill` (with animation)
2. **Secondary Action** → `.ivy-btn-primary` (Tiffany Blue solid)
3. **Tertiary Action** → `.ivy-btn-secondary` or `.ivy-btn-outline`
4. **Cancel/Back** → `.ivy-btn-ghost` or `.ivy-btn-light`

**Example Page Layout:**
```html
<div class="page">
    <!-- Main CTA (most important) -->
    <button class="ivy-btn ivy-btn-light-fill ivy-btn-lg">
        Book Appointment Now
    </button>
    
    <!-- Secondary CTA -->
    <button class="ivy-btn ivy-btn-primary">
        View Services
    </button>
    
    <!-- Tertiary action -->
    <button class="ivy-btn ivy-btn-outline">
        Learn More
    </button>
    
    <!-- Cancel/back -->
    <button class="ivy-btn ivy-btn-ghost">
        Back
    </button>
</div>
```

---

## 🎨 Visual Comparison

```
┌─────────────────────────────────────────────────────────┐
│ STANDARD BUTTONS (Tiffany Blue Theme)                  │
├─────────────────────────────────────────────────────────┤
│ [  Primary  ] [Secondary] [Outline] [Ghost]            │
│  Tiffany Blue  Transparent  Border    No Border        │
│  No Animation  No Animation No Anim   No Anim          │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ SIMPLE LIGHT & DARK (Clean)                            │
├─────────────────────────────────────────────────────────┤
│ [ Light Button ] [ Dark Button ]                       │
│   White BG         Black BG                            │
│   Subtle Hover     Subtle Hover                        │
│   No Animation     No Animation                        │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ FILL EFFECT BUTTONS ✨ (Premium)                       │
├─────────────────────────────────────────────────────────┤
│ [ Light Fill ] [ Dark Fill ]                           │
│   White BG       Black BG                              │
│   ↓↓↓↓↓↓↓↓↓↓     ↓↓↓↓↓↓↓↓↓                            │
│   Tiffany Fill   Tiffany Fill                          │
│   Bottom→Top     Bottom→Top                            │
│   0.5s Smooth    0.5s Smooth                           │
└─────────────────────────────────────────────────────────┘
```

---

## 📁 Files Updated

✅ `Website/assets/css/ivy-components.css`
- Added `.ivy-btn-light` and `.ivy-btn-dark` (simple, no fill)
- Added `.ivy-btn-light-fill` and `.ivy-btn-dark-fill` (with animation)

✅ `Website/version2/design-system.html`
- Updated Button Variants section
- Shows all 3 categories with examples

✅ `Website/version2/design-system-local.html`
- Same updates with relative paths for local testing

---

## ✅ Summary

**Total Button Variants:** 9 classes

1. `ivy-btn-primary` - Tiffany Blue solid
2. `ivy-btn-secondary` - Tiffany Blue outline transparent
3. `ivy-btn-outline` - Border only
4. `ivy-btn-ghost` - No border, transparent
5. `ivy-btn-light` - White, simple hover
6. `ivy-btn-dark` - Black, simple hover
7. `ivy-btn-light-fill` ⭐ - White → Tiffany Blue fill animation
8. `ivy-btn-dark-fill` ⭐ - Black → Tiffany Blue fill animation
9. Size modifiers: `ivy-btn-sm`, `ivy-btn-lg`, `ivy-btn-block`

**New Classes Added:**
- `.ivy-btn-light-fill` (with bottom-to-top Tiffany Blue fill)
- `.ivy-btn-dark-fill` (with bottom-to-top Tiffany Blue fill)

**Classes Kept:**
- `.ivy-btn-light` (simple white, NO fill)
- `.ivy-btn-dark` (simple black, NO fill)
- All standard Tiffany Blue buttons (primary, secondary, outline, ghost)

---

**Status:** ✅ Complete & Ready to Use  
**Test:** Open `design-system-local.html` and scroll to "Button Variants" section
