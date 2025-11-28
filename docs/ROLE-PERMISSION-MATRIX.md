# 🛡️ ROLE & PERMISSION MATRIX - IVY SPA MANAGEMENT SYSTEM

**Date:** November 25, 2025
**Status:** Strategic Analysis & Implementation Guide
**Architecture:** Modular Monolith (Payload CMS + Next.js)

---

## 1. 👥 USER PERSONAS & ROLES (ĐỐI TƯỢNG & VAI TRÒ)

Hệ thống được thiết kế theo mô hình **Multi-Branch (Đa chi nhánh)**, phân cấp quyền hạn rõ ràng từ quản lý tập trung đến vận hành chi nhánh.

### 1.1. Super Manager (Admin / Owner)
*   **Đặc điểm:** Chủ doanh nghiệp hoặc Giám đốc điều hành. Có quyền lực tối cao.
*   **Mục tiêu:** Nắm bắt tình hình kinh doanh toàn chuỗi, ra quyết định chiến lược, kiểm soát tài chính và gian lận.
*   **Nỗi đau (Pain points):** Khó quản lý tồn kho chéo giữa các chi nhánh, số liệu báo cáo không đồng nhất, thất thoát doanh thu.
*   **Phạm vi:** **Global** (Toàn bộ hệ thống).

### 1.2. Branch Manager (Quản lý Chi nhánh)
*   **Đặc điểm:** Người đứng đầu một chi nhánh cụ thể (VD: Chi nhánh Quận 3).
*   **Mục tiêu:** Tối ưu doanh thu chi nhánh, quản lý nhân sự, đảm bảo chất lượng dịch vụ, quản lý kho tại chi nhánh.
*   **Nỗi đau:** Thiếu hàng cục bộ, nhân viên đi trễ về sớm, khách phàn nàn.
*   **Phạm vi:** **Local** (Chỉ dữ liệu thuộc chi nhánh mình quản lý).

### 1.3. Receptionist / Cashier (Lễ tân / Thu ngân)
*   **Đặc điểm:** Người tiếp xúc đầu tiên với khách hàng. Sử dụng hệ thống nhiều nhất (8h/ngày).
*   **Mục tiêu:** Check-in/out nhanh, tư vấn dịch vụ, thu tiền chính xác, xếp lịch cho KTV.
*   **Nỗi đau:** Hệ thống chậm, thao tác phức tạp khi khách đông, sai sót khi tính tiền/khuyến mãi.
*   **Phạm vi:** **Operational** (Thao tác bán hàng, đặt lịch).

### 1.4. Therapist / Staff (Kỹ thuật viên)
*   **Đặc điểm:** Người trực tiếp thực hiện dịch vụ (Facial, Body). Ít sử dụng máy tính.
*   **Mục tiêu:** Xem lịch làm việc, biết khách hàng là ai, xem hoa hồng.
*   **Phạm vi:** **Personal** (Chỉ xem dữ liệu của bản thân).

### 1.5. Doctor (Bác sĩ)
*   **Đặc điểm:** Chuyên gia y tế, chịu trách nhiệm chuyên môn cao nhất.
*   **Mục tiêu:** Xem hồ sơ bệnh án đầy đủ, chỉ định điều trị (Prescribe), theo dõi tiến triển lâm sàng.
*   **Phạm vi:** **Medical** (Truy cập sâu vào dữ liệu y tế/điều trị).

### 1.6. Nurse (Y tá / Điều dưỡng)
*   **Đặc điểm:** Hỗ trợ bác sĩ, thực hiện y lệnh và chăm sóc sau điều trị.
*   **Mục tiêu:** Thực hiện đúng quy trình y khoa, ghi chép hồ sơ chăm sóc.
*   **Phạm vi:** **Medical Support** (Hỗ trợ bác sĩ, xem hồ sơ y tế).

---

## 2. 🏗️ FUNCTIONAL MODULES & CRUD OBJECTS (ĐỐI TƯỢNG QUẢN LÝ)

### 2.1. CRM (Customer Relationship Management)
*   **Đối tượng:** `Customer`, `BeautyJourney` (Liệu trình), `MembershipCard` (Thẻ thành viên).
*   **Đặc thù:** Dữ liệu khách hàng là tài sản chung (Global), nhưng lịch sử điều trị có thể gắn với chi nhánh.

### 2.2. HR & Schedule (Nhân sự & Lịch)
*   **Đối tượng:** `Staff`, `Roster` (Ca làm việc), `Commission` (Hoa hồng), `Payroll`.
*   **Đặc thù:** Phân ca linh hoạt, tính hoa hồng tự động theo % dịch vụ/sản phẩm.

### 2.3. Catalog Management (Dịch vụ & Sản phẩm)
*   **Đối tượng:** `Service`, `Product`, `Category`, `PriceList` (Bảng giá).
*   **Đặc thù:** Bảng giá có thể khác nhau tùy chi nhánh (Multi-price) hoặc áp dụng chung.

### 2.4. Sales & POS (Bán hàng)
*   **Đối tượng:** `Booking`, `Order`, `Invoice`, `Payment`.
*   **Đặc thù:** Thao tác nhanh, hỗ trợ Offline mode, tích hợp máy in/quét mã vạch.

### 2.5. Inventory (Kho hàng Đa chi nhánh)
*   **Đối tượng:** `InventoryItem` (Sản phẩm/Nguyên liệu), `StockLevel` (Tồn kho), `StockTransfer` (Chuyển kho), `Supplier`.
*   **Đặc thù:** Quản lý Lô (Batch), Hạn sử dụng (Expiry), Định mức tiêu hao (BOM - Bill of Materials).

### 2.6. Finance (Tài chính)
*   **Đối tượng:** `Expense` (Chi phí), `Revenue` (Doanh thu), `P&L` (Báo cáo Lãi/Lỗ).
*   **Đặc thù:** Tập trung dòng tiền, phân loại chi phí (Cost Center).

### 2.7. Facility & Assets (Cơ sở vật chất)
*   **Đối tượng:** `Branch` (Chi nhánh), `RoomType` (Loại phòng - VIP/Standard), `Room` (Phòng), `Bed/Chair` (Giường/Ghế).
*   **Đặc thù:** Quản lý trạng thái phòng (Sẵn sàng/Đang dọn/Bảo trì) để tối ưu xếp lịch.

---

## 3. 📊 HIGH-LEVEL PERMISSION SUMMARY (TỔNG QUAN)

| Role | Scope | Key Responsibilities | Data Access Level |
| :--- | :--- | :--- | :--- |
| **Super Manager** | Global | Strategic Decision, Finance, System Config | **All Data** (All Branches) |
| **Branch Manager** | Local | Branch Ops, Staff, Inventory, Local Finance | **Branch Data** (Own Branch Only) |
| **Receptionist** | Operational | Booking, POS, Customer Service, Cash | **Branch Data** (Operational View) |
| **Doctor** | Medical | Diagnosis, Prescription, Treatment Plan | **Medical Data** (Deep), Patient Info |
| **Nurse** | Medical Support | Care, Vitals, Treatment Execution | **Medical Data** (Support), Patient Info |
| **Therapist** | Personal | Service Execution, Schedule | **Personal Data** (My Schedule/Commission) |

---

## 4. 🔬 DETAILED CRUD & ACTION MATRIX (CHI TIẾT PHÂN QUYỀN)

> **Implementation Note:**
> *   **Source of Truth:** `lib/access.ts` (Backend Access Control Logic).
> *   **Status:** ✅ = Implemented & Verified, ⏳ = Planned/Pending UI.
> *   **Test Script:** `src/scripts/test-access-control.ts` (Planned).

### 4.1. CRM & Customer 360 (Quản lý Khách hàng)

| Feature | Action | Super Mgr | Branch Mgr | Receptionist | Doctor | Nurse | Therapist | Status | Implementation Note |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Customer Profile** | Create New | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | `Users.create` (Public/Staff) |
| | View Basic Info | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | `canReadUsers` |
| | **View Contact (Phone/Email)** | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | `canReadUsers` (Field Level) |
| | Edit Profile | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | `isSelfOrAdmin` |
| | Delete Profile | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | `isAdmin` |
| **Medical Record** | View History | ✅ | ✅ | ✅ | ✅ | ✅ | ⚠️ | ✅ | `TreatmentRecords.read` |
| | **Create Diagnosis** | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ⏳ | UI Pending |
| | **Prescribe (Rx)** | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ⏳ | UI Pending |
| | Update Treatment Notes | ❌ | ❌ | ❌ | ✅ | ✅ | ⚠️ | ✅ | `TreatmentRecords.update` |
| | View Photos (Before/After) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | `Media.read` |
| **Consents** | View Signed Forms | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | `SignedConsents.read` |
| | Create/Sign Request | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | `SignedConsents.create` |

### 4.2. Booking & Scheduling (Đặt lịch)

| Feature | Action | Super Mgr | Branch Mgr | Receptionist | Doctor | Nurse | Therapist | Status | Implementation Note |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Calendar** | View All Branches | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | `hasLocationAccess` |
| | View Own Branch | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | `hasLocationAccess` |
| | View Personal Schedule | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | `isSelfOrHasLocationAccess` |
| **Booking** | Create Booking | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | `Bookings.create` |
| | Edit Time/Service | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | `Bookings.update` |
| | Cancel Booking | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | `Bookings.update` |
| | Assign Staff | ✅ | ✅ | ✅ | ⚠️ | ❌ | ❌ | ✅ | `Bookings.update` |

### 4.3. Sales & POS (Bán hàng)

| Feature | Action | Super Mgr | Branch Mgr | Receptionist | Doctor | Nurse | Therapist | Status | Implementation Note |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Order** | Create Order | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | `Orders.create` |
| | Apply Discount (Standard) | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | `Coupons` relation |
| | **Apply Custom Discount** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ⏳ | Logic Pending |
| | Void/Refund Order | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ⏳ | Logic Pending |
| **Payment** | Process Payment | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | `Orders.create` |
| | View Daily Revenue | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | `canReadOrders` |

### 4.4. Inventory & Supply Chain (Kho)

| Feature | Action | Super Mgr | Branch Mgr | Receptionist | Doctor | Nurse | Therapist | Status | Implementation Note |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Stock** | View Stock Level | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | `StockLevels.read` |
| | **Adjust Stock (Audit)** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | `StockMovements.create` |
| **Import** | Create Request | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ⏳ | `PurchaseRequests` (Pending) |
| | **Approve Request** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ⏳ | Logic Pending |
| | Receive Goods (GR) | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ⏳ | Logic Pending |

### 4.5. HR & System (Hệ thống)

| Feature | Action | Super Mgr | Branch Mgr | Receptionist | Doctor | Nurse | Therapist | Status | Implementation Note |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Staff** | View Staff List | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | `Staff.read` |
| | Edit Staff Profile | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | `Staff.update` |
| | View Salaries/Comm. | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ⏳ | `Payroll` (Pending) |
| **Settings** | Configure Services | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | `Services.update` |
| | Configure Prices | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | `Services.update` |
| | Manage Users/Roles | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | `Users.update` |

### 4.6. Marketing & Loyalty (Khuyến mãi & CSKH)

| Feature | Action | Super Mgr | Branch Mgr | Receptionist | Doctor | Nurse | Therapist | Notes |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Coupons** | Create Campaign | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | Global strategy |
| | Distribute/Issue | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | Send to customer |
| | Apply to Order | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | Validation required |
| **Gift Cards** | Issue/Sell Card | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | Sell as product |
| | Check Balance | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | |
| | **Void/Cancel Card** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | Fraud prevention |

### 4.7. Enterprise Management (SOP, KPI, OKR) - Future Roadmap

| Feature | Action | Super Mgr | Branch Mgr | Receptionist | Doctor | Nurse | Therapist | Notes |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **SOP** | Define Process | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | Standard Operating Procedures |
| | View SOPs | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | Read-only access |
| | **Audit Compliance** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | Check if staff follows SOP |
| **KPI / OKR** | Set Goals | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | Branch Mgr sets for staff |
| | View Own Performance | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | Real-time tracking |
| | View Team Performance | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | Management view |

### 4.8. Notification System

| Feature | Action | Super Mgr | Branch Mgr | Receptionist | Doctor | Nurse | Therapist | Notes |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Alerts** | System Alerts | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | Server, Inventory Low |
| | Business Alerts | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | New Booking, Schedule Change |
| | **Broadcast Msg** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | Send announcement to staff |

### 4.9. Facility & Asset Management (Cơ sở vật chất)

| Feature | Action | Super Mgr | Branch Mgr | Receptionist | Doctor | Nurse | Therapist | Notes |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Branch** | Create/Edit Branch | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | Global Admin only |
| | View Details | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | Address, Phone |
| **Room/Bed** | Define Room Types | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | VIP, Standard |
| | Manage Rooms | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | Add/Remove rooms |
| | **Update Status** | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | Active/Cleaning/Maintenance |
| **Assets** | Track Devices | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | Laser machine location |

### 4.10. Advanced Membership & Packages (Hội viên & Gói)

| Feature | Action | Super Mgr | Branch Mgr | Receptionist | Doctor | Nurse | Therapist | Notes |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Membership** | Define Tiers | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | Silver, Gold rules |
| | Upgrade Member | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | Based on spending |
| **Packages** | Create Bundles | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | 10 Sessions + 2 Free |
| | Sell Package | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | |
| | **Cross-Branch Use** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | Use package at any branch |
| | **Transfer Value** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | Move credit to another user |

---

## 5. ⚙️ PERMISSION SETTINGS & CONFIGURATION (CẤU HÌNH PHÂN QUYỀN)

### 5.1. Architecture Implementation
Hệ thống phân quyền được cài đặt ở 3 lớp bảo vệ (Defense in Depth):

1.  **UI Layer (Frontend):**
    *   Ẩn/Hiện menu và nút bấm dựa trên `session.user.role`.
    *   Ví dụ: Nút "Delete" bị ẩn với Receptionist.
    *   *Component:* `ProtectedLink`, `RoleBasedGuard`.

2.  **Data Layer (Payload CMS Access Control):**
    *   Kiểm soát truy cập dữ liệu tại cấp độ Collection.
    *   Ví dụ: `Users` collection chỉ cho phép `read` nếu `role === 'admin'` hoặc `id === user.id`.
    *   *File:* `collections/Users.ts`, `collections/Bookings.ts`.

3.  **Business Logic Layer (API Routes):**
    *   Validate quyền trước khi thực hiện hành động nhạy cảm.
    *   Ví dụ: API `POST /api/inventory/adjust` kiểm tra user có phải Manager không.

### 5.2. Dynamic Role Configuration (Future Phase)
*Hiện tại (Phase 1):* Các quyền được **Hardcoded** trong code để đảm bảo an toàn và ổn định.
*Tương lai (Phase 2):* Xây dựng giao diện "Role Manager" trong Admin Panel:
*   Cho phép tạo Custom Role (VD: "Senior Therapist").
*   Gán quyền chi tiết (Checkbox matrix).

### 5.3. Security Rules (Quy tắc Bảo mật)
1.  **Principle of Least Privilege:** Chỉ cấp quyền tối thiểu cần thiết để làm việc.
2.  **Separation of Duties:** Người tạo phiếu chi không được là người duyệt phiếu chi.
3.  **Audit Logging:** Mọi hành động nhạy cảm (Xóa, Sửa giá, Chỉnh kho) đều được ghi log (Who, When, What).

### 5.4. UI/UX Consistency Strategy (Chiến lược Nhất quán Giao diện)
*   **Unified Interface (Giao diện Thống nhất):** Sử dụng chung một bộ UI Components cho tất cả các roles. Không xây dựng giao diện riêng biệt hoàn toàn trừ khi quy trình nghiệp vụ khác biệt hoàn toàn (VD: POS vs Admin).
*   **Adaptive Visibility (Hiển thị Thích ứng):** Thay vì tạo trang riêng cho từng role, sử dụng logic "Ẩn/Hiện" (Show/Hide) trên cùng một trang.
    *   *Ví dụ:* Trang "Customer Profile" giống nhau 90% giữa Doctor và Receptionist. Chỉ khác là Doctor thấy tab "Medical Record" còn Receptionist thì không.
*   **Benefit:** Giảm chi phí đào tạo (Training cost), nhân viên dễ dàng luân chuyển vị trí hoặc hỗ trợ nhau. Tái sử dụng code (DRY principle) và giảm lỗi khi bảo trì.

---

## 6. 🔄 INVENTORY WORKFLOW (QUẢN LÝ TỒN KHO ĐA CHI NHÁNH)

### 6.1. Các đối tượng tồn kho chính
1.  **Retail Product:** Sản phẩm bán lẻ (VD: Kem dưỡng, Serum). Trừ kho khi bán qua POS.
2.  **Consumable (Nguyên liệu):** Vật tư tiêu hao (VD: Bông tẩy trang, Tinh dầu). Trừ kho khi thực hiện dịch vụ (Dựa trên định mức/BOM).
3.  **Asset (Tài sản):** Máy móc, thiết bị. Quản lý khấu hao, bảo trì.

### 6.2. Luồng công việc (Workflow)

#### A. Nhập hàng (Inbound)
1.  **Branch Manager** tạo `Purchase Request` (Yêu cầu mua hàng).
2.  **Super Manager** duyệt và tạo `Purchase Order` (PO) gửi nhà cung cấp.
3.  **Kho tổng/Chi nhánh** nhận hàng -> Tạo `Goods Receipt` (Phiếu nhập kho).
4.  Hệ thống tăng `StockLevel` tại kho tương ứng.

#### B. Chuyển kho (Internal Transfer)
1.  **Chi nhánh A** (Thiếu hàng) tạo `Transfer Request`.
2.  **Chi nhánh B** (Hoặc Kho tổng) duyệt yêu cầu.
3.  **Chi nhánh B** tạo `Goods Issue` (Xuất kho chuyển đi) -> Hàng vào trạng thái `In-Transit`.
4.  **Chi nhánh A** nhận hàng -> Tạo `Goods Receipt` -> Hàng vào kho A.

#### C. Xuất kho & Tiêu hao (Outbound & Consumption)
1.  **Bán lẻ:** POS tạo Order -> Hệ thống tự động trừ kho `Retail Product`.
2.  **Dịch vụ:** KTV hoàn thành Booking -> Hệ thống tự động trừ `Consumable` dựa trên công thức (VD: 1 Facial = 5ml Serum + 1 Mặt nạ).
3.  **Kiểm kê:** Cuối tháng, Branch Manager thực hiện `Stock Take` (Kiểm kê thực tế) -> Hệ thống ghi nhận `Stock Adjustment` (Điều chỉnh chênh lệch).

---

## 7. 💰 FINANCIAL WORKFLOW (BÁO CÁO TÀI CHÍNH TẬP TRUNG)

### 7.1. Ghi nhận giao dịch (Transaction Recording)
*   Mọi giao dịch (Thu/Chi) đều được gắn thẻ:
    *   **Branch ID:** Chi nhánh nào?
    *   **Category:** Doanh thu dịch vụ, Bán lẻ, Chi phí lương, Chi phí mặt bằng...
    *   **Payment Method:** Tiền mặt, Chuyển khoản, Thẻ, Ví điện tử.

### 7.2. Quản lý Chi phí (Expense Management)
1.  **Petty Cash (Chi tiêu vặt):** Lễ tân tạo phiếu chi (Mua hoa, nước...) -> Branch Manager duyệt.
2.  **Operating Expense (Chi phí vận hành):** Branch Manager tạo phiếu (Điện, nước, Internet) -> Super Manager duyệt.
3.  **COGS (Giá vốn hàng bán):** Hệ thống tự tính dựa trên giá nhập kho (FIFO hoặc Bình quân gia quyền).

### 7.3. Dashboard Tổng hợp (Super Manager View)
*   **Real-time Revenue:** Biểu đồ doanh thu theo giờ/ngày của toàn hệ thống và từng chi nhánh.
*   **Cash Flow:** Dòng tiền vào/ra thực tế.
*   **Profit & Loss (P&L):** Doanh thu - (Giá vốn + Chi phí vận hành + Lương + Hoa hồng) = Lợi nhuận ròng.

### 7.4. Tùy chọn Lọc Báo cáo
*   **Time:** Hôm nay, Tuần này, Tháng này, Quý, Năm, Tùy chỉnh.
*   **Dimension:** Theo Chi nhánh, Theo Nhân viên, Theo Dịch vụ/Sản phẩm, Theo Nguồn khách (Marketing).

---

## 8. 🖥️ MAIN INTERFACES (GIAO DIỆN CHÍNH)

### 8.1. Super Manager Dashboard
*   **Overview:** Bản đồ các chi nhánh với chỉ số sức khỏe (Doanh thu, Khách đang phục vụ).
*   **Global Reports:** Báo cáo tài chính hợp nhất.
*   **Settings:** Cấu hình hệ thống, phân quyền, tạo chi nhánh mới.

### 8.2. Branch Manager Dashboard
*   **Branch Overview:** Doanh thu ngày, Lịch làm việc nhân viên, Cảnh báo tồn kho thấp.
*   **Approval Queue:** Danh sách cần duyệt (Nghỉ phép, Chi tiền, Nhập hàng).

### 8.3. POS Interface (Receptionist)
*   **Booking Calendar:** Lịch hẹn dạng Timeline.
*   **Quick Sale:** Màn hình bán hàng cảm ứng (Touch-friendly).
*   **Customer Check-in:** Quét QR/Tìm kiếm khách hàng.

### 8.4. Staff Portal (Mobile View)
*   **My Schedule:** Lịch làm việc cá nhân.
*   **My Commission:** Xem hoa hồng tạm tính.
*   **Service History:** Xem lịch sử khách hàng mình phục vụ.

---

## 9. 🔍 GAP ANALYSIS & CURRENT STATE (PHÂN TÍCH HIỆN TRẠNG - 11/2025)

### 9.1. Phân hệ Staff / Operational (Lễ tân & KTV)
*Route gốc:* `/dashboard`, `/pos`
*Layout:* `app/(staff)/layout.tsx`

| Page / Route | Chức năng | Hiện trạng Code (Logic) | So khớp Matrix (Yêu cầu) | Đánh giá & Rủi ro |
| :--- | :--- | :--- | :--- | :--- |
| **/dashboard** | Tổng quan ngày | `payload.find({ collection: 'bookings' })` lấy **TOÀN BỘ** booking trong ngày. | **Receptionist:** Chỉ thấy booking của chi nhánh mình.<br>**Therapist:** Chỉ thấy lịch của mình. | 🔴 **CRITICAL GAP:** Lộ dữ liệu chéo. Lễ tân Chi nhánh A đang thấy doanh thu/khách của Chi nhánh B do thiếu filter `where: { location: user.location }`. |
| **/dashboard/calendar** | Lịch hẹn | (Tương tự Dashboard) Fetch all bookings. | **Receptionist:** Xem lịch toàn chi nhánh.<br>**Therapist:** Xem lịch cá nhân. | 🔴 **GAP:** Cần bổ sung logic lọc theo `branch` cho Lễ tân và lọc theo `staff.id` cho KTV. |
| **/pos** | Bán hàng | Component `<SpaPOS />` load danh sách dịch vụ/sản phẩm. | **Receptionist:** Chỉ bán các dịch vụ/sản phẩm có sẵn tại kho chi nhánh. | ⚠️ **Risk:** Cần kiểm tra xem POS có lọc `StockLevel > 0` tại chi nhánh hiện tại không. Nếu không, sẽ bán âm kho hoặc bán hàng không có thực. |
| **/dashboard/revenue** | Doanh thu | Fetch `orders` collection. | **Receptionist:** Xem doanh thu cuối ngày của ca mình.<br>**Manager:** Xem doanh thu chi nhánh. | 🔴 **GAP:** Hiện tại đang tính tổng doanh thu toàn hệ thống (Global Revenue) thay vì Local Revenue. |
| **/dashboard/customers** | Khách hàng | Fetch `customers` collection. | **Global Access** (Theo Matrix, khách hàng là tài sản chung). | ✅ **Đúng.** Tuy nhiên cần ẩn các trường nhạy cảm (SĐT VIP) với nhân viên cấp thấp nếu cần. |

### 9.2. Phân hệ Admin (Super Manager & Branch Manager)
*Route gốc:* `/admin`
*Layout:* `app/(admin)/layout.tsx`

| Page / Route | Chức năng | Hiện trạng Code (Logic) | So khớp Matrix (Yêu cầu) | Đánh giá & Rủi ro |
| :--- | :--- | :--- | :--- | :--- |
| **/admin/users** | QL Nhân sự | `payload.find('users')` lấy toàn bộ user. | **Super Admin:** Full quyền.<br>**Branch Manager:** Chỉ thấy nhân viên thuộc chi nhánh mình. | ⚠️ **GAP:** Hiện tại `Branch Manager` không vào được trang này (do chặn ở Layout). Nếu mở quyền, họ sẽ thấy cả Super Admin và nhân viên chi nhánh khác. |
| **/admin/inventory** | QL Kho | `payload.find('stock-levels')` lấy toàn bộ kho. | **Super Admin:** Xem toàn bộ.<br>**Branch Manager:** Chỉ xem kho chi nhánh mình. | ⚠️ **GAP:** Cần bổ sung logic: Nếu là `Branch Manager`, tự động thêm filter `where: { branch: user.location }`. |
| **/admin/finance** | Tài chính | Tính toán Revenue/Expense toàn cục. | **Super Admin:** P&L toàn hệ thống.<br>**Branch Manager:** P&L chi nhánh. | ⚠️ **GAP:** Logic tính toán hiện tại đang hardcode lấy tất cả (`limit: 1000`). Cần tách luồng dữ liệu dựa trên Role. |
| **/admin/settings** | Cấu hình | UI tĩnh, chưa có logic. | **Super Admin:** Cấu hình hệ thống.<br>**Branch Manager:** Không có quyền hoặc chỉ xem. | ✅ **Tạm ổn** vì hiện tại chỉ Super Admin mới vào được. |

---

## 10. 🛠️ IMPLEMENTATION CHECKLIST (TODOS)

### 10.1. Data Scoping (Vá lỗ hổng dữ liệu)
- [ ] **Staff Dashboard (`app/(staff)/dashboard/page.tsx`):**
    - [ ] Lấy `session.user.location`.
    - [ ] Thêm filter `where: { location: { equals: userLocation } }` vào query `bookings` và `orders`.
- [ ] **Staff Calendar (`app/(staff)/dashboard/calendar/page.tsx`):**
    - [ ] Nếu role là `staff` (KTV), thêm filter `where: { staff: { equals: user.id } }`.
    - [ ] Nếu role là `receptionist`, thêm filter `where: { location: { equals: userLocation } }`.

### 10.2. Admin Access Control
- [ ] **Update Layout (`app/(admin)/layout.tsx`):**
    - [ ] Cho phép role `branch-manager` truy cập.
    - [ ] Ẩn link "Settings" đối với `branch-manager`.
- [ ] **Admin Pages Logic:**
    - [ ] **Users:** Nếu không phải `super-admin`, chỉ query users có `branch === user.location`.
    - [ ] **Inventory:** Nếu không phải `super-admin`, chỉ query stock-levels có `branch === user.location`.
    - [ ] **Finance:** Nếu không phải `super-admin`, chỉ tính toán orders/expenses thuộc `branch`.

### 10.3. Navigation & UX
- [ ] **Redirect Logic:**
    - [ ] Khi đăng nhập, nếu là `branch-manager` -> Redirect về `/admin/dashboard` (thay vì `/dashboard` của Staff).
- [ ] **POS Validation:**
    - [ ] Chặn bán hàng nếu `StockLevel` tại chi nhánh = 0 (đối với sản phẩm Retail).

---

## 11. 🚀 NEXT STEPS

1.  **Ưu tiên 1:** Fix lỗi lộ dữ liệu chéo tại **Staff Dashboard**.
2.  **Ưu tiên 2:** Mở quyền truy cập Admin cho **Branch Manager** và áp dụng filter theo chi nhánh.
3.  **Ưu tiên 3:** Hoàn thiện logic tính toán tài chính (P&L) theo từng chi nhánh.

---

## 12. 🧪 TESTING STRATEGY & CHECKLIST

### 12.1. Testing Checklist (Quy trình kiểm thử)

| Category | Test Case | Status | Tool/Method |
| :--- | :--- | :---: | :--- |
| **Backend Logic** | **Booking Creation:** Create booking -> Check DB -> Check Notifications | ✅ | `src/scripts/test-booking-flow.ts` |
| | **POS Order:** Create Order -> Check Stock Deduction | ✅ | `src/scripts/test-pos-flow.ts` |
| | **Inventory:** Create Product -> Link Inventory -> Add Stock | ✅ | `src/scripts/test-pos-flow.ts` |
| **Security (RBAC)** | **Data Isolation:** Staff A cannot see Staff B's bookings | ⏳ | Manual / Jest |
| | **Role Guard:** Receptionist cannot access Admin Settings | ⏳ | Manual / Jest |
| **Frontend UI** | **Booking Wizard:** Step-by-step flow works visually | ⏳ | Manual (Browser) |
| | **POS Interface:** Add to cart, Checkout, Print Invoice | ⏳ | Manual (Browser) |
| | **Mobile View:** Responsive layout on iPhone/Android | ⏳ | Chrome DevTools |

### 12.2. Unit Tests List (Implemented)

Các test case đã được triển khai dưới dạng **Integration Scripts** (chạy trực tiếp với Payload Local API):

1.  **Booking Flow (`src/scripts/test-booking-flow.ts`)**
    *   [x] `fetchServices`: Lấy danh sách dịch vụ từ CMS.
    *   [x] `fetchLocations`: Lấy danh sách chi nhánh.
    *   [x] `createCustomer`: Tạo khách hàng mới (Guest).
    *   [x] `createBooking`: Tạo booking với status `pending`.
    *   [x] `verifyNotifications`: Kiểm tra hooks gửi email/push.

2.  **POS & Inventory Flow (`src/scripts/test-pos-flow.ts`)**
    *   [x] `fetchProducts`: Lấy danh sách sản phẩm bán lẻ.
    *   [x] `ensureInventory`: Tự động tạo `InventoryItem` và `StockLevel` nếu thiếu.
    *   [x] `createOrder`: Tạo đơn hàng với status `completed`.
    *   [x] `verifyStockDeduction`: Kiểm tra tồn kho giảm đúng số lượng (VD: 100 -> 95).

### 12.3. Unit Tests Plan (Pending)

Kế hoạch kiểm thử cho các tính năng bảo mật và phân quyền (chưa có script tự động):

1.  **RBAC & Data Scoping (Priority High)**
    *   [ ] **Test Case:** `StaffDashboardQuery`
        *   *Input:* Login as Staff (Location A). Query all bookings.
        *   *Expected:* Only return bookings where `location == A`.
    *   [ ] **Test Case:** `AdminAccessControl`
        *   *Input:* Login as Branch Manager. Try to access `/admin/settings`.
        *   *Expected:* 403 Forbidden or Redirect.

2.  **Financial Integrity**
    *   [ ] **Test Case:** `RevenueCalculation`
        *   *Input:* Create 2 orders in Branch A ($100), 1 order in Branch B ($50).
        *   *Expected:* Branch A Revenue = $100, Branch B Revenue = $50. Global = $150.

3.  **Concurrency (Race Conditions)**
    *   [ ] **Test Case:** `DoubleBooking`
        *   *Input:* Two users book the same slot simultaneously.
        *   *Expected:* Only one succeeds, the other gets "Slot taken" error.
