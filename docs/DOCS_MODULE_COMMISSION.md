# MODULE DESIGN: COMMISSION SYSTEM (HOA HỒNG)

**Status:** Implemented
**Module:** HR / Finance
**Owner:** Admin/Manager

---

## 1. Overview (Tổng quan)

Hệ thống Commission tự động tính toán hoa hồng cho nhân viên dựa trên doanh thu dịch vụ và sản phẩm họ thực hiện. Đây là một phần của chi phí vận hành doanh nghiệp (Business Expense) và được chi trả trong kỳ lương (Payroll).

### Mục tiêu
- Tự động hóa việc tính hoa hồng ngay khi đơn hàng hoàn thành.
- Hỗ trợ nhiều mức hoa hồng khác nhau (theo cấp bậc, theo loại sản phẩm/dịch vụ).
- Minh bạch hóa thu nhập cho nhân viên.

---

## 2. Requirements (Yêu cầu)

### 2.1. Functional Requirements
1.  **Cấu hình tỷ lệ (Rate Configuration):**
    - Cấu hình % hoa hồng mặc định cho Dịch vụ vs Sản phẩm.
    - Cấu hình % hoa hồng riêng cho từng nhân viên (ghi đè mặc định).
    - Cấu hình % hoa hồng theo cấp bậc (Junior, Senior, Master).
2.  **Tính toán tự động (Auto Calculation):**
    - Khi Order chuyển sang trạng thái `completed`, hệ thống tự động tạo bản ghi hoa hồng.
    - Nếu Order bị `cancelled` hoặc `refunded`, hoa hồng tương ứng phải bị hủy/thu hồi.
3.  **Reporting (Báo cáo):**
    - Admin: Xem tổng hoa hồng phải trả trong tháng.
    - Staff: Xem hoa hồng tích lũy của bản thân theo thời gian thực.

### 2.3. Dynamic Configuration (Settings)
Instead of hardcoding rates, use a Global Setting to manage rules dynamically.

**Global Config: `CommissionSettings`**
- **Default Rates:**
    - Service Commission Rate (Default %)
    - Product Commission Rate (Default %)
- **Grade-Based Rates:**
    - Junior: Service %, Product %
    - Senior: Service %, Product %
    - Master: Service %, Product %
    - Director: Service %, Product %
- **Exclusions:**
    - Exclude specific roles from commission (e.g., Receptionist, Trainee).
    - Exclude specific categories (e.g., "Promotion Items").

### 2.4. Gamification & Ranking (New)
To motivate staff, implement a gamified ranking system.

- **Leaderboards:**
    - "Top Seller of the Week" (Highest Revenue)
    - "Commission Queen/King" (Highest Commission)
- **Badges:**
    - "100 Club" (Served 100 customers)
    - "Upsell Master" (Highest Product Sales)
- **Visibility:**
    - Staff can see their own rank.
    - Managers can see full leaderboard.

### 2.5. Non-Functional Requirements
- **Accuracy:** Tính toán chính xác đến từng đơn vị tiền tệ.
- **Performance:** Không làm chậm quá trình Checkout của POS.

---

## 3. Data Schema (Cấu trúc dữ liệu)

### 3.1. New Collection: `CommissionRecords`
Lưu trữ lịch sử hoa hồng bất biến (Immutable) cho từng item trong đơn hàng.

```typescript
// src/modules/hr/collections/CommissionRecords.ts
{
  slug: 'commission-records',
  fields: [
    { name: 'staff', type: 'relationship', relationTo: 'staff', required: true },
    { name: 'order', type: 'relationship', relationTo: 'orders', required: true },
    { name: 'orderItemIndex', type: 'number' }, // Để truy vết item nào trong order
    { 
      name: 'type', 
      type: 'select', 
      options: ['service', 'product', 'course_sale'] 
    },
    { name: 'amount', type: 'number', required: true }, // Số tiền hoa hồng
    { name: 'rateUsed', type: 'number' }, // % áp dụng tại thời điểm bán (snapshot)
    { name: 'saleValue', type: 'number' }, // Giá trị món hàng bán được
    { 
      name: 'status', 
      type: 'select', 
      options: ['pending', 'approved', 'paid', 'voided'],
      defaultValue: 'pending'
    },
    { name: 'payoutDate', type: 'date' } // Ngày trả lương
  ]
}
```

### 3.2. Updates to Existing Collections
- **Users/Staff:** Thêm field `commissionConfig`:
    - `serviceRate`: number (e.g., 10%)
    - `productRate`: number (e.g., 5%)
    - `useGradeRate`: boolean (Sử dụng rate theo cấp bậc?)

---

## 4. Logic Flow (Luồng xử lý)

### 4.1. Trigger: Order Completed
1.  Hook `afterChange` trên collection `Orders`.
2.  Kiểm tra nếu `status` chuyển sang `completed`.
3.  Lặp qua từng `item` trong Order:
    - Lấy `staff` được gán cho item đó.
    - Lấy cấu hình rate của staff (hoặc rate mặc định hệ thống).
    - Tính `Commission = Item Price * Rate`.
    - Tạo bản ghi `CommissionRecord`.

### 4.2. Trigger: Order Refunded/Cancelled
1.  Hook `afterChange` trên collection `Orders`.
2.  Kiểm tra nếu `status` chuyển sang `cancelled`.
3.  Tìm các `CommissionRecord` liên quan đến Order ID này.
4.  Cập nhật status của record thành `voided`.

---

## 5. UI/UX Design

### 5.1. Admin View (`/webapp/finance/commissions`)
- **Filter:** Tháng, Nhân viên.
- **Table:**
    - Staff Name
    - Total Sales (Doanh số)
    - Total Commission (Hoa hồng)
    - Status (Pending/Paid)
- **Action:** "Approve & Add to Payroll" (Chốt sổ tháng).

### 5.2. Staff View (`/webapp/my-earnings/commission`)
- **Summary Card:** Hoa hồng tháng này (Estimated).
- **List:** Danh sách các đơn hàng đã bán và hoa hồng nhận được.

---

## 6. Implementation Checklist

- [x] **Database:** Tạo collection `CommissionRecords`.
- [x] **Database:** Cập nhật `Staff` collection thêm các trường cấu hình rate.
- [x] **Backend:** Viết hook `calculateCommissionOnOrder` (xử lý logic tính toán).
- [x] **Backend:** Viết hook `voidCommissionOnCancel` (xử lý hủy đơn).
- [x] **API:** Endpoint báo cáo tổng hợp theo tháng (`/api/reports/commission`).
- [x] **UI:** Tạo trang Admin Commission Management (`/webapp/commission`).
- [x] **UI:** Tạo trang Staff Commission View (`/webapp/my-earnings`).

---

## 7. Technical Implementation Notes (2025-11-29)

### 7.1. Client-Side Authentication
Tương tự module Tips, Dashboard Commission chạy trên Client Component nên cần xử lý Auth thủ công.

**Yêu cầu bắt buộc:**
1.  **Session Strategy:** Sử dụng `useSession()` để lấy `payloadToken`.
2.  **API Headers:** Request đến `/api/commission` phải kèm header:
    ```javascript
    Authorization: `JWT ${session.user.payloadToken}`
    ```
3.  **Lưu ý:** Nếu gặp lỗi 403 Forbidden, kiểm tra lại `auth.ts` xem `payloadToken` đã được persist vào session chưa.

### 7.2. Security Rules
- Staff chỉ được xem Commission của chính mình (`where: { staff: { equals: currentUserId } }`).
- Admin/Manager được xem toàn bộ.
