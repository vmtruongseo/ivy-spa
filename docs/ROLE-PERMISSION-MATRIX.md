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
*   **Đặc điểm:** Người trực tiếp thực hiện dịch vụ. Ít sử dụng máy tính, chủ yếu dùng Mobile/Tablet.
*   **Mục tiêu:** Xem lịch làm việc, biết khách hàng là ai, xem hoa hồng (commission).
*   **Nỗi đau:** Không biết lịch hẹn thay đổi, tính sai hoa hồng.
*   **Phạm vi:** **Personal** (Chỉ xem dữ liệu của bản thân).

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

---

## 3. 📊 ROLE & PERMISSION MATRIX (MA TRẬN PHÂN QUYỀN)

| Feature / Module | Object | Super Manager | Branch Manager | Receptionist | Therapist |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **CRM** | Customer Profile | **Full Access** | View/Edit (Branch) | View/Edit (Basic) | View (Limited) |
| | Beauty Journey | **Full Access** | View/Edit | View/Update | View/Update |
| | Membership | Manage Tiers | View | View | - |
| **HR** | Staff Profile | **Full Access** | Manage (Branch) | View Contact | View Self |
| | Schedule/Roster | **Full Access** | Manage (Branch) | View | View Self |
| | Commission | Configure | View (Branch) | - | View Self |
| **Catalog** | Service/Product | **Manage** | View | View | View |
| | Pricing | **Manage** | View | View | - |
| **Sales/POS** | Booking | **Full Access** | Manage (Branch) | **Create/Edit** | View Assigned |
| | Order/Invoice | **Full Access** | Manage (Branch) | **Create/Pay** | - |
| | Discount/Promo | **Manage** | Apply (Limited) | Apply (Fixed) | - |
| **Inventory** | Stock Level | **Full Access** | Manage (Branch) | View | View |
| | Import/Export | **Full Access** | Approve/Execute | Request | Request |
| | Transfer | **Full Access** | Approve/Request | - | - |
| **Finance** | Revenue Report | **Full Access** | View (Branch) | View (Daily) | - |
| | Expense | **Manage** | Create/Approve | Create (Petty) | - |
| | P&L | **Full Access** | View (Branch) | - | - |

---

## 4. 🔄 INVENTORY WORKFLOW (QUẢN LÝ TỒN KHO ĐA CHI NHÁNH)

### 4.1. Các đối tượng tồn kho chính
1.  **Retail Product:** Sản phẩm bán lẻ (VD: Kem dưỡng, Serum). Trừ kho khi bán qua POS.
2.  **Consumable (Nguyên liệu):** Vật tư tiêu hao (VD: Bông tẩy trang, Tinh dầu). Trừ kho khi thực hiện dịch vụ (Dựa trên định mức/BOM).
3.  **Asset (Tài sản):** Máy móc, thiết bị. Quản lý khấu hao, bảo trì.

### 4.2. Luồng công việc (Workflow)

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

## 5. 💰 FINANCIAL WORKFLOW (BÁO CÁO TÀI CHÍNH TẬP TRUNG)

### 5.1. Ghi nhận giao dịch (Transaction Recording)
*   Mọi giao dịch (Thu/Chi) đều được gắn thẻ:
    *   **Branch ID:** Chi nhánh nào?
    *   **Category:** Doanh thu dịch vụ, Bán lẻ, Chi phí lương, Chi phí mặt bằng...
    *   **Payment Method:** Tiền mặt, Chuyển khoản, Thẻ, Ví điện tử.

### 5.2. Quản lý Chi phí (Expense Management)
1.  **Petty Cash (Chi tiêu vặt):** Lễ tân tạo phiếu chi (Mua hoa, nước...) -> Branch Manager duyệt.
2.  **Operating Expense (Chi phí vận hành):** Branch Manager tạo phiếu (Điện, nước, Internet) -> Super Manager duyệt.
3.  **COGS (Giá vốn hàng bán):** Hệ thống tự tính dựa trên giá nhập kho (FIFO hoặc Bình quân gia quyền).

### 5.3. Dashboard Tổng hợp (Super Manager View)
*   **Real-time Revenue:** Biểu đồ doanh thu theo giờ/ngày của toàn hệ thống và từng chi nhánh.
*   **Cash Flow:** Dòng tiền vào/ra thực tế.
*   **Profit & Loss (P&L):** Doanh thu - (Giá vốn + Chi phí vận hành + Lương + Hoa hồng) = Lợi nhuận ròng.

### 5.4. Tùy chọn Lọc Báo cáo
*   **Time:** Hôm nay, Tuần này, Tháng này, Quý, Năm, Tùy chỉnh.
*   **Dimension:** Theo Chi nhánh, Theo Nhân viên, Theo Dịch vụ/Sản phẩm, Theo Nguồn khách (Marketing).

---

## 6. 🖥️ MAIN INTERFACES (GIAO DIỆN CHÍNH)

### 6.1. Super Manager Dashboard
*   **Overview:** Bản đồ các chi nhánh với chỉ số sức khỏe (Doanh thu, Khách đang phục vụ).
*   **Global Reports:** Báo cáo tài chính hợp nhất.
*   **Settings:** Cấu hình hệ thống, phân quyền, tạo chi nhánh mới.

### 6.2. Branch Manager Dashboard
*   **Branch Overview:** Doanh thu ngày, Lịch làm việc nhân viên, Cảnh báo tồn kho thấp.
*   **Approval Queue:** Danh sách cần duyệt (Nghỉ phép, Chi tiền, Nhập hàng).

### 6.3. POS Interface (Receptionist)
*   **Booking Calendar:** Lịch hẹn dạng Timeline.
*   **Quick Sale:** Màn hình bán hàng cảm ứng (Touch-friendly).
*   **Customer Check-in:** Quét QR/Tìm kiếm khách hàng.

### 6.4. Staff Portal (Mobile View)
*   **My Schedule:** Lịch làm việc cá nhân.
*   **My Commission:** Xem hoa hồng tạm tính.
*   **Service History:** Xem lịch sử khách hàng mình phục vụ.
