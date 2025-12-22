# HƯỚNG DẪN SỬ DỤNG NHANH (QUICK START)
**IVY Beauty & Spa Platform**

Tài liệu này hướng dẫn các quy trình nghiệp vụ cơ bản dành cho Quản lý và Nhân viên vận hành hệ thống.

---

## 1. Truy cập & Đăng nhập

*   **Trang quản trị (Admin Portal):** `https://ivybeautyandspa.ca/webapp`
    *   Dùng để quản lý toàn bộ dữ liệu: Dịch vụ, Sản phẩm, Danh mục, Đơn hàng, Booking, Khách hàng.
*   **Tài khoản:** (Xem file đính kèm `account_credentials.md` hoặc liên hệ quản trị viên)

---

## 2. Quản lý Dịch vụ & Sản phẩm (Quan trọng)

Hệ thống hỗ trợ quản lý danh sách và cập nhật hàng loạt thông qua Excel/CSV.

### A. Xem danh sách
*   Truy cập menu **Services** (Dịch vụ) hoặc **Products** (Sản phẩm).
*   Tại đây bạn có thể tìm kiếm, lọc theo danh mục, hoặc xem chi tiết từng món.

### B. Cập nhật hàng loạt (Import/Export)
Đây là tính năng giúp cập nhật giá, mô tả, hoặc thêm mới số lượng lớn nhanh chóng.

**Quy trình:**
1.  **Export (Xuất file):**
    *   Tại trang danh sách, nhấn nút **"Export CSV"**.
    *   File tải về sẽ chứa toàn bộ dữ liệu hiện có (bao gồm ID, Tên, Giá, Thứ tự, v.v.).
2.  **Chỉnh sửa (Trên Excel/Google Sheets):**
    *   Mở file CSV vừa tải.
    *   **Để cập nhật:** Chỉnh sửa thông tin trên các dòng có sẵn (Giữ nguyên cột `ID`).
    *   **Để thêm mới:** Thêm dòng mới và *để trống cột `ID`*.
    *   *Lưu ý:* Không xóa hoặc đổi tên các cột tiêu đề.
3.  **Import (Nhập file):**
    *   Quay lại trang danh sách, nhấn **"Import CSV"**.
    *   Chọn file bạn vừa sửa.
    *   Hệ thống sẽ tự động:
        *   **Cập nhật** các bản ghi có ID trùng khớp.
        *   **Tạo mới** các bản ghi không có ID.
    *   Kết quả thành công hoặc lỗi sẽ được thông báo ngay trên màn hình.

---

## 3. Quy trình Booking & Vận hành

### Bước 1: Đặt lịch (Booking)
*   **Khách hàng:** Truy cập website `https://ivybeautyandspa.ca/booking` -> Chọn dịch vụ -> Chọn giờ -> Điền thông tin.
*   **Nhân viên (Tại quầy):** Truy cập `/webapp/calendar` hoặc `/kiosk` để tạo lịch hẹn cho khách vãng lai hoặc khách gọi điện.

### Bước 2: Xác nhận & Nhắc lịch
*   Hệ thống tự động gửi Email xác nhận cho khách sau khi đặt.
*   Trước giờ hẹn (ví dụ 1 tiếng), hệ thống gửi thông báo nhắc nhở (Email/SMS).

### Bước 3: Check-in (Khi khách đến)
*   **Cách 1 (Khách tự làm):** Quét mã QR tại quầy hoặc bấm link check-in trong email.
*   **Cách 2 (Lễ tân):** Vào chi tiết Booking trên Webapp -> Bấm **"Check-in"**.
*   **Cách 3 (Kiosk):** Khách nhập số điện thoại trên màn hình Kiosk tại cửa.

### Bước 4: Thực hiện dịch vụ & Thanh toán (Check-out)
*   Chuyển trạng thái Booking sang **"In-Service"** khi bắt đầu làm.
*   Trong quá trình làm, có thể thêm Dịch vụ/Sản phẩm phụ vào đơn hàng.
*   Khi hoàn tất, bấm **"Check-out"** -> Tiến hành thu tiền/thanh toán trên hệ thống POS.

### 📊 Sơ đồ Quy trình Booking

```mermaid
flowchart TB
    subgraph Customer["👤 KHÁCH HÀNG"]
        C1[Truy cập Website/App]
        C2[Chọn Dịch vụ]
        C3[Chọn Ngày & Giờ]
        C4[Điền thông tin]
        C5[Xác nhận đặt lịch]
        C6[Nhận Email xác nhận]
        C7[Check-in khi đến]
        C8[Sử dụng dịch vụ]
        C9[Thanh toán]
        C10[Nhận hóa đơn & Đánh giá]
    end

    subgraph Reception["🛎️ LỄ TÂN"]
        R1[Xem lịch hẹn mới]
        R2[Xác nhận/Gọi điện]
        R3[Check-in khách]
        R4[Phân nhân viên]
    end

    subgraph Technician["💅 KỸ THUẬT VIÊN"]
        T1[Xem lịch làm việc]
        T2[Chuẩn bị dụng cụ]
        T3[Thực hiện dịch vụ]
        T4[Cập nhật trạng thái]
        T5[Báo hoàn thành]
    end

    subgraph Manager["👔 QUẢN LÝ"]
        M1[Xem Dashboard]
        M2[Duyệt đánh giá]
        M3[Xem báo cáo doanh thu]
    end

    subgraph System["⚙️ HỆ THỐNG"]
        S1[Gửi Email xác nhận]
        S2[Gửi SMS nhắc lịch]
        S3[Tạo hóa đơn]
        S4[Cập nhật thống kê]
    end

    C1 --> C2 --> C3 --> C4 --> C5
    C5 --> S1 --> C6
    C5 --> R1 --> R2
    
    C6 -.-> S2
    S2 -.-> C7
    
    C7 --> R3 --> R4 --> T1
    T1 --> T2 --> T3
    
    T3 --> C8
    T3 --> T4 --> T5
    
    T5 --> C9 --> S3 --> C10
    C10 --> M2
    S3 --> S4 --> M1
    S4 --> M3
```

### 📋 Trạng thái Booking

| Trạng thái | Mô tả | Ai xử lý |
|------------|-------|----------|
| `Pending` | Mới đặt, chờ xác nhận | Lễ tân |
| `Confirmed` | Đã xác nhận | Hệ thống tự động |
| `Checked-in` | Khách đã đến | Lễ tân/Kiosk |
| `In-Service` | Đang thực hiện | Kỹ thuật viên |
| `Completed` | Hoàn thành | Kỹ thuật viên |
| `Paid` | Đã thanh toán | Lễ tân/POS |
| `Cancelled` | Đã hủy | Khách/Lễ tân |
| `No-Show` | Khách không đến | Hệ thống tự động |

---

## 4. Quản lý Đánh giá (Reviews)

Khách hàng có thể để lại đánh giá sau khi sử dụng dịch vụ.

*   Truy cập menu **Reviews**.
*   Các đánh giá mới thường ở trạng thái *Chờ duyệt (Pending)*.
*   Quản lý cần xem nội dung và chuyển sang **Approved (Đã duyệt)** để hiển thị lên Website.

---

## 5. Quản lý Danh mục (Categories)

Để sắp xếp Dịch vụ/Sản phẩm gọn gàng trên Website:
*   Truy cập **Catalog -> Categories**.
*   Sử dụng tính năng **Kéo & Thả (Drag & Drop)** hoặc chỉnh sửa số `Order` để thay đổi thứ tự ưu tiên.
*   Lưu ý: Một danh mục có thể chứa cả Sản phẩm và Dịch vụ nếu chọn loại là "Both".

---

## 6. Menu Truy cập Nhanh (Quick Access)

Nhấn vào biểu tượng **lưới vuông** (LayoutGrid) trên thanh công cụ để mở menu Quick Access.

### 🔧 Operations (Vận hành)

| Mục | Đường dẫn | Mô tả |
|-----|-----------|-------|
| **Calendar** | `/webapp/calendar` | Xem và quản lý lịch hẹn, sắp xếp nhân viên theo ngày/tuần |
| **Service** | `/webapp/services` | Danh sách dịch vụ, chỉnh sửa giá, thời gian, mô tả |
| **Staff** | `/webapp/staff` | Quản lý nhân viên, lịch làm việc, phân quyền |
| **Client** | `/webapp/customers` | Cơ sở dữ liệu khách hàng, lịch sử giao dịch |
| **Consent Form** | `/webapp/operations/consent-forms` | Biểu mẫu cam kết, chữ ký điện tử cho khách |
| **Instructions** | `/webapp/operations/instructions` | Hướng dẫn chăm sóc trước/sau liệu trình |
| **Product Inventory** | `/webapp/inventory` | Quản lý kho hàng, nhập xuất tồn kho |

### 💰 Sales (Bán hàng)

| Mục | Đường dẫn | Mô tả |
|-----|-----------|-------|
| **POS** | `/webapp/pos` | Bán hàng tại quầy, tạo đơn hàng mới, thanh toán |
| **Gift Cards** | `/webapp/marketing/gift-cards` | Phát hành và quản lý thẻ quà tặng |
| **Coupons** | `/webapp/marketing/coupons` | Tạo mã giảm giá, voucher khuyến mãi |

### 📧 Marketing

| Mục | Đường dẫn | Mô tả |
|-----|-----------|-------|
| **Email Marketing** | `/webapp/marketing/campaigns` | Tạo chiến dịch email, gửi hàng loạt cho khách hàng |

---

## 7. Kiosk Mode (Chế độ Kiosk)

**Đường dẫn:** `https://ivybeautyandspa.ca/kiosk`

Màn hình tự phục vụ đặt tại quầy lễ tân cho khách hàng:

| Chức năng | Mô tả |
|-----------|-------|
| **Self Check-in** | Khách nhập SĐT hoặc email để check-in khi đến |
| **New Booking** | Đặt lịch hẹn mới trực tiếp trên màn hình |
| **Waiting Queue** | Xem hàng đợi hiện tại |
| **Consent Forms** | Ký biểu mẫu cam kết điện tử |
| **Instructions** | Xem hướng dẫn chăm sóc trước/sau |

---

## 8. Home Slider Editor (Chỉnh sửa Banner Trang chủ)

**Đường dẫn:** `/admin` → Globals → **Home Page**

Thay đổi banner/video hiển thị trên trang chủ website:

1.  Vào **Admin Panel** → **Globals** → **Home Page**
2.  Tìm mục **Hero Slider**
3.  Thêm/sửa slide:
    *   **Type:** Chọn `Image` hoặc `Video`
    *   **Upload ảnh/video** hoặc nhập URL bên ngoài
    *   **Title, Description:** Nội dung hiển thị trên slide
    *   **Primary/Secondary Action:** Nút CTA (đặt lịch, xem thêm...)
4.  Nhấn **Save** để lưu

---

## 9. Thư viện ảnh (Gallery)

### A. Ảnh Trước/Sau (Before/After)
**Đường dẫn:** `/admin` → Content → **Galleries**

*   Tạo mới: Nhấn **Create New**
*   Upload ảnh **Before** và **After**
*   Liên kết với **Service** tương ứng
*   Thêm mô tả, tiêu đề

### B. Video quy trình
**Đường dẫn:** `/admin` → Content → **Videos**

*   Nhập URL YouTube/Vimeo
*   Upload thumbnail
*   Chọn Category: Treatment, Education, Facility, Testimonial

### C. Không gian Spa
**Đường dẫn:** `/admin` → Globals → **Home Page** → **Spa Facilities Gallery**

*   Upload ảnh các khu vực trong spa
*   Đặt tên cho từng ảnh (Khu tiếp tân, Phòng VIP...)

---

## 10. Quản lý Liệu trình (Packages)

**Đường dẫn:** `/webapp/packages` hoặc `/admin` → Service Ops → **Packages**

*   Tạo gói combo gồm nhiều dịch vụ
*   Thiết lập giá ưu đãi so với mua lẻ
*   Định số buổi, thời hạn sử dụng
*   Liên kết với khách hàng để theo dõi tiến trình

---

## 11. Lịch làm việc Nhân viên (Staff Schedule)

**Đường dẫn:** `/webapp/staff` → Chọn nhân viên → Tab **Schedule**

*   Thiết lập giờ làm việc theo ngày trong tuần
*   Đăng ký nghỉ phép (Leave Requests)
*   Phân ca cho từng nhân viên
*   Hệ thống tự động kiểm tra khi đặt lịch

---

## 12. Báo cáo & Thống kê (Reports)

**Đường dẫn:** `/webapp/dashboard`

| Báo cáo | Mô tả |
|---------|-------|
| **Doanh thu** | Tổng hợp theo ngày/tuần/tháng |
| **Bookings** | Số lượng đặt lịch, tỷ lệ hoàn thành |
| **Top Services** | Dịch vụ được đặt nhiều nhất |
| **Staff Performance** | Hiệu suất từng nhân viên |
| **Customer Insights** | Khách hàng mới/quay lại |

---

**Cần hỗ trợ?**
Liên hệ đội ngũ kỹ thuật hoặc truy cập `/webapp/support` để gửi yêu cầu.
