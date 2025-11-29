# MODULE DESIGN: TIPS MANAGEMENT (TIỀN TIP)

**Status:** Implemented
**Module:** Finance / Sales
**Owner:** Cashier/Manager

---

## 1. Overview (Tổng quan)

Hệ thống quản lý Tiền Tip theo dõi các khoản tiền thưởng thêm từ khách hàng. Khác với hoa hồng, tiền Tip là tiền của khách hàng gửi tặng nhân viên, Spa chỉ giữ hộ (nếu quẹt thẻ) hoặc nhân viên giữ trực tiếp (nếu tiền mặt).

### Mục tiêu
- Tách biệt rõ ràng Tiền Tip và Doanh thu Spa.
- Quản lý dòng tiền Tip (Cash In/Cash Out).
- Đảm bảo nhân viên nhận đủ tiền Tip nếu khách trả qua thẻ/chuyển khoản.

---

## 2. Requirements (Yêu cầu)

### 2.1. Functional Requirements
1.  **Ghi nhận Tip (Tip Entry):**
    - Cho phép nhập số tiền Tip khi thanh toán (POS).
    - Chọn nhân viên thụ hưởng (1 người hoặc chia đều cho team).
    - Chọn hình thức Tip: Tiền mặt (Cash) hoặc Thẻ/CK (Digital).
2.  **Phân loại dòng tiền (Cash Flow):**
    - **Tip Tiền mặt:** Nhân viên giữ luôn (Spa không thu). Chỉ ghi nhận để báo cáo.
    - **Tip Thẻ/CK:** Tiền về tài khoản Spa -> Spa nợ nhân viên -> Cần làm lệnh chi (Payout).
3.  **Payout (Chi trả):**
    - Tính năng "Rút tiền Tip" (Payout) cuối ngày hoặc cuối tuần cho nhân viên.

### 2.3. Dynamic Configuration (Settings)
Avoid hardcoding logic. Use `TipSettings` Global Config.

**Global Config: `TipSettings`**
- **Eligibility Rules:**
    - **Allowed Roles:** Select roles eligible to receive tips (e.g., Therapist, Nurse).
    - **Excluded Roles:** Select roles NOT eligible (e.g., Doctor, Manager).
- **Distribution Options:**
    - **Direct:** 100% to the assigned staff.
    - **Pool (Shared):** Split equally among all staff in the order.
    - **Weighted:** Split based on service value contribution (Advanced).
- **Digital Tip Fee:**
    - Option to deduct credit card processing fee (e.g., 2%) from the tip amount before payout.

### 2.4. Gamification & Ranking (New)
- **"Star of the Week":** Staff with the highest total tips.
- **"Customer Favorite":** Staff with the most frequent tips (count, not value).
- **Privacy:** Only show Top 3 to everyone. Individual rank shown privately.

### 2.5. Non-Functional Requirements
- **Transparency:** Nhân viên phải thấy ngay lập tức khi có Tip.

---

## 3. Data Schema (Cấu trúc dữ liệu)

### 3.1. New Collection: `TipRecords`
Lưu trữ chi tiết từng khoản Tip.

```typescript
// src/modules/finance/collections/TipRecords.ts
{
  slug: 'tip-records',
  fields: [
    { name: 'order', type: 'relationship', relationTo: 'orders', required: true },
    { name: 'staff', type: 'relationship', relationTo: 'staff', hasMany: true }, // Có thể tip cho nhiều người
    { name: 'amount', type: 'number', required: true },
    { 
      name: 'method', 
      type: 'select', 
      options: ['cash', 'digital'], // Cash: NV giữ luôn, Digital: Spa giữ hộ
      required: true 
    },
    { 
      name: 'payoutStatus', 
      type: 'select', 
      options: ['kept_by_staff', 'held_by_spa', 'paid_out'],
      defaultValue: 'held_by_spa' 
    },
    { name: 'payoutDate', type: 'date' } // Ngày Spa trả tiền Tip cho NV (nếu là Digital)
  ]
}
```

### 3.2. Updates to `Orders`
- Field `tipAmount`: Tổng tiền tip trong đơn.
- Field `tipMethod`: Phương thức tip.

---

## 4. Logic Flow (Luồng xử lý)

### 4.1. Scenario A: Tip bằng Tiền mặt (Cash)
1.  Khách đưa 500k (Bill 400k + Tip 100k).
2.  Thu ngân nhập POS: Bill 400k, Tip 100k (Cash).
3.  Hệ thống ghi nhận:
    - Doanh thu Spa: 400k.
    - `TipRecord`: 100k, method `cash`, status `kept_by_staff`.
4.  **Kết quả:** Tiền trong két thu ngân tăng 400k. Nhân viên cầm 100k ngay lập tức.

### 4.2. Scenario B: Tip bằng Thẻ/CK (Digital)
1.  Khách chuyển khoản 500k (Bill 400k + Tip 100k).
2.  Thu ngân nhập POS: Bill 400k, Tip 100k (Digital).
3.  Hệ thống ghi nhận:
    - Doanh thu Spa: 400k.
    - `TipRecord`: 100k, method `digital`, status `held_by_spa`.
4.  **Kết quả:** Tài khoản Spa tăng 500k. Spa nợ nhân viên 100k.
5.  **Cuối ngày:** Manager vào menu "Tip Payout", lọc các khoản `held_by_spa`, thực hiện chi tiền mặt từ két cho nhân viên -> Update status thành `paid_out`.

---

## 5. UI/UX Design

### 5.1. POS Integration
- Popup "Add Tip" sau khi chọn phương thức thanh toán.
- Toggle: "Khách đưa tiền mặt cho NV" vs "Khách gộp vào bill".

### 5.2. Admin View (`/webapp/finance/tips`)
- **Tab 1: Overview:** Tổng Tip trong ngày.
- **Tab 2: Payout Pending:** Danh sách các khoản Tip Digital chưa trả cho NV.
    - Button: "Mark as Paid" (Xác nhận đã đưa tiền mặt cho NV).

### 5.3. Staff View (`/webapp/my-earnings/tips`)
- List lịch sử nhận Tip.
- Phân biệt rõ: Đã nhận (Tiền mặt) vs Đang chờ Spa trả (Digital).

---

## 6. Implementation Checklist

- [x] **Database:** Tạo collection `TipRecords`.
- [x] **Backend:** Hook `afterChange` Order để tách Tip ra khỏi doanh thu và tạo `TipRecord`.
- [x] **UI POS:** Cập nhật giao diện Checkout để hỗ trợ nhập Tip và chọn Staff thụ hưởng.
- [x] **UI Admin:** Trang quản lý Tip Payout (`/webapp/tips`).
- [x] **UI Staff:** Widget hiển thị "Tip hôm nay" (`/webapp/my-earnings`).
- [x] **Testing:** Test luồng tiền mặt vs chuyển khoản để đảm bảo két tiền (Cash Drawer) khớp số liệu.

---

## 7. Technical Implementation Notes (2025-11-29)

### 7.1. Client-Side Authentication
Do đặc thù của Next.js App Router, các Client Component (như `TipPayoutManager`) không thể tự động truy cập HttpOnly Cookies của Payload CMS.

**Yêu cầu bắt buộc:**
1.  **Session Strategy:** Sử dụng `useSession()` từ `next-auth/react` để lấy `payloadToken`.
2.  **API Headers:** Mọi request `fetch` từ client đến `/api/tip-records` bắt buộc phải có header:
    ```javascript
    Authorization: `JWT ${session.user.payloadToken}`
    ```
3.  **Utility:** Sử dụng pattern `createFetcher` để tự động inject token vào request.

### 7.2. Security Rules
- API `GET /api/tip-records` chỉ cho phép user có role `admin` hoặc `manager` (hoặc owner của record).
- API `POST /api/tip-records/payout` yêu cầu quyền `admin` hoặc `manager`.
