# Base URL Configuration - Local Dev & Production

## ✅ Phương Án Tự Động (Đã Implement)

### Dynamic Base URL Detection
File `home.html` tự động detect environment và set base URL phù hợp:

```javascript
// Auto-detect và set base URL
if (hostname === 'foundamedia.com') {
    base href = "/demo/ivy-spa/"  // Production
} else if (protocol === 'file:') {
    base href = current directory   // Local file
} else {
    base href = "/"                 // Local dev server
}
```

**KẾT QUẢ**: Không cần thay đổi code khi chuyển giữa local và production!

---

## 🚀 Local Development

### Cách 1: Script Tự Động (KHUYÊN DÙNG)

**Windows (Double-click):**
```
start-dev-server.bat
```

**PowerShell:**
```powershell
.\start-dev-server.ps1
```

**Kết quả:**
- ✅ Tự động mở http://localhost:8000/home.html
- ✅ Tự động reload khi save file (nếu dùng với Live Reload)
- ✅ CORS enabled
- ✅ Cache disabled (always fresh)

### Cách 2: Command Line

```powershell
# Port 8000 (default)
npx http-server -p 8000 -c-1 --cors -o home.html

# Port 3000 (alternative)
npx http-server -p 3000 -c-1 --cors -o home.html

# Port bất kỳ
npx http-server -p 5000 -c-1 --cors
```

**Truy cập:**
- http://localhost:8000/home.html
- http://127.0.0.1:8000/home.html

### Cách 3: VS Code Live Server

1. Install extension: **Live Server** (Ritwick Dey)
2. Right-click `home.html` → **Open with Live Server**
3. Auto-open: http://127.0.0.1:5500/home.html

---

## 🌐 Production Deployment

### URL Production
```
https://foundamedia.com/demo/ivy-spa/home.html
```

### Base URL Auto-Detect
- ✅ Tự động set: `<base href="/demo/ivy-spa/">`
- ✅ Tất cả paths tương đối sẽ resolve đúng
- ✅ Không cần thay đổi code

### Upload Files
Upload toàn bộ folder `Website/` lên server:
```
/demo/ivy-spa/
├── home.html (với auto base URL)
├── assets/
│   ├── css/
│   ├── js/
│   ├── images/
│   └── fonts/
├── components/
└── ...
```

---

## 🔍 Kiểm Tra Paths

### Local Dev Server (http://localhost:3000/home.html)
```
Base: "/"
assets/css/style.css → http://localhost:3000/assets/css/style.css ✅
components/footer.html → http://localhost:3000/components/footer.html ✅
```

### Production (https://foundamedia.com/demo/ivy-spa/home.html)
```
Base: "/demo/ivy-spa/"
assets/css/style.css → https://foundamedia.com/demo/ivy-spa/assets/css/style.css ✅
components/footer.html → https://foundamedia.com/demo/ivy-spa/components/footer.html ✅
```

### Local File (file:///C:/Khach%20hang/IVY%20spa/Website/home.html)
```
Base: "file:///C:/Khach%20hang/IVY%20spa/Website/"
assets/css/style.css → file:///C:/Khach%20hang/IVY%20spa/Website/assets/css/style.css ✅
```

---

## 📋 Quick Start Guide

### Lần Đầu Setup

1. **Cài Node.js** (nếu chưa có): https://nodejs.org/
2. **Mở terminal** trong folder `Website/`
3. **Chạy server**:
   ```powershell
   npx http-server -p 3000 -c-1 --cors -o home.html
   ```
4. **Browser tự mở**: http://localhost:3000/home.html

### Develop Hàng Ngày

**Option A - Script:**
```powershell
# Double-click file này
start-dev-server.bat
```

**Option B - VS Code:**
```
Right-click home.html → Open with Live Server
```

**Option C - Terminal:**
```powershell
npx http-server -p 3000 -c-1 --cors
```

### Deploy Lên Production

1. **Không cần thay đổi gì** trong code
2. Upload files lên `/demo/ivy-spa/`
3. Base URL tự động switch sang `/demo/ivy-spa/`
4. Done! ✅

---

## ⚠️ Lưu Ý Quan Trọng

### ❌ KHÔNG Làm
- ~~Mở trực tiếp file HTML~~ (double-click home.html)
  - Lý do: CORS policy chặn fetch() components
  - Fetch API không hoạt động với `file://` protocol
  
- ~~Hardcode base URL~~ trong code
  - Lý do: Phải sửa code mỗi khi deploy

- ~~Dùng `../assets`~~ trong paths
  - Lý do: Đã fix tất cả thành `assets/`

### ✅ Luôn Làm
- ✅ Dùng web server cho local dev (http-server, Live Server)
- ✅ Dùng relative paths từ root: `assets/`, `components/`
- ✅ Test trước khi deploy
- ✅ Verify base URL auto-detection hoạt động

---

## 🛠️ Troubleshooting

### Vấn Đề: "Port already in use"
```powershell
# Đổi sang port khác
npx http-server -p 3000 -c-1 --cors  # thay vì 8000
```

### Vấn Đề: Components không load
```
Kiểm tra:
1. Có chạy web server? (KHÔNG mở file trực tiếp)
2. Console có lỗi CORS?
3. Paths có đúng? (không có ../)
```

### Vấn Đề: CSS không load trên production
```
Kiểm tra:
1. Base URL có tự động detect đúng không?
2. Files đã upload đúng structure?
3. Browser console có lỗi 404?
```

### Debug Base URL
Mở browser console và check:
```javascript
console.log(document.baseURI);
// Local: "http://localhost:3000/"
// Production: "https://foundamedia.com/demo/ivy-spa/"
```

---

## 📦 Files Đã Tạo

- ✅ `start-dev-server.bat` - Windows batch script
- ✅ `start-dev-server.ps1` - PowerShell script  
- ✅ `package-dev.json` - NPM scripts config
- ✅ `BASE-URL-CONFIG.md` - Documentation này

---

## 🎯 Kết Luận

**Ưu điểm phương án này:**
1. ✅ **Zero config** - Tự động detect environment
2. ✅ **No code changes** - Deploy không cần sửa gì
3. ✅ **Works everywhere** - Local dev, production, file system
4. ✅ **Easy to use** - Double-click để chạy server
5. ✅ **Future-proof** - Thêm environment mới dễ dàng

**Workflow chuẩn:**
```
Local Dev: Double-click start-dev-server.bat
    ↓
Code & Test: http://localhost:3000/home.html
    ↓
Deploy: Upload files (no changes needed)
    ↓
Production: https://foundamedia.com/demo/ivy-spa/home.html ✅
```
