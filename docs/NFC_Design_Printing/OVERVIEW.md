# Module Thiết kế và In thẻ NFC - Tổng quan (IVY Spa Adaptation)

- **Mã Module:** `NFC-D`
- **Tên Module:** NFC Card Design & Printing
- **Ngày tạo:** 15/12/2025
- **Trạng thái:** Planned Migration

## 1. Mô tả tổng quan

Module **Thiết kế và In thẻ NFC (`NFC-D`)** là một module chuyên biệt trong hệ thống IVY Beauty & Spa, tập trung vào quy trình tạo ra các thẻ thành viên (Membership Card) tích hợp chip NFC cho khách hàng.

Chức năng của module này là cung cấp công cụ để quản lý, thiết kế mẫu thẻ, cá nhân hóa thông tin khách hàng (Tên, Hạng thành viên, Mã QR) và xuất file in ấn hàng loạt.

## 2. Chức năng chính (Key Features)

- **Quản lý mẫu thẻ (Template Management):**
  - Tạo và quản lý các mẫu thẻ cho từng hạng thành viên (Silver, Gold, Diamond).
  - Tải lên logo IVY Spa, background sang trọng theo chuẩn Tiffany & Co.
- **Trình thiết kế thẻ (Card Designer):**
  - Giao diện kéo-thả (Drag & Drop) sử dụng `react-konva`.
  - Các thành phần: Ảnh đại diện khách hàng, Tên khách hàng, Mã thành viên, QR Code (Check-in), Logo.
  - Live Preview với dữ liệu giả lập.
- **Cá nhân hóa hàng loạt (Bulk Personalization):**
  - Chọn danh sách khách hàng từ CRM (PayloadCMS).
  - Áp dụng mẫu thẻ đã chọn.
  - Hệ thống tự động điền thông tin khách hàng vào mẫu.
- **Tạo mã QR:** Tự động tạo QR Code chứa `customerId` để check-in nhanh tại quầy lễ tân.
- **Xuất file in (Print Export):**
  - Xuất ra file PDF chất lượng cao (300 DPI) để gửi xưởng in.
  - Hỗ trợ dàn trang (Imposition) để in nhiều thẻ trên 1 tờ A4/A3.

## 3. Mối quan hệ với các Module khác

- **CRM Module:** Nguồn dữ liệu khách hàng (Tên, Hạng, ID).
- **NFC Management (`NFC`):** Sau khi in, thẻ sẽ được "ghi" (write) dữ liệu tại quầy lễ tân bằng module NFC Management.
- **Media Library:** Lưu trữ các file thiết kế và file PDF đã xuất.

## 4. Quy trình nghiệp vụ

1.  **Thiết kế:** Admin/Designer tạo mẫu thẻ trên hệ thống.
2.  **Duyệt:** Quản lý duyệt mẫu thẻ.
3.  **Xuất file:** Admin chọn danh sách khách hàng cần cấp thẻ -> Xuất file PDF.
4.  **In ấn:** Gửi file cho đối tác in thẻ nhựa.
5.  **Phát hành:** Khi khách đến Spa, lễ tân lấy thẻ trắng (đã in), dùng thiết bị ghi NFC để gán thẻ cho khách hàng trên hệ thống.
