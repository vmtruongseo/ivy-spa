# Phân Tích Collection Hiện Tại & Kế Hoạch Refactoring (Modular Architecture)

**Ngày:** 23/11/2025
**Mục tiêu:** Tái cấu trúc `website-next` từ mô hình Monolithic sang Modular Monolith để sẵn sàng cho chiến lược SaaS/Platform.

---

## 1. Hiện Trạng (Current State)

Hiện tại, tất cả Collections đang nằm phẳng (flat) trong thư mục `collections/`. Điều này gây khó khăn cho việc quản lý, bảo trì và tách module bán hàng sau này.

**Danh sách Collection hiện có:**
1.  `Aftercare.ts` (Service)
2.  `BeautyJourneys.ts` (CRM)
3.  `BlogCategories.ts` (Content)
4.  `Blogs.ts` (Content)
5.  `Categories.ts` (Service)
6.  `ConsentForms.ts` (Service/Legal)
7.  `FAQs.ts` (Content)
8.  `Galleries.ts` (Content)
9.  `Locations.ts` (Core/Ops)
10. `Media.ts` (Core)
11. `Orders.ts` (Sales)
12. `Products.ts` (Sales)
13. `Promotions.ts` (Marketing)
14. `Reviews.ts` (Content)
15. `Services.ts` (Service)
16. `Staff.ts` (Ops)
17. `Users.ts` (Core/Auth)
18. `Videos.ts` (Content)

---

## 2. Kiến Trúc Mục Tiêu (Target Modular Structure)

Chúng ta sẽ nhóm các Collection vào các **Modules** nghiệp vụ. Mỗi Module sẽ hoạt động độc lập nhất có thể.

### 📦 Module: Core (Nền tảng)
*Dùng chung cho mọi khách hàng, mọi ngành hàng.*
*   **`Users`**: Quản lý tài khoản đăng nhập (Admin, Staff, Customer).
*   **`Media`**: Quản lý file, ảnh, video.
*   **`Locations`**: Quản lý chi nhánh.
*   **`Settings`** (Global): Cấu hình Logo, Brand Color, SEO mặc định.

### 🛒 Module: Sales (Bán hàng & Kho)
*Quản lý sản phẩm vật lý và đơn hàng.*
*   **`Products`**: Sản phẩm bán lẻ.
*   **`Orders`**: Đơn hàng (Transaction).
*   **`Inventory`** (New): Kho hàng, nhập/xuất tồn.
*   **`Suppliers`** (New): Nhà cung cấp.

### 💆‍♀️ Module: Service Operations (Vận hành Spa)
*Quản lý dịch vụ, lịch hẹn và nhân viên.*
*   **`Services`**: Dịch vụ Spa.
*   **`ServiceCategories`** (Rename từ `Categories`): Danh mục dịch vụ.
*   **`Bookings`** (New): Lịch hẹn (Time-slots). *Tách biệt với Orders.*
*   **`Staff`**: Hồ sơ nhân viên, kỹ năng, lịch làm việc.
*   **`Roster`** (New): Ca làm việc.
*   **`Rooms`** (New): Phòng/Giường.

### 🤝 Module: CRM & Loyalty (Khách hàng)
*Chăm sóc và giữ chân khách hàng.*
*   **`Customers`** (New/Refactor): Hồ sơ khách hàng chuyên sâu (Skin type, history).
*   **`BeautyJourneys`**: Nhật ký điều trị.
*   **`ConsentForms`**: Cam kết y tế.
*   **`Aftercare`**: Hướng dẫn sau điều trị.
*   **`Memberships`** (New): Thẻ thành viên, hạng thẻ.
*   **`LoyaltyPoints`** (New): Lịch sử tích điểm.

### 📰 Module: Content (Marketing Website)
*Quản lý nội dung hiển thị trên Web.*
*   **`Blogs`**, **`BlogCategories`**
*   **`Videos`**, **`Galleries`**
*   **`FAQs`**, **`Reviews`**
*   **`Promotions`**

---

## 3. Chi Tiết Refactoring (Action Plan)

### A. Refactor: `Users` & `Customers`
*   **Hiện tại:** `Users` chứa cả Admin, Staff và Khách hàng.
*   **Vấn đề:** Khi scale lên 1 triệu khách, bảng `Users` sẽ rất nặng. Logic Auth bị trộn với Logic CRM.
*   **Giải pháp:**
    *   Giữ `Users` chỉ để **Authentication** (Email, Password, Role).
    *   Tạo `Customers` collection: Link 1-1 với `Users` (nếu khách có tk) hoặc đứng độc lập (khách vãng lai). Chứa: `phone`, `dob`, `skin_analysis`, `address`.
    *   Tạo `StaffProfiles` collection: Link 1-1 với `Users`. Chứa: `salary`, `commission_rate`, `skills` (link to Services).

### B. Refactor: `Bookings` vs `Orders`
*   **Hiện tại:** Chỉ có `Orders`.
*   **Vấn đề:** `Orders` thường dùng cho giao dịch tài chính (Invoice). Booking là quản lý thời gian (Slot). Gộp chung sẽ khó xử lý logic "Đặt lịch nhưng chưa thanh toán" hoặc "Mua gói liệu trình".
*   **Giải pháp:**
    *   Tạo **`Bookings`**:
        *   Fields: `startTime`, `endTime`, `staff` (relation), `room` (relation), `service` (relation), `customer` (relation), `status` (Pending/Confirmed/Cancelled).
    *   Refactor **`Orders`**:
        *   Fields: `items` (Array of Product OR Service), `totalAmount`, `paymentMethod`, `customer`, `booking` (relation optional).
    *   **Luồng:** Khách đặt `Booking` -> Đến Spa làm xong -> Lễ tân tạo `Order` từ `Booking` đó để thu tiền.

### C. Refactor: `Locations` & `Rooms`
*   **Hiện tại:** `Locations` đơn giản.
*   **Giải pháp:**
    *   Thêm **`Rooms`** collection:
        *   Fields: `name` (Giường 1), `type` (VIP/Standard), `location` (relation), `status` (Available/Occupied/Cleaning).
    *   Update `Locations`: Thêm config `openingHours`, `phone`, `address`.

### D. Refactor: `Services` & `Inventory` (Consumables)
*   **Hiện tại:** `Services` chỉ có thông tin hiển thị web.
*   **Giải pháp:**
    *   Thêm **`Consumables`** (Vật tư tiêu hao): Bông, Cồn, Serum (ml).
    *   Update `Services`: Thêm field `consumables_recipe` (Công thức tiêu hao).
        *   Ví dụ: Service "Trị mụn" -> Consumes: [ { item: "Serum A", qty: 5ml }, { item: "Mask B", qty: 1 } ].
    *   Logic: Khi `Booking` hoàn thành -> Trừ kho `Consumables`.

---

## 4. Lộ Trình Thực Hiện (Migration Steps)

1.  **Bước 1: Re-organize Folder Structure**
    *   Tạo thư mục `src/modules/...`.
    *   Di chuyển các file Collection hiện tại vào đúng thư mục Module.
    *   Cập nhật `payload.config.ts` để import từ đường dẫn mới.

2.  **Bước 2: Create New Core Collections**
    *   Tạo `Bookings.ts`.
    *   Tạo `Rooms.ts`.
    *   Tạo `Customers.ts` (tách từ Users).

3.  **Bước 3: Data Migration (Nếu đã có dữ liệu thật)**
    *   Viết script chuyển đổi data từ `Users` (role=customer) sang `Customers`.
    *   Viết script tách `Orders` cũ thành `Bookings` + `Orders` (nếu cần).

4.  **Bước 4: Update Frontend (Next.js)**
    *   Cập nhật các API calls và Typescript Interfaces theo Schema mới.

## 5. Kết Luận
Việc Refactoring này là **BẮT BUỘC** để chuyển từ một Website đơn thuần sang một **Hệ thống Quản lý Vận hành (SaaS Platform)**. Nó giúp code sạch hơn, dễ mở rộng tính năng bán hàng/kho vận mà không ảnh hưởng đến phần hiển thị Website.
