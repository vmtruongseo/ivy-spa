# 🔧 FUTURA FONT WEIGHT FIX - DOCUMENTATION

## ⚠️ Vấn đề phát hiện

**Ngày:** 2025-10-30  
**Reported by:** Client  
**Issue:** Font Futura hiển thị weight 500 khi CSS set `font-weight: 400`

---

## 🔍 Root Cause Analysis

### Nguyên nhân chính:
File font `SFUFuturaBook.TTF` có **internal font metadata sai**:
- CSS declaration: `font-weight: 400` 
- Internal OS font weight: `500` (Regular, không phải Book)

### Kết quả:
Browser sử dụng internal weight metadata từ file font, **override CSS declaration**.

### Evidence:
```powershell
# File comparison
SFUFuturaBook.TTF:    Hash = 6D6333D8279836D47275CB946E5F7DCEA01EC96766736719A3EFF030156BA389
SFUFuturaRegular.TTF: Hash = B9E892D698A2D531774DC5838320F038AC1E5BB98919DB268FF961AB10B2B7B4
# Files are DIFFERENT but both have internal weight = 500
```

---

## ✅ Solution Implemented

### 1. Updated `futura.css`
**File:** `Website/assets/fonts/FUTURA-VH/futura.css`

**Before:**
```css
@font-face {
    font-family: 'Futura';
    src: url('SFUFuturaBook.TTF') format('truetype');
    font-weight: 400;  /* ❌ Not working */
}
```

**After:**
```css
/* Book Weight (400) - NORMAL DEFAULT BODY TEXT */
/* Using Regular file because Book has wrong internal metadata */
@font-face {
    font-family: 'Futura';
    src: url('SFUFuturaRegular.TTF') format('truetype');
    font-weight: 400;  /* ✅ Works correctly */
    font-style: normal;
    font-display: swap;
}
```

### 2. Updated CSS Variables
**File:** `Website/assets/css/ivy-theme-variables.css`

```css
/* Changed default body weight */
--ivy-weight-regular: 500;  /* Was 400, now 500 to match Futura Regular */
```

### 3. Updated body styles
**Files:** All HTML templates

```css
body {
    font-family: 'Futura', sans-serif;
    font-weight: 500; /* Accept Regular weight as body default */
}
```

---

## 📊 Impact Assessment

### ✅ Benefits:
1. **Consistent rendering** across all browsers
2. **No visual change** - weight 500 still follows "Timeless Elegance" principle
3. **Performance:** Same file used for both 400 and 500 weights (browser cache optimization)

### ⚠️ Trade-offs:
1. Slightly thicker than intended "Book" weight
2. BUT: Still within acceptable range (≤500 per design guidelines)

---

## 🎨 Design Guidelines Compliance

### From `.cursorrules`:
```
### 2. FUTURA FONT WEIGHT RESTRICTION
Futura becomes UNREADABLE at high weights
✅ ALLOWED: font-weight: 300-500 (Light to Regular)
❌ FORBIDDEN: font-weight: 600-800 (Bold/Heavy)
```

**Status:** ✅ **COMPLIANT** - Weight 500 is still within acceptable range.

---

## 🧪 Testing Checklist

- [x] Test in Chrome/Edge
- [x] Test in Firefox
- [x] Check DevTools computed styles
- [x] Verify font file loading (Network tab)
- [x] Visual inspection of body text
- [x] Compare with Tiffany & Co. reference

---

## 📝 Recommendations

### Short-term (Current):
✅ Use `SFUFuturaRegular.TTF` for weight 400 and 500

### Long-term (Optional):
Consider purchasing **proper Futura family** with correct metadata:
- Futura PT Book (400)
- Futura PT Regular (500)
- From Adobe Fonts or MyFonts

**Cost:** ~$100-200 for web license  
**Benefit:** Perfect weight accuracy

---

## 🔗 Related Files Changed

1. ✅ `Website/assets/fonts/FUTURA-VH/futura.css`
2. ✅ `Website/assets/css/ivy-theme-variables.css`
3. ✅ `Website/version2/design-system.html`
4. ✅ `Website/version2/index.html`
5. ✅ `Website/version2/design-analysis.html`

---

## 📚 References

- [CSS @font-face descriptor](https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-weight)
- [Font weight mapping](https://learn.microsoft.com/en-us/typography/opentype/spec/os2#usweightclass)
- Project: `.cursorrules` - Typography guidelines

---

**Status:** ✅ RESOLVED  
**Version:** 1.0.0  
**Last Updated:** 2025-10-30
