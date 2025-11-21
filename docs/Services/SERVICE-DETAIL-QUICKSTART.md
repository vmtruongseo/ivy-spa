# Service Detail Page - Quick Start Guide

## 🚀 Testing the New System

### 1. Open Dynamic Service Page
```
http://localhost:8000/service-detail.html?id=hydrafacial
http://localhost:8000/service-detail.html?id=laser-underarms
http://localhost:8000/service-detail.html?id=noi-mi-classic
```

### 2. Check Components Load
Open browser console and verify:
```
[Service Detail] Initializing...
[Service Detail] Service data loaded: { id, slug, name }
[Service Detail] Dispatching languageChanged event...
[Service Detail] Initialization complete
```

### 3. Test Features
- ✅ Service name in title
- ✅ Breadcrumb shows category → service
- ✅ Hero section displays
- ✅ All components render
- ✅ Language switch works
- ✅ Booking button opens modal

---

## 📝 Update Service Links

### Find & Replace Pattern

**Old Pattern:**
```html
<a href="services/hydrafacial.html">HydraFacial</a>
```

**New Pattern:**
```html
<a href="service-detail.html?id=hydrafacial">HydraFacial</a>
```

### Files to Update

1. **services.html** - Main listing page
2. **category.html** - Category pages
3. **home.html** - Homepage service cards
4. **components/services/related-services.html** - Related services
5. **components/services/service-listing.html** - Service grids
6. **Search results** - Any search functionality

---

## 🔧 Running Migration Script

### Backup First!
```powershell
# Script will auto-backup to docs/legacy-service-pages/
.\migrate-service-redirects.ps1
```

### What It Does
1. ✅ Backs up all `/services/*.html` files
2. ✅ Creates redirect template
3. ✅ Replaces all service files with redirect
4. ✅ Generates URL mapping file

### After Migration
All old URLs automatically redirect:
```
/services/hydrafacial.html → /service-detail.html?id=hydrafacial
```

---

## ✅ Verification Checklist

### Before Going Live
- [ ] Test 10 random service URLs
- [ ] Check breadcrumb works
- [ ] Verify all components load
- [ ] Test language switch
- [ ] Test booking modal
- [ ] Check mobile responsive
- [ ] Verify SEO meta tags update
- [ ] Test error state (invalid ID)

### After Migration
- [ ] Monitor 404 errors
- [ ] Check Google Search Console
- [ ] Update sitemap.xml
- [ ] Update internal documentation
- [ ] Notify team of new URL structure

---

## 🐛 Common Issues

### Service Not Loading
**Symptom:** Error state shown  
**Fix:** Check service exists in `services.json` with matching `slug` or `id`

### Components Empty
**Symptom:** Blank sections  
**Fix:** Check browser console for `window.serviceData` errors

### Breadcrumb Missing
**Symptom:** No breadcrumb shown  
**Fix:** Verify category data in `services.json`

---

## 📞 Need Help?

Check documentation:
- [SERVICE-DETAIL-MIGRATION.md](./SERVICE-DETAIL-MIGRATION.md) - Full migration guide
- [COMPONENTS.md](./COMPONENTS.md) - Component documentation
- [services.json](../assets/data/services.json) - Data structure

---

**Ready to deploy!** 🎉
