# Search Toggle Debug Guide

## Test Pages
1. `promotions.html`
2. `blog.html`
3. `contact.html`

## Steps to Debug

### 1. Open Browser Console (F12)
- Chrome: F12 → Console tab
- Firefox: F12 → Console tab

### 2. Load Page
Navigate to one of the test pages above

### 3. Check Console Logs
You should see these logs when page loads:

```
✅ Locations loaded: {locations: Array(3), contactInfo: {…}}
🔍 initSearchToggle called
searchToggle: <button id="search-toggle">
searchToggleTransparent: null
✅ Attaching listener to search-toggle
```

### 4. Click Search Icon
Click the search icon (magnifying glass) in header

**Expected Logs:**
```
🔍 Search toggle clicked!
searchPanel: <div id="global-search-panel">
✅ Opening search panel
```

**If you see:**
```
⚠️ No search toggle buttons found
```
→ Button không tồn tại khi init() chạy

**If you see:**
```
❌ Search panel not found!
```
→ global-search-panel component chưa load

### 5. Common Issues

**Issue: "No search toggle buttons found"**
- Solution: reinitGlobalHeader() needs to be called AFTER components load
- Check: promotions.html line ~258 should have `window.reinitGlobalHeader()`

**Issue: "Search panel not found"**
- Check: Does page load `global-search-panel.html` component?
- Check promotions.html components array - should NOT include search panel (it's in global-header)

**Issue: Nothing happens on click**
- Check: Event listener attached? Look for "Attaching listener" log
- Check: Click event firing? Look for "Search toggle clicked!" log

### 6. Manual Test
Open console and run:
```javascript
// Check elements exist
console.log('Toggle:', document.getElementById('search-toggle'));
console.log('Panel:', document.getElementById('global-search-panel'));

// Manually trigger
const panel = document.getElementById('global-search-panel');
if (panel) {
  panel.style.display = 'flex';
}
```

## Expected Behavior

### Working Pages (home.html, services/*.html)
- Load → init() runs → elements don't exist yet
- Components load → Scripts load → Elements exist
- No reinit needed because scripts load AFTER components

### Broken Pages (promotions, blog, contact)
- Load → global-header.js loads → init() runs → elements don't exist
- Components load via innerHTML → global-header.html injected
- **MUST call reinitGlobalHeader()** → init() runs again → elements NOW exist

## Fix Verification

After fix, console should show:
```
[Initial load]
🔍 initSearchToggle called
⚠️ No search toggle buttons found

[After reinitGlobalHeader()]
🔍 initSearchToggle called
searchToggle: <button id="search-toggle">
✅ Attaching listener to search-toggle

[After clicking search]
🔍 Search toggle clicked!
✅ Opening search panel
```

## Map Feature Test

### All Branches Tab
1. Go to contact.html
2. Click "Tất cả" tab
3. Map should show all 3 locations with route between them
4. Should see Mississauga → North York → Scarborough → back to Mississauga

### Individual Branches
- Click "Mississauga" → Shows single marker at Mississauga
- Click "North York" → Shows single marker at North York
- Click "Scarborough" → Shows single marker at Scarborough
