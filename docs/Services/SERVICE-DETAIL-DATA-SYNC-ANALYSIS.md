# SERVICE DETAIL COMPONENTS - DATA SYNCHRONIZATION ANALYSIS

**Date**: 2025-01-30  
**Status**: ⚠️ CRITICAL - Multiple data structure mismatches found

---

## 📊 SERVICES.JSON DATA STRUCTURE (CURRENT)

```json
{
  "id": "ivy-signature-facial",
  "categoryId": "facial",
  "name": {
    "en": "Ivy's Signature Facial",
    "vi": "Ivy's Standard Facial"
  },
  "image": "https://...",
  "duration": 90,              // ❌ NUMBER (minutes)
  "price": 125,                // ❌ NUMBER (USD)
  "description": {
    "en": "...",
    "vi": "..."
  }
}
```

### ✅ Services with FULL data (10/94):
- tam-trang, giam-mo
- phun-may-6d, phun-mi-digital, phun-moi-collagen
- noi-mi-5d, noi-mi-volume, noi-mi-classic
- nhuom-mi, duong-mi

These have: `description`, `benefits[]`, `duration`, `price`, `sessions`, `warranty`

---

## 🔧 COMPONENT EXPECTATIONS vs REALITY

### 1. **detail-hero.html**

#### Expected Data:
```javascript
data.name[lang]           // ✅ EXISTS in JSON
data.tagline[lang]        // ❌ NOT IN JSON
data.category.name[lang]  // ⚠️ Need to JOIN from categories array
data.category.slug        // ⚠️ categoryId exists, not category.slug
data.images.hero          // ❌ Only "image" exists
data.badge                // ❌ NOT IN JSON
data.duration[lang]       // ❌ duration is NUMBER, not object
data.warranty[lang]       // ❌ warranty is STRING, not object
data.price.from           // ❌ price is NUMBER, not object
data.price.to             // ❌ price is NUMBER, not object
data.price.display[lang]  // ❌ price is NUMBER, not object
```

#### **FIX REQUIRED**:
```javascript
// CURRENT PROBLEM CODE:
const duration = data.duration?.[lang] || data.duration?.vi || '';

// FIXED CODE:
const duration = typeof data.duration === 'number' ? 
    `${data.duration} ${lang === 'vi' ? 'phút' : 'minutes'}` : 
    (data.duration?.[lang] || data.duration || '');
```

---

### 2. **detail-overview.html**

#### Expected Data:
```javascript
data.description[lang]     // ✅ EXISTS
data.shortDescription      // ❌ NOT IN JSON
data.longDescription       // ❌ NOT IN JSON  
data.highlights[]          // ❌ NOT IN JSON
```

#### **FIX REQUIRED**:
- Use `data.description[lang]` directly
- Remove `shortDescription` / `longDescription` references
- Generate highlights from `data.benefits[]` if exists

---

### 3. **detail-benefits.html**

#### Expected Data:
```javascript
data.benefits[] = [
  {
    icon: "spa",
    title: { vi: "...", en: "..." },
    description: { vi: "...", en: "..." }
  }
]
```

#### Status:
- ✅ Structure CORRECT for 10 services
- ❌ Missing for 84 services
- ⚠️ Falls back to category default benefits

---

### 4. **detail-pricing.html** ✅ FIXED

#### Before:
```javascript
const priceDisplay = price.display?.[lang] || price.display || ...
```

#### After:
```javascript
if (typeof price === 'number') {
    priceDisplay = `$${price}`;
} else if (typeof price === 'object') {
    // Handle object format
}
```

---

### 5. **detail-before-after.html**

#### Expected Data:
```javascript
data.beforeAfter[] = [
  {
    before: "url",
    after: "url",
    caption: { vi: "...", en: "..." }
  }
]
```

#### Status:
- ❌ NOT IN JSON for any service
- Component shows nothing (display: none)

---

### 6. **detail-technology.html**

#### Expected Data:
```javascript
data.technology = {
  name: { vi: "...", en: "..." },
  description: { vi: "...", en: "..." },
  features: ["...", "..."]
}
```

#### Status:
- ❌ NOT IN JSON for any service
- Component hidden by default

---

### 7. **detail-faq.html**

#### Expected Data:
```javascript
data.faqs[] = [
  {
    question: { vi: "...", en: "..." },
    answer: { vi: "...", en: "..." }
  }
]
```

#### Status:
- ❌ NOT IN JSON
- ✅ Falls back to DEFAULT_FAQS by category (GOOD)

---

### 8. **detail-reviews.html**

#### Expected Data:
```javascript
data.reviews[] = [
  {
    name: "...",
    rating: 5,
    text: { vi: "...", en: "..." },
    date: "..."
  }
]
```

#### Status:
- ❌ NOT IN JSON
- Shows hardcoded sample data

---

## 🎯 REQUIRED DATA STRUCTURE (UNIFIED)

```json
{
  "id": "ivy-signature-facial",
  "slug": "ivy-signature-facial",
  "categoryId": "facial",
  
  "name": {
    "vi": "Chăm Sóc Da Chuyên Sâu Ivy",
    "en": "Ivy's Signature Facial"
  },
  
  "tagline": {
    "vi": "Phân tích da - Tùy chỉnh 100%",
    "en": "Expert Skin Analysis - Fully Customized"
  },
  
  "description": {
    "vi": "Liệu trình cá nhân hoá...",
    "en": "A fully customized..."
  },
  
  "duration": 90,
  "durationUnit": "minutes",
  
  "price": 125,
  "priceUnit": "USD",
  
  "sessions": "1 buổi",
  "warranty": "N/A",
  
  "benefits": [
    {
      "icon": "spa",
      "title": { "vi": "...", "en": "..." },
      "description": { "vi": "...", "en": "..." }
    }
  ],
  
  "process": [
    {
      "step": 1,
      "title": { "vi": "...", "en": "..." },
      "description": { "vi": "...", "en": "..." },
      "duration": 15
    }
  ],
  
  "images": {
    "main": "url",
    "hero": "url",
    "gallery": ["url1", "url2"]
  },
  
  "badge": {
    "type": "hot",
    "text": { "vi": "Phổ biến", "en": "Popular" }
  },
  
  "faqs": [],
  "beforeAfter": [],
  "technology": {},
  "packages": []
}
```

---

## 🚨 CRITICAL FIXES NEEDED

### Priority 1: **detail-hero.html**
- Fix `duration` handling (number → string)
- Fix `price` handling (number → object)
- Remove `data.tagline` or make optional
- Remove `data.images.hero` or fallback to `data.image`
- Remove `data.badge` or make optional

### Priority 2: **detail-overview.html**
- Remove `shortDescription` / `longDescription`
- Use `description[lang]` directly
- Generate highlights from benefits

### Priority 3: **detail-benefits.html**
- Already handles fallback ✅
- But need to add benefits for 84 services

### Priority 4: **detail-before-after.html**
- Add sample beforeAfter data for key services
- Or hide section entirely if no data

---

## 📝 RECOMMENDED ACTIONS

1. **Update detail-hero.html** - Handle number types for duration/price
2. **Update detail-overview.html** - Remove non-existent fields
3. **Add benefits data** - For remaining 84 services
4. **Add optional fields** - tagline, badge, beforeAfter for featured services
5. **Document data contract** - Create JSON schema validation

---

## ✅ COMPONENTS STATUS

| Component | Data Sync | Responsive | Brand Guidelines |
|-----------|-----------|------------|------------------|
| detail-hero.html | ⚠️ NEEDS FIX | ✅ | ⚠️ Check |
| detail-overview.html | ⚠️ NEEDS FIX | ✅ | ⚠️ Check |
| detail-benefits.html | ✅ OK | ✅ | ⚠️ Check |
| detail-pricing.html | ✅ FIXED | ✅ | ⚠️ Check |
| detail-process.html | ❌ MISSING | - | - |
| detail-before-after.html | ❌ NO DATA | ✅ | ⚠️ Check |
| detail-technology.html | ❌ NO DATA | ✅ | ⚠️ Check |
| detail-faq.html | ✅ OK (fallback) | ✅ | ⚠️ Check |
| detail-reviews.html | ❌ HARDCODED | ✅ | ⚠️ Check |

---

**Next Steps**: Apply fixes to detail-hero.html and detail-overview.html
