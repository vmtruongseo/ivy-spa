# IVY BEAUTY SPA - FONT USAGE DOCUMENTATION

**Last Updated:** October 30, 2025  
**Version:** 2.0  
**Status:** Active Production

---

## 📚 FONT HIERARCHY OVERVIEW

IVY Beauty SPA website sử dụng **3 font families** chính với phân cấp rõ ràng theo nguyên tắc **Minimalist Luxury Design**.

---

## 🎨 PRIMARY FONTS

### 1. **Futura (SFU Futura Vietnamese)**
**Type:** Geometric Sans-Serif  
**Source:** Local Web Font (Self-hosted)  
**Location:** `../assets/fonts/FUTURA-VH/`  
**CSS File:** `futura.css`

#### **Weights Available:**
- **300** - Light (SFUFuturaLight.TTF)
- **400** - Book (SFUFuturaBook.TTF)
- **500** - Regular (SFUFuturaRegular.TTF)
- **600** - Bold (SFUFuturaBold.TTF)
- **700** - Extra Bold (SFUFuturaExtraBold.TTF)
- **800** - Heavy (SFUFuturaHeavy.TTF)
- All weights có **Italic/Oblique** variants

#### **Primary Usage:**
- ✅ **Body text** (default font)
- ✅ **Navigation menu** (main & megamenu links)
- ✅ **Megamenu column titles**
- ✅ **All UI components** (buttons, forms, cards)
- ✅ **Content text** (paragraphs, lists)

#### **Font Declaration:**
```css
body { 
    font-family: 'Futura', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-weight: 400;
    line-height: 1.6;
}
```

#### **Characteristics:**
- Hiện đại, sắc nét, công nghệ cao
- Hỗ trợ đầy đủ Unicode tiếng Việt
- Geometric proportions - professional aesthetic
- Phù hợp với **Medical Spa** & **Beauty Tech** positioning

---

### 2. **Playfair**
**Type:** Transitional Serif  
**Source:** Google Fonts  
**Weights:** 400, 500, 600, 700

#### **Primary Usage:**
- ✅ **Headings H1-H3** (Editorial style)
- ✅ **Hero section titles**
- ✅ **Feature headlines**
- ✅ **Brand storytelling content**
- ✅ **Elegant callouts**

#### **Font Declaration:**
```css
.font-playfair { 
    font-family: 'Playfair', serif; 
}
```

#### **Characteristics:**
- Elegant, sophisticated, timeless
- High contrast strokes
- Luxury brand positioning
- Best for: Large sizes (24px+)

#### **Usage Example:**
```html
<h1 class="font-playfair text-4xl font-bold">
    Chăm Sóc Sắc Đẹp Chuẩn Y Khoa
</h1>
```

---

### 3. **Montserrat**
**Type:** Geometric Sans-Serif  
**Source:** Google Fonts  
**Weights:** 400, 500, 600, 700

#### **Primary Usage:**
- ✅ **UI labels** (sidebar, buttons)
- ✅ **Prefooter cards**
- ✅ **Back-to-top button**
- ✅ **Sidebar group titles**
- ✅ **Secondary headings** (alternative to Futura)
- ✅ **CTA buttons** (when need more weight)

#### **Font Declaration:**
```css
.font-montserrat { 
    font-family: 'Montserrat', sans-serif; 
}
```

#### **Characteristics:**
- Modern, friendly, approachable
- Clean geometric forms
- Excellent readability at small sizes
- Good for: Labels, tags, badges

#### **Specific Uses:**
```css
/* Sidebar titles */
.sidebar-group-title { 
    font-family: 'Montserrat', sans-serif;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.1em;
}

/* Prefooter strong text */
.prefooter-card strong { 
    font-family: "Montserrat", sans-serif;
    font-weight: 500;
}

/* Back to top button */
.back-to-top { 
    font-family: "Montserrat", sans-serif;
    font-weight: 500;
}
```

---

## 📐 FONT SIZING & WEIGHT SCALE

### **Navigation System**
| Element | Font | Weight | Size | Letter Spacing |
|---------|------|--------|------|----------------|
| Main nav link | Futura | 500 | 0.95rem | 0.01em |
| Main nav hover/active | Futura | 500 + text-shadow | 0.95rem | 0.01em |
| Megamenu column title | Futura | 600 | 0.75rem | 0.18em |
| Megamenu link | Futura | 400 | 0.95rem | normal |
| Megamenu link hover | Futura | 400 + text-shadow | 0.95rem | normal |

### **Content Hierarchy**
| Element | Font | Weight | Size Range |
|---------|------|--------|------------|
| H1 | Playfair | 600-700 | 2.5rem - 4rem |
| H2 | Playfair | 500-600 | 2rem - 3rem |
| H3 | Playfair | 500 | 1.5rem - 2rem |
| H4 | Futura | 600 | 1.25rem - 1.5rem |
| H5-H6 | Futura | 500 | 1rem - 1.125rem |
| Body text | Futura | 400 | 0.95rem - 1rem |
| Small text | Futura | 400 | 0.85rem - 0.9rem |
| Captions | Montserrat | 500 | 0.75rem - 0.85rem |

---

## 🎯 DESIGN PRINCIPLES

### **Minimalist Luxury Approach**
1. **Restraint:** Sử dụng tối đa 3 font families
2. **Hierarchy:** Weight và size tạo phân cấp, không dùng nhiều màu
3. **Whitespace:** Letter-spacing và line-height generous
4. **Consistency:** Mỗi font có vai trò rõ ràng

### **Font Pairing Rules**
- **Headings:** Playfair (serif) cho elegance
- **Body:** Futura (geometric sans) cho modernity & tech
- **UI/Labels:** Montserrat (friendly sans) cho functionality

### **Accessibility**
- Minimum font size: **0.75rem (12px)** 
- Body text: **0.95rem - 1rem (15-16px)**
- Line height: **1.5 - 1.6** cho readability
- Contrast ratio: **≥4.5:1** (WCAG AA)

---

## 🔧 TECHNICAL IMPLEMENTATION

### **Font Loading Strategy**
```html
<!-- Self-hosted Futura (Priority 1) -->
<link rel="stylesheet" href="../assets/fonts/FUTURA-VH/futura.css">

<!-- Google Fonts (Priority 2) -->
<link href="https://fonts.googleapis.com/css2?family=Playfair:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
```

### **Font Display Strategy**
- `font-display: swap` - Avoid FOIT (Flash of Invisible Text)
- Fallback stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`

### **Performance Optimization**
- ✅ Futura: Local files (no external requests)
- ✅ Google Fonts: Preconnect for faster loading
- ✅ Subset optimization: Vietnamese + Latin characters only
- ✅ WOFF2 format: Maximum compression (when converted)

---

## 📊 USAGE STATISTICS

### **Current Font Distribution**
| Font | Usage % | Components |
|------|---------|------------|
| **Futura** | ~70% | Body, Nav, Megamenu, UI, Content |
| **Playfair** | ~20% | Headings, Hero, Features |
| **Montserrat** | ~10% | Labels, Sidebar, Buttons, Tags |

### **Component Breakdown**
- **Navigation (5 instances):** Futura 500-600
- **Megamenu (4 instances):** Futura 400-600  
- **Sidebar (3 instances):** Montserrat 500
- **Headings (Variable):** Playfair 500-700
- **Body text (Global):** Futura 400

---

## 🚀 MIGRATION NOTES

### **From Poppins to Futura (Oct 30, 2025)**
**Reason:** Poppins had Unicode issues with Vietnamese characters

**Changes Made:**
1. Replaced Poppins CDN with local Futura font files
2. Created `futura.css` with @font-face declarations
3. Updated all `font-family` references
4. Adjusted weights: Poppins 300-700 → Futura 300-800
5. Added text-shadow technique for bold effect without layout shift

**Benefits:**
- ✅ Full Vietnamese Unicode support
- ✅ More geometric/tech aesthetic (closer to original Futura)
- ✅ No external CDN dependency
- ✅ Better control over font loading

---

## 📝 FUTURE RECOMMENDATIONS

### **Phase 1: Font Optimization (Priority High)**
1. Convert TTF files to WOFF2 format
2. Subset fonts to include only used characters
3. Implement font preloading for critical fonts
4. Add resource hints: `<link rel="preconnect">`

### **Phase 2: Typography Enhancement (Priority Medium)**
1. Create comprehensive typography scale utility classes
2. Add responsive font sizing (clamp() function)
3. Implement variable font versions (if available)
4. Add font-feature-settings for OpenType features

### **Phase 3: Documentation (Priority Low)**
1. Create interactive font specimen page
2. Document all font combinations in style guide
3. Add typography testing checklist
4. Create brand guidelines PDF

---

## 🔗 RESOURCES

### **Font Files Location**
```
Website/
├── assets/
│   └── fonts/
│       └── FUTURA-VH/
│           ├── futura.css
│           ├── SFUFuturaLight.TTF
│           ├── SFUFuturaBook.TTF
│           ├── SFUFuturaRegular.TTF
│           ├── SFUFuturaBold.TTF
│           ├── SFUFuturaExtraBold.TTF
│           ├── SFUFuturaHeavy.TTF
│           └── [Oblique variants...]
```

### **Related Documentation**
- `color-font-component-elements.html` - Visual design system
- `ui-component-inventory.html` - Component library
- `sitemap.md` - Site structure & content plan

### **External References**
- Google Fonts: https://fonts.google.com/
- Playfair: https://fonts.google.com/specimen/Playfair+Display
- Montserrat: https://fonts.google.com/specimen/Montserrat

---

## ✅ CHECKLIST FOR FONT UPDATES

When updating or adding fonts:

- [ ] Check Vietnamese character support
- [ ] Test all font weights in browser
- [ ] Verify fallback fonts work properly
- [ ] Check performance impact (load time)
- [ ] Update this documentation
- [ ] Test on mobile devices
- [ ] Verify WCAG contrast ratios
- [ ] Update component inventory
- [ ] Test with real content
- [ ] Cross-browser testing (Chrome, Safari, Firefox)

---

**Document Maintained By:** IVY SPA Development Team  
**Contact:** [Your contact info]  
**Version Control:** Track changes in Git commit history
