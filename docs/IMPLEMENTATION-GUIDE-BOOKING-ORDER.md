# Hướng Dẫn Triển Khai Chi Tiết: Booking & Order Module (Unified Architecture)

**Ngày:** 23/11/2025
**Mục tiêu:** Hướng dẫn kỹ thuật chi tiết để triển khai 2 module quan trọng nhất: **Booking (Đặt lịch)** và **Order (Bán hàng/POS)** trên nền tảng Unified Payload CMS + Next.js.

---

## 1. Kiến Trúc Dữ Liệu (Data Architecture)

Trước khi code, cần nắm rõ luồng dữ liệu giữa các Collection mới trong `src/modules/`.

### A. Booking Collection (`src/modules/service-ops/collections/Bookings.ts`)

* **Vai trò:** Lưu trữ slot thời gian khách đặt. Chưa phải là giao dịch tài chính.
* **Trạng thái (Status Flow) & Visual Indicators:**

  | Trạng thái | Màu sắc (Badge) | Ý nghĩa & Hành động |
  | :--- | :--- | :--- |
  | `Pending` | 🟡 **Yellow** (Vàng) | **Chờ xác nhận**. Khách mới đặt. Lễ tân cần gọi điện xác nhận -> Chuyển sang `Confirmed`. |
  | `Confirmed` | 🟢 **Green** (Xanh lá) | **Đã xác nhận**. Khách chắc chắn đến. Sẵn sàng để Check-in. |
  | `CheckedIn` | 🔵 **Blue** (Xanh dương) | **Đã đến**. Khách đang ở Spa. Booking đã được đẩy vào POS. |
  | `InService` | 🟣 **Purple** (Tím) | **Đang làm**. KTV đang thực hiện dịch vụ. |
  | `Completed` | ⚫ **Gray/Black** (Xám) | **Hoàn thành**. Đã thanh toán và kết thúc. |
  | `Cancelled` | 🔴 **Red** (Đỏ) | **Hủy**. Khách không đến hoặc hủy lịch. |

### B. Order Collection (`src/modules/sales/collections/Orders.ts`)

* **Vai trò:** Giao dịch tài chính (Invoice). Sinh ra khi Booking hoàn thành hoặc khách mua lẻ sản phẩm.
* **Liên kết:** Field `booking` (Relationship to Bookings) để biết Order này thanh toán cho Booking nào.

### C. Phân Tích Hiện Trạng & Yêu Cầu Đồng Bộ (Gap Analysis)

| Thành phần        | Hiện trạng (`website-next`)                                        | Yêu cầu Hệ thống mới                                           | Hành động cần làm                                                                        |
| :------------------ | :--------------------------------------------------------------------- | :------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------- |
| **Services**  | ✅ Đã có (`collections/Services.ts`)                              | Giữ nguyên                                                        | Di chuyển vào `src/modules/service-ops/` (nếu cần) hoặc giữ nguyên và import.       |
| **Products**  | ✅ Đã có (`collections/Products.ts`)                              | Giữ nguyên                                                        | Di chuyển vào `src/modules/sales/` (nếu cần) hoặc giữ nguyên và import.             |
| **Orders**    | ⚠️ Đã có (`collections/Orders.ts`) nhưng chỉ hỗ trợ Product | Hỗ trợ cả**Service** và **Product** trong `items` | **Viết lại** `Orders.ts` với schema mới hỗ trợ `type: 'service' \| 'product'`. |
| **Bookings**  | ❌ Chưa có                                                           | Cần Collection để quản lý lịch hẹn                           | **Tạo mới** `Bookings.ts` trong `src/modules/service-ops/`.                       |
| **Customers** | ⚠️ Dùng form nhập tay (`StepContact`)                            | Cần đồng bộ với `Users` (role customer)                      | Link `StepContact` với `Users` collection để lưu lịch sử.                           |

---

## 2. Triển Khai Booking Module (Client-side)

Hiện tại `website-next/components/features/booking` đang là giao diện tĩnh hoặc Mock data. Cần kết nối vào Payload.

### Bước 1: API "Available Slots"

* **File:** `src/app/api/booking/slots/route.ts`
* **Logic:**
  1. Nhận `date`, `serviceId`, `locationId`.
  2. Lấy thời lượng dịch vụ (Duration) từ `Services` collection.
  3. Query `Bookings` collection xem giờ nào đã có người đặt.
  4. Query `Staff` xem ai có lịch làm việc (`Roster`) và chưa bận.
  5. Trả về mảng các khung giờ trống: `['09:00', '09:30', ...]`.

### Bước 2: Refactor Booking Wizard Components

* **`StepService.tsx`**:
  * Dùng `useSWR('/api/services')` để lấy danh sách dịch vụ thật từ Payload.
  * Hiển thị giá và thời gian thực tế.
* **`StepDateTime.tsx`**:
  * Khi chọn ngày -> Gọi API `slots` ở trên.
  * Disable các ngày nghỉ/giờ đã full.
* **`StepContact.tsx`**:
  * Nếu khách đã login -> Auto-fill thông tin từ `Customers` collection.
  * Nếu chưa -> Form nhập tay.

### Bước 3: Submit Booking

* **Action:** POST `/api/bookings`
* **Payload:**
  ```json
  {
    "service": "service_id",
    "startTime": "2025-11-24T09:00:00",
    "customer": { "name": "...", "phone": "..." } // Hoặc customer_id
  }
  ```
* **Xử lý:** Tạo Booking status `Pending`. Gửi Email/Zalo xác nhận cho khách.

### Bước 4: Triển Khai Online Consultation (Virtual Booking)

* **Mục tiêu:** Cho phép khách đặt lịch tư vấn từ xa qua Video Call.
* **Cấu hình:**
  * Tạo Location mới: `slug: 'online'`, `type: 'virtual'`.
  * Tạo Service mới: "Tư vấn da liễu Online" (chỉ active tại location Online).
* **Luồng xử lý:**
  1. Khách chọn Location "Online".
  2. Hệ thống lọc Service phù hợp.
  3. Khi Booking Confirmed -> Hệ thống sinh `meetingLink` (Google Meet hoặc Internal WebRTC).
  4. Email xác nhận chứa Link thay vì địa chỉ Spa.

---

## 3. Triển Khai Order/POS Module (Staff-side)

Tận dụng source code SmartMeal (`smartmeal-source...`) để xây dựng POS cho Spa.

### Bước 1: Porting `CanteenPointOfSale.tsx`

* **Source:** `smartmeal-source.../components/CanteenPointOfSale.tsx`
* **Target:** `src/modules/sales/components/POS/SpaPOS.tsx`
* **Thay đổi UI/UX:**
  * Đổi thuật ngữ: "Món ăn" -> "Dịch vụ", "Bàn" -> "Giường/Phòng".
  * **Layout:** Giữ nguyên layout 2 cột (Trái: Menu/Service Grid, Phải: Cart/Bill).
  * **Theme:** Áp dụng màu Tiffany Blue (`#0ABAB5`) thay cho màu Cam/Đỏ của SmartMeal.

### Bước 2: Kết nối dữ liệu (Data Fetching)

Thay thế hoàn toàn Firebase SDK bằng Payload Local API hoặc REST API.

* **Lấy danh sách Dịch vụ & Sản phẩm:**
  * *Cũ:* `useFirestore('menu_items')`
  * *Mới:*
    ```typescript
    // Load song song cả Services và Products
    const { data: services } = useSWR('/api/services?limit=100');
    const { data: products } = useSWR('/api/products?limit=100');
    // Merge lại để hiển thị trên Grid hoặc chia Tab (Dịch vụ | Sản phẩm)
    ```
* **Tạo Đơn hàng (Checkout):**
  * *Cũ:* `db.collection('orders').add(...)`
  * *Mới:*
    ```typescript
    const createOrder = async (cart) => {
        await fetch('/api/orders', {
            method: 'POST',
            body: JSON.stringify({
                // Item có thể là Service hoặc Product
                items: cart.map(item => ({
                    type: item.type, // 'service' | 'product'
                    service: item.type === 'service' ? item.id : null,
                    product: item.type === 'product' ? item.id : null,
                    price: item.price,
                    quantity: item.quantity
                })),
                total: cart.total,
                status: 'completed'
            })
        })
    }
    ```

### Bước 3: Tính năng Check-in & Link Booking

Đây là tính năng Spa cần mà SmartMeal chưa có logic sẵn.

* **UI:** Thêm tab "Lịch hẹn" (Bookings) bên cạnh tab "Dịch vụ".
* **Logic:**
  1. Lễ tân bấm tab "Lịch hẹn".
  2. Gọi API `/api/bookings?status=confirmed&date=today`.
  3. Hiển thị danh sách khách sắp đến.
  4. Bấm vào khách A -> Load thông tin dịch vụ khách đã đặt vào "Giỏ hàng" (Cart).
  5. Bấm "Thanh toán" -> Tạo `Order` và update `Booking` thành `Completed`.

---

## 4. UI/UX Guidelines (Brand Consistency)

Khi porting giao diện từ SmartMeal sang, **TUYỆT ĐỐI TUÂN THỦ**:

1. **Màu sắc:**
   * Primary: `#0ABAB5` (Tiffany Blue) - Dùng cho nút "Thanh toán", "Xác nhận".
   * Secondary: `#2B2C28` (Ink Black) - Dùng cho Text, Heading.
   * Background: `#FFFAFB` (Snow White) - Nền ứng dụng.
2. **Typography:**
   * Số tiền (Price): Font `Montserrat` (Bold). Ví dụ: **500.000 đ**.
   * Tên dịch vụ: Font `Playfair ` (nếu là tiêu đề lớn) hoặc `Futura` (list item).
3. **Interaction:**
   * Không dùng `alert()` mặc định của trình duyệt. Dùng `Toast` (Sonner/React-Hot-Toast) style sang trọng.
   * Loading State: Dùng Skeleton UI thay vì Spinner quay tròn đơn điệu.

---

## 5. Checklist Triển Khai (Implementation Checklist)

1. [ ] **Setup:** Tạo cấu trúc thư mục `src/modules/{service-ops, sales, crm}`.
2. [ ] **Backend:** Tạo `Bookings.ts` Collection (Mới) trong `src/modules/service-ops`.
3. [ ] **Backend:** Viết lại `Orders.ts` trong `src/modules/sales` (Hỗ trợ Service + Product).
4. [ ] **API:** Viết Endpoint `/api/booking/slots` (Check availability).
5. [ ] **Frontend (Client):** Refactor `BookingModal` & `actions/booking-data.ts` để dùng API thật.
6. [ ] **Frontend (POS):** Port `CanteenPointOfSale` sang `SpaPOS` (Theme Tiffany Blue).
7. [ ] **Integration:** Test luồng Đặt lịch -> Check-in -> Thanh toán (Full Flow).
