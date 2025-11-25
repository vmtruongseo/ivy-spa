# Kế Hoạch Tổng Thể: Kiến Trúc Unified & Tái Cấu Trúc Modular (Master Plan)

**Ngày:** 24/11/2025 (Updated)
**Tài liệu hợp nhất từ:**

1. `UNIFIED-ARCHITECTURE-ANALYSIS-AND-MIGRATION-PLAN.md`
2. `COLLECTION-REFACTORING-PLAN.md`

**Mục tiêu:** Xây dựng nền tảng SaaS (Software as a Service) vững chắc cho IVY Spa, sẵn sàng mở rộng Global, đồng thời đảm bảo tiến độ dự án hiện tại (Migration Phase 2).

## 🔗 Quick Links (Operational References)

- **Implementation Guide:** [`docs/IMPLEMENTATION-GUIDE-BOOKING-ORDER.md`](../../docs/IMPLEMENTATION-GUIDE-BOOKING-ORDER.md)
- **Booking API:** [`app/api/bookings/route.ts`](../../website-next/app/api/bookings/route.ts)
- **POS Component:** [`src/modules/sales/components/POS/SpaPOS.tsx`](../../website-next/src/modules/sales/components/POS/SpaPOS.tsx)
- **Admin Dashboard:** [`app/(staff)/dashboard/page.tsx`](../../website-next/app/(staff)/dashboard/page.tsx)

---

## 1. Quyết Định Kiến Trúc (Architecture Decision)

### ✅ Chốt: Unified Stack (Payload CMS + Next.js)

Chúng ta sẽ **KHÔNG** sử dụng mô hình Hybrid (SmartMeal chạy Firebase song song).

* **Backend:** Payload CMS (MongoDB) là "Single Source of Truth" cho toàn bộ dữ liệu (Web, Booking, POS, Staff).
* **Frontend:** Next.js App Router.
* **SmartMeal Legacy:** Được coi là một **"UI Library"**. Chúng ta sẽ port (chuyển đổi) các Component giao diện (POS, Dashboard) sang Next.js và viết lại logic data fetching để gọi API của Payload.

**Lợi ích:**

* Dữ liệu đồng nhất (Booking trên Web hiển thị ngay lập tức trên POS).
* Bảo mật tốt hơn (Logic tính tiền/lương nằm ở Server Payload).
* Dễ bảo trì (1 Codebase duy nhất).

---

## 2. Cấu Trúc Modular Monolith (Refactoring Plan)

Để tránh "đống rác" (spaghetti code) khi dự án lớn lên, chúng ta sẽ tổ chức code theo **Modules Nghiệp Vụ**, thay vì chia theo loại file (không để chung tất cả Collections vào 1 thư mục).

**Cấu trúc thư mục mới (`src/modules/`):**

| Module                    | Nhiệm vụ        | Collections chính                                                                                      |
| :------------------------ | :---------------- | :------------------------------------------------------------------------------------------------------ |
| **`core`**        | Nền tảng chung  | `Users`, `Media`, `Locations`, `Settings`                                                       |
| **`service-ops`** | Vận hành Spa    | `Services`, `ServiceCategories`, **`Bookings`** (New), `Staff`, **`Rooms`** (New) |
| **`sales`**       | Bán hàng & Kho  | `Products`, `Orders`, **`Inventory`** (New), `Suppliers`                                  |
| **`crm`**         | Khách hàng      | **`Customers`** (New), `BeautyJourneys`, `ConsentForms`, `Memberships`                    |
| **`content`**     | Marketing Website | `Blogs`, `Promotions`, `Galleries`, `FAQs`                                                      |

---

## 3. Chiến Lược Triển Khai "Non-Blocking" (Không ảnh hưởng tiến độ)

Để đảm bảo tiến độ "Next.js Migration Phase 2" (đang chạy), chúng ta sẽ áp dụng chiến lược **"Song song & Thay thế dần" (Strangler Fig Pattern)**.

### Nguyên tắc vàng:

1. **Không đập đi xây lại ngay lập tức:** Các tính năng đang chạy (như hiển thị Service, Blog) giữ nguyên cấu trúc cũ nếu chưa cần sửa.
2. **Tính năng mới = Cấu trúc mới:** Các tính năng chưa làm (Booking Flow, POS, Customer Profile) sẽ được code trực tiếp vào cấu trúc Modular mới.
3. **Refactor dần dần:** Khi rảnh tay hoặc cần sửa tính năng cũ, mới chuyển nó vào Module.

---

## 4. Checklist Thứ Tự Ưu Tiên (Prioritized Implementation Steps)

### 🟢 Giai đoạn 1: Nền móng (Foundation) - ✅ DONE

*Mục tiêu: Chuẩn bị hạ tầng cho các tính năng sắp tới (Booking, POS).*

1. [X] **Setup Folder Structure:** Tạo thư mục `src/modules` và các sub-folders (`core`, `service-ops`, `sales`, `crm`, `content`).
2. [X] **Create Core Collections (New):**
    * Tạo `src/modules/service-ops/collections/Bookings.ts` (Schema mới, tách biệt khỏi Orders).
    * Tạo `src/modules/crm/collections/Customers.ts` (Tách từ Users).
    * Tạo `src/modules/service-ops/collections/Rooms.ts`.
3. [X] **Config Payload:** Đăng ký các Collection mới này vào `payload.config.ts`.
    * *Lưu ý:* Vẫn giữ nguyên các Collection cũ (`Orders`, `Users`) để Web hiện tại không bị lỗi.

### 🟡 Giai đoạn 2: Core Operations (Booking & Check-in) - ✅ DONE

*Mục tiêu: Hoàn thiện luồng đặt lịch và check-in (tính năng quan trọng nhất).*

4. [X] **Booking Engine (Backend):**
    * Viết logic "Check Slot" (tìm giờ trống) dựa trên `Bookings` collection mới.
    * Viết API Endpoint `/api/booking/available-slots`.
5. [X] **Booking Flow (Frontend):**
    * Refactor trang `/booking` để gọi API mới.
    * Lưu dữ liệu vào `Bookings` collection thay vì `Orders`.
6. [X] **Check-in Page (Frontend):**
    * Hoàn thiện trang `/booking/[id]/checkin` (đã tạo khung).
    * Kết nối với `Bookings` collection để đổi status `Pending` -> `Confirmed`.

### 🟠 Giai đoạn 3: Porting POS & Sales - ✅ DONE

*Mục tiêu: Mang giao diện SmartMeal sang để nhân viên dùng.*

7. [X] **Port UI Components:** Copy folder `POS` từ SmartMeal sang `src/modules/sales/components/POS`.
8. [X] **Connect API:** Sửa logic của POS để:
    * Load danh sách `Services` từ Payload.
    * Tạo `Orders` (Invoice) khi thanh toán xong.
    * Update trạng thái `Bookings` thành `Completed`.

### 🔴 Giai đoạn 4: CRM & Advanced Features - Đang triển khai

*Mục tiêu: Các tính năng nâng cao cho Marketing/CSKH và Quản lý kho.*

9. [ ] **Customer Migration:** Viết script chuyển data từ `Users` cũ sang `Customers` mới.
10. [ ] **Beauty Journey:** Xây dựng UI timeline điều trị.
11. [X] **Inventory Management:**
    * [X] Xây dựng logic trừ kho (Consumables) khi có Order.
    * [X] Hệ thống cảnh báo tồn kho thấp (Low Stock Alerts).
12. [X] **Notification System:**
    * [X] Email xác nhận đơn hàng (Order Confirmation).
    * [X] Email hướng dẫn sau điều trị (Aftercare).
13. [X] **Customer Portal (Frontend):**
     * Xây dựng `app/account/*` sử dụng kiến trúc mới.
     * Kết nối trực tiếp với `src/modules/crm/collections/Customers.ts`.
     * Triển khai Authentication (Login/Register) tách biệt cho khách hàng.

---

## 5. Phân Tích Rủi Ro & Giải Pháp

| Rủi ro                                                                          | Giải pháp                                                                                                                                                                   |
| :------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Data Phân mảnh:** Dữ liệu nằm rải rác ở Collection cũ và mới. | **Quy tắc:** Dữ liệu mới (Booking mới) ghi vào Collection mới. Dữ liệu cũ (nếu có) chỉ để xem (Read-only).                                               |
| **Tiến độ chậm:** Refactor tốn thời gian.                            | Chỉ Refactor những gì**CẦN THIẾT** cho tính năng đang làm. Ví dụ: Đang làm Booking thì chỉ Refactor Booking/Customer. Đừng Refactor Blog/Product vội. |
| **Lỗi Frontend:** Web cũ gọi sai API.                                   | Giữ nguyên API cũ cho Web cũ. Viết API mới (`v2`) cho các tính năng mới.                                                                                          |

---

## 6. Kết Luận

Kế hoạch này cho phép team **vừa chạy vừa sửa**. Chúng ta không dừng dự án để refactor, mà dùng việc refactor như một phần của quá trình phát triển tính năng mới (Booking/POS).
