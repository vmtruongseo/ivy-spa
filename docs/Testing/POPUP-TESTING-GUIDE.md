# Quick Testing Guide - Welcome Popup

## 🧪 Test Popup on Browser

### Step 1: Clear localStorage
Open DevTools Console (F12) and run:
```javascript
localStorage.removeItem('ivyWelcomeComplete');
location.reload();
```

### Step 2: Check Console Logs
You should see:
```
✅ Welcome popup loaded
```

### Step 3: Visual Check
- [ ] Popup appears after 500ms
- [ ] Page is dimmed (dark overlay)
- [ ] Can't scroll page (body overflow hidden)
- [ ] Popup centered on screen
- [ ] Icons visible (Material Icons loaded)

### Step 4: Test Location Selection
1. Click "Downtown Toronto"
2. Should see:
   - Blue border
   - Blue background tint
   - Check icon appears
3. Check localStorage:
```javascript
localStorage.getItem('ivySelectedLocation'); // Should be '1'
```

### Step 5: Test Language Selection
1. Click "English" button
2. Should see same visual feedback
3. Click "Xác Nhận"
4. Page should reload
5. Check if language changed

### Step 6: Test Mobile
1. Open DevTools
2. Toggle device toolbar (Ctrl+Shift+M)
3. Select "iPhone 12 Pro"
4. Check:
   - [ ] Popup fits screen
   - [ ] Buttons easy to tap
   - [ ] Footer buttons full-width

### Step 7: Test Skip Button
1. Reload with cleared localStorage
2. Click "Bỏ Qua"
3. Popup should close
4. Check localStorage:
```javascript
localStorage.getItem('ivyWelcomeComplete'); // Should be 'true'
```
5. Reload page - popup should NOT appear

## 🐛 If Popup Doesn't Appear

Check console for errors:
```javascript
// Check if container exists
document.getElementById('welcomePopupContainer');

// Check if functions loaded
typeof window.selectLocation; // Should be 'function'
typeof window.savePreferences; // Should be 'function'
```

If you see errors about Material Icons, check network tab for:
```
https://fonts.googleapis.com/icon?family=Material+Icons
```

## ✅ Success Criteria

All these should work:
- [x] Popup appears on first visit
- [x] Popup doesn't appear on return visits
- [x] Location selection saves to localStorage
- [x] Language selection changes site language
- [x] Booking modal pre-selects saved location
- [x] Skip button works
- [x] Mobile responsive (all devices)
- [x] No console errors
