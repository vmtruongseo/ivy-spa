# 📊 PHÂN TÍCH & ĐÁNH GIÁ DỰ ÁN CRM OMNICHANNEL (eGURU)

## 1. TỔNG QUAN & ĐÁNH GIÁ HIỆN TRẠNG

### 🏢 Khách hàng: eGURU
*   **Mô hình:** Bán lẻ (Retail) & Phân phối.
*   **Sản phẩm:** Điện gia dụng, Thiết bị nhà bếp, Công nghệ, Nội thất (SKU đa dạng, từ giá trị thấp đến cao).
*   **Quy mô:** 30+ gian hàng trên Shopee, Lazada, Tiktok Shop + Website riêng.
*   **Điểm đau (Pain Points):**
    *   Dữ liệu phân mảnh trên 30+ shop, khó quản lý tập trung.
    *   CSKH (Call Center/Chat) bị quá tải, thiếu công cụ ticket để theo dõi khiếu nại/bảo hành.
    *   Quy trình xử lý đơn hàng thủ công, dễ sai sót tồn kho.

### 🏗️ Hệ thống hiện tại (Source Code Base: IVY Platform)
*   **Công nghệ:** Next.js 14, PayloadCMS 3.0 (MongoDB), Modular Monolith.
*   **Thế mạnh sẵn có:**
    *   ✅ **Core:** Quản lý User, Phân quyền (RBAC) mạnh mẽ.
    *   ✅ **Sales Module:** Đã có quản lý Sản phẩm, Đơn hàng, Kho hàng cơ bản, POS.
    *   ✅ **Support Module:** Đã có Unified Inbox (Zalo/FB), Ticket System, AI Chatbot.
    *   ✅ **Marketing:** Coupon, Voucher.
*   **Hạn chế (Gap):**
    *   ❌ **Thừa:** Module Booking/Service (Spa) quá phức tạp, không cần thiết cho bán lẻ thuần túy.
    *   ❌ **Thiếu:** Kết nối API sàn TMĐT (Shopee/Lazada/Tiktok), Đồng bộ tồn kho đa kênh, Tích hợp Vận chuyển (Logistics), Tổng đài thoại (VoIP).

---

## 2. GAP ANALYSIS (SO SÁNH & ĐÁNH GIÁ)

| Phân hệ | Nhu cầu eGuru | Hệ thống hiện tại (IVY Base) | Đánh giá GAP (Độ lệch) |
| :--- | :--- | :--- | :--- |
| **1. CRM Đa Kênh** | Gom khách hàng từ 30+ shop về 1 nơi. Phân nhóm khách VIP, lịch sử mua sắm toàn diện. | CRM tập trung vào hồ sơ điều trị/spa. Đã có Customer 360 nhưng chưa có logic merge khách hàng từ sàn (do sàn che tên/sđt). | **Cao.** Cần viết lại logic import & merge khách hàng từ API sàn. |
| **2. Kết nối Sàn (Omnichannel)** | Đồng bộ Đơn hàng, Tồn kho, Giá bán realtime cho 30+ shop. | Chưa có. Chỉ quản lý đơn hàng nội bộ (Web/POS). | **Rất Cao (Critical).** Cần xây dựng module "Channel Manager" để đấu nối API Shopee/Lazada/Tiktok. |
| **3. Call Center** | Tổng đài thoại (Nghe/Gọi), Recording, Click-to-call, Popup thông tin khách khi có cuộc gọi. | Chỉ có Video Call (WebRTC). Chưa có VoIP (SIP Trunking). | **Trung bình.** Cần tích hợp bên thứ 3 (Stringee/CMC) vào giao diện Support hiện tại. |
| **4. Xử lý đơn & Kho** | Quy trình: Xác nhận -> In vận đơn -> Đóng gói -> Giao ĐVVC -> Đối soát COD. Auto-sync tồn kho. | Quy trình đơn giản: Mới -> Hoàn thành. Chưa tích hợp ĐVVC (GHTK/GHN). | **Cao.** Cần nâng cấp OMS (Order Management System) để xử lý luồng vận đơn và đối soát. |
| **5. Workflow Auto** | Tự động hóa: Khách mua > 5tr -> SMS VIP; Đơn hoàn -> Tạo Ticket cho CSKH gọi lại. | Chưa có engine automation. | **Cao.** Cần build "Workflow Engine" hoặc tích hợp n8n. |
| **6. Chatbot** | Chatbot hỗ trợ tư vấn sản phẩm, check đơn hàng. | Đã có AI Assistant (RAG). | **Thấp (Fit).** Chỉ cần train lại dữ liệu sản phẩm của eGuru. |

---

## 3. ĐỀ XUẤT GIẢI PHÁP & TÍNH NĂNG (BREAKDOWN LIST)

Dựa trên source code IVY, chúng ta sẽ **Refactor (Tái cấu trúc)** thay vì xây mới hoàn toàn để tiết kiệm chi phí.

### 📦 Module 1: Channel Manager (MỚI - Quan trọng nhất)
*   **Đấu nối API Sàn:** Shopee, Lazada, Tiktok Shop.
*   **Multi-Account:** Quản lý 30+ tài khoản shop trên cùng 1 giao diện.
*   **Product Sync:** Đăng sản phẩm từ hệ thống lên sàn, hoặc kéo sản phẩm từ sàn về.
*   **Inventory Sync:** Cơ chế khóa tồn kho (Reserve Stock) khi có đơn hàng phát sinh ở bất kỳ kênh nào.

### 📦 Module 2: Advanced OMS (Nâng cấp từ Sales Module)
*   **Luồng xử lý đơn hàng TMĐT:**
    *   Tự động gom đơn từ các sàn về màn hình "Chờ xử lý".
    *   In phiếu giao hàng/Vận đơn hàng loạt (A4/A5/K80).
    *   Tích hợp API ĐVVC (GHTK, GHN, ViettelPost) để đẩy đơn và lấy mã vận đơn ngay trên hệ thống.
*   **Quản lý Đổi/Trả (RMA):** Quy trình xử lý hàng hoàn, nhập lại kho, hoàn tiền.

### 📦 Module 3: Call Center & Support (Nâng cấp từ Support Module)
*   **Tích hợp VoIP:** Sử dụng Stringee hoặc CMC Telecom API.
*   **Tính năng:**
    *   Click-to-call: Gọi trực tiếp từ CRM.
    *   Call Popup: Hiện thông tin khách + Lịch sử đơn hàng khi có cuộc gọi đến.
    *   Ghi âm cuộc gọi & File ghi âm gắn vào Ticket.
*   **Ticket System:** Tự động tạo ticket khi có cuộc gọi nhỡ hoặc đơn hàng bị hoàn/hủy.

### 📦 Module 4: Automation Workflow (MỚI)
*   **Trigger-Action Engine:**
    *   *Trigger:* Đơn hàng mới, Trạng thái đơn thay đổi, Khách hàng mới, Ticket quá hạn.
    *   *Action:* Gửi Zalo/SMS, Gán nhân viên, Tạo Ticket, Cộng điểm thưởng.
*   **Kịch bản mẫu:** "Sau khi đơn hàng chuyển trạng thái 'Đã giao' -> Gửi tin nhắn Zalo cảm ơn + Voucher mua lần sau".

---

## 4. BÁO GIÁ & THỜI GIAN (ƯỚC TÍNH)

*Lưu ý: Đây là báo giá tham khảo dựa trên nỗ lực (effort) phát triển trên nền tảng có sẵn.*

| Hạng mục | Chi tiết công việc | Thời gian (Man-days) | Chi phí ước tính (VND) |
| :--- | :--- | :---: | :---: |
| **1. Setup & Refactor** | Clone IVY Core, ẩn module Booking/Service, tinh chỉnh UI cho Retail. | 5 | 15.000.000 |
| **2. Channel Manager** | Dev kết nối API Shopee, Lazada, Tiktok (3 sàn). Xử lý đồng bộ 30+ shop. | 20 | 60.000.000 |
| **3. Advanced OMS** | Nâng cấp quản lý đơn hàng, in vận đơn, tích hợp 2 ĐVVC (VD: GHTK, GHN). | 15 | 45.000.000 |
| **4. Call Center** | Tích hợp VoIP (Stringee), Call Popup, Recording vào CRM. | 10 | 30.000.000 |
| **5. Automation** | Xây dựng Workflow Engine cơ bản (Trigger -> Action). | 10 | 30.000.000 |
| **6. Chatbot & AI** | Train dữ liệu sản phẩm eGuru, kịch bản check đơn hàng tự động. | 5 | 15.000.000 |
| **7. Mobile App (PWA)** | Tinh chỉnh PWA cho nhân viên kho/CSKH (đã có sẵn nền tảng). | 5 | 10.000.000 |
| **TỔNG CỘNG** | | **~2.5 - 3 Tháng** | **~205.000.000** |

### 💡 Phương án tối ưu chi phí (Phase 1)
Nếu ngân sách khách hàng hạn hẹp, có thể cắt giảm:
1.  **Automation:** Dùng n8n (Open source) thay vì code engine riêng.
2.  **Call Center:** Dùng Softphone rời, chỉ log cuộc gọi thủ công vào CRM.
3.  **Tập trung vào:** Channel Manager + OMS (Đây là "xương sống" để quản lý 30 shop).

### Kết luận
Hệ thống hiện tại đáp ứng được khoảng **40%** nhu cầu (Core, CRM cơ bản, Chatbot). Cần tập trung nguồn lực phát triển **60%** còn lại (Omnichannel Sync & Logistics) để biến nó thành một hệ thống Retail ERP thực thụ cho eGuru.
