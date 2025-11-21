# CHIẾN LƯỢC QUẢN LÝ CORE SOURCE & CUSTOMIZATION (UPDATE WORKFLOW)

## 1. Vấn đề cốt lõi
Khi có 100 khách hàng, nếu bạn copy source code cho mỗi người (Forking), bạn sẽ chết chìm trong nợ kỹ thuật:
*   **Bug Fix:** Sửa lỗi ở Core, phải đi copy-paste vào 100 dự án con.
*   **Feature mới:** Muốn thêm tính năng "Zalo Login" cho tất cả, phải làm thủ công 100 lần.
*   **Conflict:** Khách hàng A đã sửa file `Header.tsx`, giờ Core update `Header.tsx` -> Xung đột code.

## 2. Giải pháp: Kiến trúc "Core as a Library" (Core là Thư viện)

Thay vì coi Core là một "Template để copy", hãy coi Core là một **Thư viện (Dependency)** mà các dự án con cài đặt vào.

### A. Cấu trúc Monorepo (Sử dụng Turborepo hoặc Nx)

```text
/monorepo
  /packages              (Nơi chứa Source Code dùng chung - KHÔNG SỬA Ở CLIENT)
    /cms-core            (Logic Payload CMS: Collections, Hooks)
    /web-core            (Next.js Components, Logic, API calls)
    /ui-kit              (Button, Input, Modal - Design System)
    /modules             (Các module bán thêm: Booking, Loyalty)

  /apps                  (Nơi chứa dự án Khách hàng - CHỈ CẤU HÌNH & OVERRIDE)
    /client-ivy          (Khách hàng IVY Spa)
      package.json       (dependencies: "cms-core": "1.2.0")
      payload.config.ts  (Import core, thêm config riêng)
      /app               (Next.js App Router)
    /client-abc          (Khách hàng ABC Clinic)
      package.json       (dependencies: "cms-core": "1.1.0")
```

### B. Cơ chế Customization (Tùy biến không phá vỡ Core)

Để đảm bảo update mượt mà, nguyên tắc vàng là: **Không bao giờ sửa trực tiếp file trong `node_modules` hoặc `packages/core` từ phía Client.**

Sử dụng 3 kỹ thuật sau để tùy biến:

#### 1. Configuration Injection (Cấu hình hóa)
Core chấp nhận một object cấu hình đầu vào.
*   **Ví dụ:** Core có Component `Header`. Client không sửa code `Header`, mà truyền props vào.
    ```typescript
    // Client Code
    import { Header } from '@my-platform/web-core';

    export default function Page() {
      return <Header logo="/custom-logo.png" menuItems={customMenu} />;
    }
    ```

#### 2. Component Slot / Replacement (Cắm rút linh kiện)
Core được thiết kế để render component động dựa trên một "Registry".
*   **Ví dụ:** Core có nút "Đặt lịch". Khách hàng muốn nút đó mở Form khác.
    ```typescript
    // Core Code
    const components = { BookingButton: DefaultBookingButton, ...overrides };

    // Client Code (Override)
    import { CoreProvider } from '@my-platform/web-core';
    import CustomBookingButton from './CustomBookingButton';

    // Thay thế nút mặc định bằng nút riêng của khách
    <CoreProvider overrides={{ BookingButton: CustomBookingButton }}>
       <App />
    </CoreProvider>
    ```
    => Khi Core update logic bên trong `App`, nút của khách hàng vẫn giữ nguyên, không bị ghi đè.

#### 3. Hooks & Events (Cơ chế Plugin)
Cho phép khách hàng chèn logic vào các điểm quan trọng (Lifecycle).
*   **Ví dụ:** Khi tạo đơn hàng xong.
    ```typescript
    // Core CMS Logic
    async function createOrder(data) {
       // ... logic tạo đơn ...
       await runHooks('afterCreateOrder', order); // Điểm chờ (Hook)
    }

    // Client Config
    hooks: {
       afterCreateOrder: async (order) => {
          await sendZaloMessage(order); // Logic riêng của khách
       }
    }
    ```

## 3. Quy trình Update (Workflow)

### Kịch bản 1: Fix Bug ở Core (Critical Hotfix)
1.  Dev sửa lỗi tại `packages/web-core`.
2.  Tăng version `web-core` từ `1.0.0` lên `1.0.1`.
3.  **Tự động:** Bot chạy lệnh `npm update` trên tất cả folder `/apps/*`.
4.  **Deploy:** Hệ thống CI/CD tự động deploy lại tất cả khách hàng đang dùng version `^1.0.0`.
    => **Kết quả:** 100 khách hàng được fix lỗi trong 1 nốt nhạc.

### Kịch bản 2: New Feature (Tính năng mới)
1.  Dev thêm tính năng "Vòng quay may mắn" vào `packages/modules/lucky-wheel`.
2.  Release version mới.
3.  Khách hàng A mua tính năng này -> Dev vào `/apps/client-a`, cài đặt module:
    `npm install @my-platform/lucky-wheel`
4.  Thêm vào config của khách hàng A.
    => **Kết quả:** Chỉ khách hàng trả tiền mới có tính năng, không ảnh hưởng khách hàng khác.

### Kịch bản 3: Breaking Change (Thay đổi lớn)
1.  Core ra mắt version `2.0.0` (Thay đổi cấu trúc DB).
2.  Các khách hàng cũ vẫn giữ ở `1.x.x` (Không bị lỗi web).
3.  Dev lên kế hoạch migrate từng khách hàng quan trọng lên `2.0.0` (Chạy script migration dữ liệu).
    => **An toàn tuyệt đối.**

## 4. Công nghệ đề xuất
*   **Quản lý Repo:** **Turborepo** (Của Vercel - tối ưu cho Next.js) hoặc **Nx**.
*   **Package Manager:** **pnpm** (Tiết kiệm ổ cứng, cài đặt siêu nhanh).
*   **Versioning:** **Changesets** (Tự động quản lý version và changelog).

## 5. Kết luận
Để mở rộng, bạn phải chuyển tư duy từ **"Sở hữu Code"** (mỗi khách 1 bộ code) sang **"Sở hữu Platform"** (1 bộ code Core, khách hàng chỉ sở hữu Config).

*   **Core:** Giữ sạch, generic, test kỹ.
*   **Client App:** Chỉ chứa Config, Theme, và các Override Component đặc thù.

Đây là cách mà Shopify, Wix, hay các SaaS lớn vận hành hệ thống của họ.
