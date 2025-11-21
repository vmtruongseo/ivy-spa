# Hướng Dẫn Sử Dụng Tính Năng Tìm Chi Nhánh Gần Nhất (GPS)
# Location Selection Guide - IVY Beauty & Spa

## 📍 For Users (Vietnamese)

### Cách 1: Tự Động Tìm Chi Nhánh Gần Nhất (Khuyến Nghị)

**Bước 1:** Khi mở form đặt lịch, bạn sẽ thấy nút **"Chọn địa điểm gần tôi nhất"** màu xanh Tiffany.

**Bước 2:** Click vào nút đó, trình duyệt sẽ hỏi: *"ivybeautyandspa.ca muốn biết vị trí của bạn"*

**Bước 3:** Click **"Cho phép"** (Allow) hoặc **"Luôn luôn cho phép"**

✅ Hệ thống sẽ tự động chọn chi nhánh gần bạn nhất và hiển thị khoảng cách (VD: 2.3km)

### Cách 2: Chọn Chi Nhánh Thủ Công

Nếu bạn không muốn sử dụng GPS hoặc trình duyệt không hỗ trợ, bạn có thể:

1. Nhìn vào danh sách 3 chi nhánh bên dưới
2. Click vào chi nhánh bạn muốn đến
3. Chi nhánh được chọn sẽ có viền màu xanh

### ⚠️ Giải Quyết Vấn Đề

**Q: Tôi click "Chọn địa điểm gần nhất" nhưng không có gì xảy ra?**

A: Có thể do:
- Bạn đã chặn quyền truy cập vị trí trước đó
- Trình duyệt không hỗ trợ GPS (IE11, trình duyệt cũ)

**Giải pháp:**
1. **Chrome/Edge**: Click vào biểu tượng khóa 🔒 bên cạnh URL → Settings → Location → Allow
2. **Firefox**: Click vào biểu tượng ! → Permissions → Location → Allow
3. **Safari (iOS)**: Settings → Safari → Location Services → ON

**Q: Hệ thống chọn sai chi nhánh?**

A: Nếu GPS không chính xác (thường xảy ra khi ở trong nhà), hãy chọn thủ công bằng cách click vào chi nhánh bạn muốn.

---

## 📱 For Users (English)

### Method 1: Automatic Location Detection (Recommended)

**Step 1:** When opening the booking form, you'll see a button **"Find Nearest Location"** in Tiffany blue color.

**Step 2:** Click that button, your browser will ask: *"ivybeautyandspa.ca wants to know your location"*

**Step 3:** Click **"Allow"** or **"Always allow"**

✅ The system will automatically select the nearest location and show the distance (e.g., 2.3km)

### Method 2: Manual Selection

If you don't want to use GPS or your browser doesn't support it:

1. Look at the list of 3 locations below
2. Click on the location you want to visit
3. Selected location will have a blue border

### ⚠️ Troubleshooting

**Q: I clicked "Find Nearest Location" but nothing happens?**

A: This might be because:
- You previously blocked location access
- Your browser doesn't support GPS (IE11, old browsers)

**Solution:**
1. **Chrome/Edge**: Click the lock icon 🔒 next to URL → Settings → Location → Allow
2. **Firefox**: Click the ! icon → Permissions → Location → Allow
3. **Safari (iOS)**: Settings → Safari → Location Services → ON

**Q: System selected wrong location?**

A: If GPS is inaccurate (common when indoors), please select manually by clicking on your preferred location.

---

## 🔒 Privacy & Security

### Chúng tôi cam kết:
- ✅ **KHÔNG LƯU TRỮ** vị trí GPS của bạn vào server
- ✅ Vị trí chỉ được dùng **1 lần** để tính khoảng cách đến các chi nhánh
- ✅ Không chia sẻ thông tin vị trí với bên thứ 3
- ✅ Bạn có thể rút quyền truy cập bất cứ lúc nào trong cài đặt trình duyệt

### We guarantee:
- ✅ We **DO NOT STORE** your GPS location on our server
- ✅ Location is used **ONCE** only to calculate distance to branches
- ✅ We don't share location data with third parties
- ✅ You can revoke access anytime in browser settings

---

## 🛠️ Technical Details (For Developers)

### How It Works

```javascript
// 1. Check if browser supports Geolocation API
if (navigator.geolocation) {
    // 2. Request user permission
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const userLat = position.coords.latitude;
            const userLng = position.coords.longitude;
            
            // 3. Calculate distance to each location using Haversine formula
            let nearest = findNearestLocation(userLat, userLng, locations);
            
            // 4. Auto-select the nearest location
            selectLocation(nearest.id);
            
            // 5. Show feedback message with distance
            showMessage(`Nearest: ${nearest.name} (${distance.toFixed(1)}km)`);
        },
        (error) => {
            // Handle errors gracefully
            showMessage('Please select location manually');
        }
    );
} else {
    // Fallback for unsupported browsers
    showMessage('Your browser does not support location services');
}
```

### Security Implementation

- **No server-side storage**: GPS coordinates are used client-side only
- **HTTPS required**: Geolocation API only works on secure connections
- **User consent**: Permission prompt shown before accessing location
- **Graceful degradation**: Manual selection always available as fallback

### Browser Compatibility

| Browser | Version | Support |
|---------|---------|---------|
| Chrome  | 50+     | ✅ Full |
| Firefox | 45+     | ✅ Full |
| Safari  | 10+     | ✅ Full |
| Edge    | 15+     | ✅ Full |
| IE      | 11      | ⚠️ Limited |

### Distance Calculation

Uses **Haversine Formula** for accurate distance between two GPS coordinates:

```javascript
function getDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // Distance in kilometers
}
```

---

## 📊 UX Improvements Made

### Before
- Text: "Sử dụng vị trí hiện tại của tôi"
- No explanation provided
- Technical term "GPS" used
- No privacy information
- No troubleshooting help

### After
- Text: **"Chọn địa điểm gần tôi nhất"** / **"Find Nearest Location"**
- Clear explanation: "Allow browser to access your location"
- Alternative: "or select manually below"
- Privacy guarantee visible
- Friendly error messages
- Visual feedback with distance shown

### Low-Tech User Friendly Features

1. ✅ **Simple language** - Avoid technical jargon (GPS → "vị trí")
2. ✅ **Clear instructions** - Step-by-step guide visible on form
3. ✅ **Always available manual option** - Never force GPS usage
4. ✅ **Helpful error messages** - Tell users what to do next
5. ✅ **Visual feedback** - Show selected location with checkmark
6. ✅ **Distance displayed** - "2.3km" so users know if it's correct

---

## 📝 Translations Added to i18n

```json
{
  "vi": {
    "booking": {
      "findNearestLocation": "Chọn địa điểm gần tôi nhất",
      "findingLocation": "Đang xác định vị trí của bạn...",
      "nearestLocationFound": "Đã chọn chi nhánh gần nhất: {{name}} ({{distance}}km)",
      "locationError": "Không thể xác định vị trí. Vui lòng chọn chi nhánh thủ công.",
      "browserNoGPS": "Trình duyệt không hỗ trợ định vị",
      "locationPermissionInfo": "Cho phép trình duyệt truy cập vị trí của bạn để tìm chi nhánh gần nhất",
      "orSelectManually": "hoặc chọn chi nhánh thủ công bên dưới"
    }
  },
  "en": {
    "booking": {
      "findNearestLocation": "Find Nearest Location",
      "findingLocation": "Finding your location...",
      "nearestLocationFound": "Nearest location selected: {{name}} ({{distance}}km)",
      "locationError": "Unable to determine location. Please select manually.",
      "browserNoGPS": "Browser does not support location services",
      "locationPermissionInfo": "Allow your browser to access your location to find the nearest location",
      "orSelectManually": "or select a location manually below"
    }
  }
}
```

---

## ✅ Checklist for Testing

- [ ] Test on Chrome (Windows/Mac)
- [ ] Test on Firefox
- [ ] Test on Safari (iOS)
- [ ] Test on Android Chrome
- [ ] Test permission "Allow"
- [ ] Test permission "Block"
- [ ] Test in incognito mode
- [ ] Test with VPN (different location)
- [ ] Test indoors (GPS accuracy)
- [ ] Test with slow internet
- [ ] Verify no GPS data sent to server
- [ ] Verify manual selection always works
- [ ] Test language switching (vi ↔ en)
- [ ] Test error messages display correctly
- [ ] Verify accessibility (screen readers)

---

## 🎯 Success Metrics

After implementing these changes, we expect:

1. **Reduced confusion** - Users understand what will happen when they click the button
2. **Increased trust** - Privacy information makes users comfortable
3. **Higher completion rate** - Clear alternative (manual selection) reduces drop-offs
4. **Better UX for elderly users** - Simple language, clear instructions
5. **Fewer support questions** - Built-in troubleshooting help

---

**Last Updated:** 2025-01-10  
**Author:** IVY Spa Development Team  
**Version:** 2.0
