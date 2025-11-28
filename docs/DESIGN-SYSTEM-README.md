# IVY SPA Design System - Quick Start

## 🎨 Design Philosophy

**"Timeless Elegance over Trendy Flashiness"**

Inspired by Tiffany & Co. and TR Spa luxury principles.

---

## ⚡ Critical Rules (NEVER VIOLATE)

### 1. Contrast Requirements

```
✅ PASS:  white text on dark (#2B2C28)     - 15:1
✅ PASS:  dark text on Tiffany (#0ABAB5)   - 7:1
❌ FAIL:  white text on Tiffany (#0ABAB5)  - 2.1:1
❌ FAIL:  white text on Gold (#BF9850)     - 2.8:1

```

### 2. Futura Font Weight Limit

```
✅ font-weight: 300-500  (Light, Book, Regular)
❌ font-weight: 600-800  (Semibold, Bold) - ILLEGIBLE!
```

**For bold text, use Montserrat instead.**

### 3. Color Distribution❌ FAIL:  white text on Tiffany (#0ABAB5)  - 2.1:1 

❌ FAIL:  white text on Gold (#BF9850)     - 2.8:1❌ FAIL:  white text on Tiffany (#0ABAB5)  - 2.1:1
❌ FAIL:  white text on Gold (#BF9850)     - 2.8:1

- 85% White (`#FFFAFB`)
- 10% Text (`#2B2C28`)
- 4% Tiffany Blue (`#0ABAB5`)
- 1% Gold (`#BF9850`)

---

## 📚 Documentation Files

- **`.cursorrules`** - Complete design rules for AI agents
- **`.github/copilot-instructions.md`** - GitHub Copilot config
- **`Website/version2/design-analysis.html`** - Visual design guide
- **`Website/version2/HEADER-ENHANCEMENTS.md`** - Recent updates
- **`NAVIGATION-CSS-ANALYSIS.md`** - Navigation system

---

## 🚀 Component Classes

```html
<!-- Buttons -->
<button class="btn btn-primary">Primary CTA</button>
<button class="btn btn-secondary">Secondary</button>

<!-- Cards -->
<div class="ivy-card">...</div>

<!-- Badges -->
<span class="ivy-badge ivy-badge-primary">Label</span>
<span class="ivy-badge ivy-badge-gold">Premium</span>

<!-- Typography -->
<h1 class="font-playfair font-bold">Heading</h1>
<p class="font-futura font-normal">Body text</p>
<button class="font-montserrat font-semibold">Button</button>
```

---

## ✅ Pre-Commit Checklist

- [ ] No white text on Tiffany Blue backgrounds
- [ ] No Futura with font-weight > 500
- [ ] Contrast ratios ≥ 4.5:1 (WCAG AA)
- [ ] White space ≥ 40% of design
- [ ] Tiffany Blue < 15% of design

---

## 🔗 Brand Assets

**Logo:** `Website/assets/images/SVG/ivy-logo.svg`
**Colors:** `Website/assets/css/ivy-theme-variables.css`
**Components:** `Website/assets/css/ivy-components.css`

---

## 📞 When In Doubt

1. Check `design-analysis.html`
2. Compare with Tiffany & Co. website
3. Test contrast with WebAIM tool
4. Ask: "Would this look out of place in a Tiffany store?"

**Golden Rule:** Less is more. When unsure, remove elements and add white space.
