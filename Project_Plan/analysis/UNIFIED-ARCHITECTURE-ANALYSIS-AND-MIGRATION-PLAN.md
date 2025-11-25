# Phân Tích & Đánh Giá Kiến Trúc Hệ Thống: Unified Payload CMS + Next.js vs. SmartMeal (Firebase)

**Ngày:** 24/11/2025 (Updated)
**Trạng thái:** ✅ **Đã Chốt & Đang Triển Khai** (Decided & Implementing)
**Mục tiêu:** Xác định lộ trình phát triển tối ưu cho hệ thống quản lý IVY Beauty & Spa (WebApp).

---

## 1. Phân Tích & Đánh Giá Kiến Trúc Hệ Thống

### ❓ Câu hỏi cốt lõi

Nên giữ lại **SmartMeal + Firebase** (Hybrid) hay chuyển đổi hoàn toàn sang **Payload CMS + Next.js** (Unified)?

### 👉 Quyết định: CHUYỂN ĐỔI (MIGRATE) sang Payload CMS + Next.js (Unified Stack)

Chúng tôi đã quyết định **không** giữ lại Firebase làm backend chính song song với PayloadCMS, mà sử dụng **PayloadCMS làm Single Source of Truth (Nguồn dữ liệu duy nhất)**.

### 🔄 Cập nhật Tiến độ (Progress Update - Nov 24, 2025)

Chúng ta đã hoàn thành các bước quan trọng trong lộ trình chuyển đổi:

1.  **Booking System:** Đã tích hợp hoàn toàn vào Payload CMS (`Bookings` collection).
2.  **POS System:** Đã port thành công giao diện từ SmartMeal sang Next.js và kết nối API Payload.
3.  **Notification System:** Đã thay thế Firebase Cloud Functions bằng **Payload Jobs Queue** để gửi email (Order Confirmation, Low Stock).
4.  **Inventory:** Đã triển khai logic trừ kho tự động (Hooks) trực tiếp trong Payload.

---

### 📊 Bảng so sánh giải pháp

| Tiêu chí                    | Giải pháp A: Hybrid (Giữ SmartMeal + Firebase)                                                  | Giải pháp B: Unified (Port sang Payload + Next.js)                            |
| :---------------------------- | :------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------ |
| **Cơ sở dữ liệu**   | **Phân mảnh:** 2 DB (Firestore cho POS, MongoDB cho Web). Cần viết tool sync phức tạp. | **Đồng nhất:** 1 DB (MongoDB) cho tất cả (Web, Booking, POS, Staff). |
| **Authentication**      | **Rối rắm:** Khách hàng login Web (Payload Auth), Staff login POS (Firebase Auth).       | **Thống nhất:** Dùng chung hệ thống User/Staff của Payload.         |
| **Tái sử dụng Code** | Tận dụng ngay 100% code SmartMeal.                                                               | Tận dụng 80% (UI Components), phải viết lại logic data fetching.           |
| **Bảo trì**           | Khó. Phải maintain 2 stack khác nhau (Vite vs Next.js).                                         | Dễ. Chỉ 1 codebase, 1 ngôn ngữ, 1 quy trình deploy.                        |
| **Offline Mode**        | **Tốt:** Firestore hỗ trợ offline cực mạnh.                                             | **Trung bình:** Cần tự implement caching (React Query / SW).           |

### 💡 Tại sao chọn Giải pháp B (Unified)?

1. **Dữ liệu Booking & Order cần liên thông:**

   * Khách đặt lịch trên Web (Next.js) -> Dữ liệu vào Payload.
   * Lễ tân Check-in (POS) -> Cần thấy ngay Booking đó.
   * Nếu dùng Firebase, bạn phải viết một "Sync Service" để đẩy Booking từ Payload sang Firebase. Khi Lễ tân sửa Order, lại phải đẩy ngược về Payload. **Rất dễ lỗi (Data inconsistency).**
2. **Payload CMS rất mạnh mẽ:**

   * Payload 3.0 (đang dùng trong `website-next`) hỗ trợ tốt việc xây dựng Custom Admin UI hoặc API cho POS.
   * Bạn có thể bê nguyên các Component React của SmartMeal (Dashboard, POS UI) vào trong Next.js (dưới dạng Client Components) và chỉ cần thay đổi phần "gọi API" (thay `firebase.collection('orders')` bằng `fetch('/api/orders')`).
3. **Tương lai mở rộng:**

   * Việc quản lý sản phẩm (Products) và Dịch vụ (Services) trên cùng một DB giúp việc làm báo cáo, kho hàng (Inventory) chính xác hơn.

### 🚀 Lộ trình thực hiện (Roadmap)

1. **Giữ lại UI (Frontend):** Copy các folder `components` từ SmartMeal (AdminDashboard, POS, Tables...) sang `website-next/components/admin`.
2. **Viết lại Data Hooks:**
   * Trong SmartMeal cũ: `useFirestore('orders')`
   * Trong Next.js mới: Viết hook `useOrders()` sử dụng SWR hoặc TanStack Query gọi vào API của Payload (`/api/orders`).
3. **Tắt Firebase:** Loại bỏ hoàn toàn phụ thuộc vào Firebase Auth và Firestore. Sử dụng Payload Auth.
4. **Xử lý Offline (Nếu cần thiết):** Với môi trường Spa có Wifi ổn định, Offline không quá quan trọng. Nếu cần, dùng `TanStack Query` với `Persist Query Client` để lưu cache xuống LocalStorage là đủ cho trường hợp rớt mạng tạm thời.

**Kết luận:** Hãy coi SmartMeal là một **"Kho giao diện" (UI Library)** tuyệt vời để lắp ghép vào backend PayloadCMS, thay vì coi nó là một hệ thống chạy độc lập.

---

## 2. Phân Tích Chuyên Sâu (Deep Dive Analysis) Từng Tính Năng

Dưới đây là bản phân tích chi tiết cho từng tính năng cốt lõi, so sánh giữa việc giữ lại SmartMeal (Firebase) và chuyển đổi sang Payload CMS + Next.js (Unified).

### 1. POS (Point of Sale) & Offline Mode

Đây là "trái tim" của vận hành tại quầy.

| Đặc điểm              | SmartMeal (Firebase)                                                                            | Payload CMS + Next.js (Unified)                                                                                | Đánh giá & Giải pháp                                                                                                                                                                                                                                                               |
| :------------------------ | :---------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Giao diện (UI)** | Đã có sẵn (React). Tối ưu cho thao tác nhanh.                                            | **Tái sử dụng 90%**. Copy components từ SmartMeal sang Next.js (Client Components).                  | **Hòa**. UI không phải vấn đề lớn.                                                                                                                                                                                                                                         |
| **Xử lý Data**    | Gọi trực tiếp Firestore SDK (`db.collection('orders').add()`).                             | Gọi API (`fetch('/api/orders')`).                                                                           | **Payload sạch hơn**. Logic validate nằm ở Server (Payload), an toàn hơn Client.                                                                                                                                                                                            |
| **Offline Mode**    | **Cực mạnh**. Firestore tự động cache, tự động sync khi có mạng. Code rất ít. | **Phức tạp**. Phải tự build cơ chế sync (dùng `TanStack Query` + `IndexedDB` hoặc `RxDB`). | **Firebase thắng tuyệt đối về Offline**. `<br>`👉 **Giải pháp cho Payload:** Với Spa có Wifi ổn định, ta không cần "Offline 100%". Chỉ cần "Resilient Mode" (chịu lỗi khi rớt mạng 5-10p). Dùng `TanStack Query` với `persist-client` là đủ. |

### 2. NFC Management (Thẻ thành viên/Check-in)

Tính năng dùng thẻ từ để check-in hoặc thanh toán ví trả trước.

| Đặc điểm             | SmartMeal (Firebase)                                           | Payload CMS + Next.js (Unified)                                       | Đánh giá & Giải pháp                                                                                              |
| :----------------------- | :------------------------------------------------------------- | :-------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------- |
| **Đọc/Ghi thẻ** | Dùng WebNFC API (Client-side). Logic nằm ở React Component. | Dùng WebNFC API (Client-side). Logic y hệt, copy sang được ngay. | **Hòa**. Vì WebNFC chạy trên trình duyệt, không phụ thuộc Backend.                                      |
| **Mapping Data**   | Map `CardID` -> `Student` trong Firestore.                 | Map `CardID` -> `Customer` trong MongoDB (Payload).               | **Payload tốt hơn**. Dễ dàng join data để xem lịch sử điều trị, công nợ của khách khi quẹt thẻ. |

### 3. PWA (Progressive Web App) - Advanced Features

**Tham khảo:** [What PWA Can Do](https://whatpwacando.today/)

Chúng ta sẽ nâng cấp PWA từ mức cơ bản (Offline) lên mức nâng cao (App-like Experience).

| Tính năng | Mô tả | Triển khai (Next.js 16) |
| :--- | :--- | :--- |
| **Install Prompt** | Tùy chỉnh giao diện cài đặt App thay vì popup mặc định của trình duyệt. | Capture event `beforeinstallprompt` và hiển thị nút "Install App" trong Menu. |
| **App Shortcuts** | Menu nhanh khi nhấn giữ icon App (Ví dụ: "New Booking", "Check-in"). | Config `shortcuts` trong `app/manifest.ts`. |
| **App Badging** | Hiển thị số thông báo chưa đọc trên icon App (chấm đỏ). | Dùng `navigator.setAppBadge(count)` trong Service Worker. |
| **Share Target** | Cho phép chia sẻ ảnh/file từ App khác vào IVY Spa (Ví dụ: Chụp ảnh hóa đơn). | Config `share_target` trong Manifest và xử lý POST request. |

### 4. Push Notification (Modular System)

Nâng cấp từ hệ thống Email Notification hiện tại lên **Modular Notification System** đa kênh.

**Mô hình:**
`Event` (Booking Created) -> `Notification Service` -> `Channel Dispatcher` (Email/Push/SMS) -> `User`

| Đặc điểm | SmartMeal (Firebase) | Payload CMS + Next.js (Unified) | Đánh giá & Giải pháp |
| :--- | :--- | :--- | :--- |
| **Hạ tầng** | Firebase Cloud Messaging (FCM). | **Web Push Protocol (VAPID)**. Không phụ thuộc Firebase. | **Web Push thắng**. Chuẩn web native, không cần config Firebase phức tạp. Dùng thư viện `web-push` trong Payload. |
| **Targeting** | Gửi theo Topic hoặc Token. | **Granular Targeting**. Gửi theo User ID, Role (Staff/Admin), Group (VIP). | **Payload thắng**. Dữ liệu User nằm ngay trong DB, dễ dàng query để gửi đúng người. |
| **Quản lý** | Console Firebase rời rạc. | **Admin UI tích hợp**. Xem lịch sử gửi, trạng thái gửi ngay trong Payload Admin. | **Payload thắng**. Trải nghiệm quản trị liền mạch. |

### 5. Packages & Memberships (Liệu trình/Gói thẻ)

Quản lý thẻ liệu trình (mua 10 buổi tặng 2) hoặc thẻ tiền (Prepaid).

| Đặc điểm               | SmartMeal (Firebase)                                                                               | Payload CMS + Next.js (Unified)                                | Đánh giá & Giải pháp                                                                                                                                                   |
| :------------------------- | :------------------------------------------------------------------------------------------------- | :------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Logic trừ tiền** | Logic trừ tiền nằm ở Client (nguy hiểm nếu hack client). Hoặc Cloud Functions (khó debug). | Logic nằm trong**Payload Hooks** hoặc Custom Endpoint. | **Payload thắng**. An toàn hơn. Khi tạo `Order` dùng thẻ liệu trình, Payload sẽ tự tính toán và trừ buổi trong DB, Client không can thiệp được. |
| **Data Model**       | Collection `packages`.                                                                           | Collection `PurchasedPackages` (link tới User & Service).   | **Payload thắng**. Dễ dàng query báo cáo: "Tháng này nợ khách bao nhiêu buổi chưa làm?".                                                                 |

### 6. User Management (Phân quyền Staff/Customer)

| Đặc điểm   | SmartMeal (Firebase)                                       | Payload CMS + Next.js (Unified)                          | Đánh giá & Giải pháp                                                                                                                                          |
| :------------- | :--------------------------------------------------------- | :------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Auth** | Firebase Auth. Tốt nhưng tách biệt data user và auth. | **Payload Auth**. User chính là một Collection. | **Payload thắng**. Bạn có thể thêm field `salary`, `commission_rate`, `branch_id` trực tiếp vào User. Quản lý nhân viên tập trung 1 chỗ. |
| **Role** | Custom Claims trong Firebase Token.                        | Access Control của Payload (cực mạnh).                | **Payload thắng**. Config quyền truy cập (Field-level security) bằng code TypeScript rất trực quan.                                                    |

### 7. Các tính năng mở rộng khác (Full List)

Dựa trên SmartMeal và nhu cầu Spa, đây là các tính năng cần có:

1. **Inventory (Kho hàng):**
   * *SmartMeal:* Có quản lý Menu Item.
   * *Cần thêm:* Quản lý nguyên vật liệu tiêu hao (Consumables). Ví dụ: Làm 1 mặt nạ -> trừ 10g bột. Payload làm việc này qua Hooks rất tốt.
2. **Multi-branch (Đa chi nhánh):**
   * *SmartMeal:* Đã có cấu trúc `Location -> Zone`.
   * *Payload:* Thêm field `location` vào tất cả Collections. Dùng `baseListFilter` của Payload để Staff chi nhánh nào chỉ thấy data chi nhánh đó.
3. **Commission (Hoa hồng nhân viên):**
   * *SmartMeal:* Có Affiliate system.
   * *Adapt:* Chuyển logic Affiliate thành logic tính hoa hồng cho KTV/Bác sĩ theo % dịch vụ.
4. **Reports (Báo cáo):**
   * *SmartMeal:* Có Dashboard chart.
   * *Payload:* Cần viết API Aggregation (MongoDB pipeline) để tính doanh thu, sau đó vẽ lại bằng Chart.js/Recharts trên Next.js.

### 🏁 TỔNG KẾT & KHUYẾN NGHỊ CHIẾN LƯỢC

**Đừng dùng lại Firebase làm Database chính.** Cái giá phải trả cho việc đồng bộ dữ liệu giữa 2 hệ thống (Firebase <-> Payload) sẽ đắt hơn nhiều so với việc port code React từ SmartMeal sang Next.js.

**Chiến lược "Bình mới Rượu cũ":**

1. **Backend:** Dùng 100% Payload CMS (MongoDB).
2. **Frontend (POS/Admin):**
   * Copy folder [components](vscode-file://vscode-app/c:/Users/IT365/AppData/Local/Programs/Microsoft%20VS%20Code/resources/app/out/vs/code/electron-browser/workbench/workbench.html) của SmartMeal.
   * Sửa lại phần gọi dữ liệu: Thay vì `useFirestore`, hãy viết `useSWR` gọi vào Payload API.
   * Giữ nguyên logic UI/UX (cách chia bàn, cách chọn món/dịch vụ).
3. **Offline:** Chấp nhận hy sinh tính năng "Offline 100%" của Firebase. Thay vào đó dùng cơ chế "Optimistic UI" (hiện kết quả ngay lập tức, sync sau) của `TanStack Query`.

---

## 3. Phân Tích Bổ Sung Các Tính Năng Quan Trọng

### 8. Multi-branch Management (Quản lý Đa chi nhánh)

SmartMeal có cấu trúc `Location -> Zone -> Table`. Đây là mô hình hoàn hảo để map sang Spa.

| Đặc điểm             | SmartMeal (Firebase)                                               | Payload CMS + Next.js (Unified)                                                                        | Chiến lược Migration                                                                                                          |
| :----------------------- | :----------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------- |
| **Cấu trúc**     | `Location` (Canteen) -> `Zone` (Khu vực) -> `Table` (Bàn). | `Location` (Chi nhánh) -> `RoomType` (Loại phòng: VIP, Thường) -> `Room` (Giường/Phòng). | **Map 1:1**. Rename `Table` thành `Bed/Room`. Thêm trạng thái `Status` cho Room (Trống, Đang làm, Dọn dẹp). |
| **Data Isolation** | Filter theo `locationId` ở Client.                              | **Payload Access Control**. User thuộc Branch A chỉ query được data Branch A.               | **Payload thắng**. Bảo mật hơn, tránh lộ data doanh thu giữa các chi nhánh.                                       |

### 9. Customer CRM & Beauty Journey (Hồ sơ khách hàng)

Nâng cấp từ `Student` (SmartMeal) lên `Customer 360`.

| Đặc điểm           | SmartMeal (Firebase)              | Payload CMS + Next.js (Unified)                                                                                            | Chiến lược Migration                                                                            |
| :--------------------- | :-------------------------------- | :------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------- |
| **Profile**      | `Student` (Tên, Lớp, CardID). | `Users` (Role: Customer). Thêm fields: `skinType`, `allergies`, `referralSource`.                                 | **Mở rộng Collection Users**.                                                              |
| **Lịch sử**    | `OrderHistory`.                 | **BeautyJourney Collection**. Lưu ảnh Before/After, ghi chú điều trị theo từng buổi.                         | **Tính năng mới**. Tạo Collection `BeautyJourneys` link với `Users` và `Orders`. |
| **Tương tác** | Không có.                       | **Timeline View**. Hiển thị dòng thời gian: Đặt lịch -> Check-in -> Làm dịch vụ -> Mua thuốc -> Feedback. | **UI mới**. Cần build component `Timeline` trong Admin Dashboard.                        |

### 10. Staff App / Therapist View (Ứng dụng cho KTV)

Tương đương với "Kitchen Display System" (Màn hình bếp) trong SmartMeal.

| Đặc điểm          | SmartMeal (Firebase)                            | Payload CMS + Next.js (Unified)                                                                     | Chiến lược Migration                                                                                         |
| :-------------------- | :---------------------------------------------- | :-------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| **Chức năng** | Bếp nhìn thấy món cần nấu -> Bấm "Xong". | KTV nhìn thấy khách cần làm -> Bấm "Bắt đầu" -> "Kết thúc".                              | **Adapt UI**. Lấy giao diện `KitchenView` của SmartMeal, đổi "Món ăn" thành "Dịch vụ".        |
| **Real-time**   | Firestore listener (nhảy số ngay lập tức).  | **Polling / SSE**. KTV không cần realtime từng mili-giây. Auto-refresh mỗi 30s là đủ. | **Đơn giản hóa**. Không cần Socket.io phức tạp. Dùng `useSWR` với `refreshInterval: 30000`. |
| **KPI**         | Không có.                                     | Tính lương tua/hoa hồng ngay khi bấm "Kết thúc".                                             | **Payload Hooks**. Logic tính lương nằm ở Server.                                                    |

### 11. Inventory & Consumables (Kho & Tiêu hao)

Tính năng quản lý kho nâng cao cho Spa.

| Đặc điểm         | SmartMeal (Firebase)       | Payload CMS + Next.js (Unified)                                                                      | Chiến lược Migration                                                                                                                |
| :------------------- | :------------------------- | :--------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| **Sản phẩm** | `Menu Item` (Bán ra).   | `Products` (Bán lẻ) & `Consumables` (Nguyên liệu: Bông, Cồn, Serum).                       | **Tách 2 Collections**.                                                                                                         |
| **Trừ kho**   | Trừ trực tiếp khi bán. | **Công thức (Recipe)**. Dịch vụ "Trị mụn" = 1 mặt nạ + 5ml Serum + 2 bông tẩy trang. | **Logic mới**. Khi `Order` hoàn thành -> Trigger trừ kho `Consumables` dựa trên định mức (BOM - Bill of Materials). |

### 12. Loyalty & Affiliate (Tích điểm & Giới thiệu)

SmartMeal đã có Affiliate System rất mạnh, cần tận dụng.

| Đặc điểm           | SmartMeal (Firebase)              | Payload CMS + Next.js (Unified)                                                | Chiến lược Migration                                                                                                                           |
| :--------------------- | :-------------------------------- | :----------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Cơ chế**     | Đa cấp (Multi-level) hoa hồng. | **Đơn giản hóa**. Giới thiệu bạn bè -> Tặng điểm/Voucher.     | **Reuse Logic**. Tận dụng logic tính toán cây nhị phân/hoa hồng của SmartMeal nhưng áp dụng cho `Points` thay vì tiền mặt. |
| **Tích điểm** | Không có.                       | **Loyalty Points**. 100k = 1 điểm. Hạng thẻ (Silver, Gold, Diamond). | **Payload Hooks**. `afterChange` Order -> Cộng điểm vào User -> Check hạng thẻ -> Auto upgrade.                                     |

### 13. Digital Consent Forms (Ký cam kết điện tử)

Tính năng bắt buộc cho Medical Spa (Tiêm, Laser).

| Đặc điểm           | SmartMeal (Firebase) | Payload CMS + Next.js (Unified)                                                                          | Chiến lược Migration                                                     |
| :--------------------- | :------------------- | :------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| **Hiện trạng** | Không có.          | **Canvas Signature**. Khách ký trên iPad -> Lưu thành ảnh base64/PNG -> Attach vào Booking. | **UI mới**. Cần build component `SignaturePad`.                   |
| **Lưu trữ**    | N/A.                 | **Media Collection**. Lưu file ảnh chữ ký, set quyền `read: admin` (bảo mật y tế).       | **Secure Storage**. Đảm bảo ảnh chữ ký không public ra ngoài. |

### 14. Reporting & Analytics (Báo cáo quản trị)

| Đặc điểm         | SmartMeal (Firebase)                                                 | Payload CMS + Next.js (Unified)                                                       | Chiến lược Migration                                                                                                                  |
| :------------------- | :------------------------------------------------------------------- | :------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------- |
| **Xử lý**    | Client tải toàn bộ data về rồi tính toán (Nặng máy client). | **Server Aggregation**. MongoDB tính toán xong chỉ trả về số liệu tổng. | **Tối ưu**. Viết các Endpoint `/api/reports/revenue`, `/api/reports/staff-performance` dùng MongoDB Aggregation Pipeline. |
| **Biểu đồ** | Recharts (React).                                                    | **Recharts**. Tái sử dụng 100% component biểu đồ của SmartMeal.          | **Reuse UI**. Chỉ thay nguồn dữ liệu đầu vào.                                                                               |

---

## 4. Tổng Hợp Danh Sách Tính Năng Cần Triển Khai (Feature Checklist)

Dựa trên phân tích, đây là danh sách các module cần xây dựng trong `website-next`:

1. **Core Operations:**

   * [ ] **Booking Engine:** Flow đặt lịch, check slot trống.
   * [ ] **POS Interface:** Màn hình bán hàng, check-in, thanh toán (Port từ SmartMeal).
   * [ ] **Staff App:** Màn hình nhận việc cho KTV.
2. **CRM & Loyalty:**

   * [ ] **Customer 360:** Hồ sơ khách, lịch sử điều trị, ảnh Before/After.
   * [ ] **Membership:** Hạng thẻ, tích điểm, ví trả trước.
   * [ ] **Affiliate:** Mã giới thiệu, hoa hồng.
3. **Resource Management:**

   * [ ] **Multi-branch:** Quản lý phòng/giường, điều chuyển nhân sự.
   * [ ] **Inventory:** Kho bán lẻ & Kho tiêu hao (định mức).
   * [ ] **Roster:** Xếp lịch làm việc nhân viên.
4. **Compliance:**

   * [ ] **Consent Forms:** Ký điện tử, lưu trữ hồ sơ y tế.
