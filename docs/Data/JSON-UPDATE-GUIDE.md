# Quick Reference - JSON Data Updates

## How to Update Search Results

**File**: `Website/assets/data/services.json`

### Add New Service
```json
{
  "id": "new-service",
  "categoryId": "facial",
  "name": {
    "en": "New Treatment",
    "vi": "Liệu Trình Mới"
  },
  "image": "https://...",
  "duration": 90,
  "price": 150,
  "description": {
    "en": "Description here",
    "vi": "Mô tả ở đây"
  }
}
```

**Result**: Automatically appears in search when user types matching keywords.

---

## How to Update Navigation Menu

**File**: `Website/assets/data/menu-structure.json`

### Add New Menu Item
```json
{
  "id": "new-item",
  "label": {
    "vi": "Mục Mới",
    "en": "New Item"
  },
  "href": "/new-page.html",
  "megamenu": {
    "columns": [...]  // Optional
  }
}
```

### Add Item to Megamenu Column
Find the relevant section and add:
```json
{
  "label": {
    "vi": "Dịch Vụ Mới",
    "en": "New Service"
  },
  "href": "/new-service.html",
  "icon": "star"  // Material Icons name
}
```

**Result**: Menu updates on all pages automatically.

---

## Testing

### Test Search
1. Press `Ctrl+K`
2. Type service name
3. Verify it appears in results

### Test Menu
1. Refresh page (`Ctrl+R`)
2. Hover over menu
3. Verify new item appears

---

## No Code Deployment Needed

✅ Edit JSON files  
✅ Commit to Git  
✅ Changes appear immediately  
❌ No HTML editing required  
❌ No JavaScript changes needed
