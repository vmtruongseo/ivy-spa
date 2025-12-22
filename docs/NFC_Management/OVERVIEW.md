# Module Quản lý NFC - Tổng quan (IVY Spa Adaptation)

- **Mã Module:** `NFC-M`
- **Tên Module:** NFC Card Management
- **Ngày tạo:** 15/12/2025
- **Trạng thái:** Planned Migration

## 1. Tổng quan

Module **Quản lý NFC** là trái tim của hệ thống thẻ thành viên thông minh tại IVY Beauty & Spa. Nó cho phép tương tác vật lý giữa khách hàng và hệ thống phần mềm thông qua thẻ từ/chip NFC.

**Mục tiêu:**
- **Check-in 1 chạm:** Khách hàng chạm thẻ để check-in, hệ thống tự động hiển thị hồ sơ và lịch hẹn.
- **Thanh toán ví:** Trừ tiền từ tài khoản trả trước (Prepaid Wallet) hoặc liệu trình (Service Pack) khi chạm thẻ.
- **Định danh:** Xác thực khách hàng nhanh chóng, tránh nhầm lẫn hồ sơ.

## 2. Chức năng chính

- **Cấp phát thẻ (Issuance):**
  - Ghi mã định danh (UID/Token) vào chip NFC của thẻ trắng.
  - Liên kết thẻ vật lý với hồ sơ khách hàng trên CRM.
- **Đọc thẻ (Reading):**
  - Tại quầy lễ tân: Hiển thị thông tin khách hàng, lịch sử điều trị.
  - Tại phòng điều trị: Kỹ thuật viên check-in bắt đầu dịch vụ.
- **Quản lý vòng đời thẻ:**
  - Khóa thẻ (khi báo mất).
  - Hủy thẻ (khi hỏng/hết hạn).
  - Cấp lại thẻ mới (giữ nguyên số dư và liệu trình).
- **Bảo mật:**
  - Mã hóa dữ liệu ghi trên thẻ.
  - Chống sao chép thẻ (cơ bản).

## 3. Công nghệ sử dụng

- **Web NFC API:** Sử dụng trực tiếp trên trình duyệt Chrome (Android/Desktop với đầu đọc USB).
- **PayloadCMS:** Lưu trữ thông tin thẻ (`nfc-cards`) và lịch sử giao dịch (`nfc-logs`).
- **Next.js Server Actions:** Xử lý logic nghiệp vụ an toàn phía server.

## 4. Quy trình tích hợp

1.  **Lễ tân:** Mở WebApp trên máy tính có đầu đọc NFC (hoặc điện thoại Android).
2.  **Khách hàng:** Đưa thẻ lại gần đầu đọc.
3.  **Hệ thống:**
    - Trình duyệt đọc UID thẻ qua Web NFC API.
    - Gửi UID lên Server.
    - Server tra cứu trong database `nfc-cards`.
    - Trả về thông tin khách hàng tương ứng.
4.  **Kết quả:** Màn hình hiển thị "Xin chào, Chị [Tên Khách]!" và các tùy chọn tiếp theo (Check-in, Thanh toán).
