# 📥 HƯỚNG DẪN NHẬP LIỆU NỘI DUNG (IMPORT GUIDE)

## 1. Giới thiệu
Để đơn giản hóa quy trình nhập liệu cho đội ngũ nội dung, chúng tôi cung cấp bộ công cụ nhập liệu từ Excel/CSV.

## 2. File Template
- **Template Trống:** `docs/Content_Plan/SERVICE-CONTENT-IMPORT-TEMPLATE.csv`
- **File Mẫu:** `docs/Content_Plan/SERVICE-CONTENT-IMPORT-EXAMPLE.csv`

## 3. Quy trình thực hiện

### Bước 1: Điền nội dung
1. Mở file `SERVICE-CONTENT-IMPORT-TEMPLATE.csv` bằng Excel hoặc Google Sheets.
2. Điền thông tin dịch vụ vào các cột tương ứng.
3. **Lưu ý:**
   - Không đổi tên cột.
   - Các trường `_vi` là Tiếng Việt, `_en` là Tiếng Anh.
   - `id` phải viết liền không dấu (ví dụ: `cham-soc-da`).
   - `categoryId` phải khớp với danh mục hệ thống (ví dụ: `facial`, `body`, `massage`).

### Bước 2: Lưu file
- Lưu file dưới dạng **CSV (Comma delimited) (*.csv)**.
- Đặt tên file là `services-import.csv` (hoặc tên tùy ý).

### Bước 3: Chuyển đổi (Dành cho Dev/Admin)
Chạy script để chuyển đổi CSV thành JSON cho hệ thống:

```bash
node website-next/scripts/convert-csv-to-json.mjs
```

*Lưu ý: Cần cập nhật đường dẫn file input trong script nếu tên file thay đổi.*

## 4. Cấu trúc cột (Giải thích)

| Tên Cột | Ý nghĩa | Ví dụ |
|---------|---------|-------|
| `id` | Mã dịch vụ (duy nhất) | `hydrafacial` |
| `name_vi` | Tên dịch vụ (TV) | `HydraFacial` |
| `categoryId` | Mã danh mục | `facial` |
| `base_price` | Giá cơ bản | `250` |
| `hero_image_url` | Đường dẫn ảnh | `/assets/images/services/hydrafacial.jpg` |
| ... | ... | ... |

---
**Hỗ trợ:** Liên hệ đội ngũ kỹ thuật nếu gặp lỗi khi import.
