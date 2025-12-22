# Consent Forms & Signed Consents Audit - Revision 2025-12-09

**Date:** December 9, 2025
**Auditor:** AI Assistant
**Scope:** Consent Forms Management, Signing Process, and Signed Consent Review.

---

## 1. Phân tích hiện trạng (Current Status Analysis)

### A. Consent Forms (Quản lý mẫu)
*   **URL:** `/webapp/operations/consent-forms`
*   **Cấu trúc dữ liệu:** Sử dụng `Lexical` cho nội dung văn bản (Rich Text) và mảng `intakeFields` cho các câu hỏi (Medical History).
*   **Điểm mạnh:**
    *   Cho phép định nghĩa động các trường thông tin (Text, Checkbox, Date...).
    *   Có cơ chế `mapToProfile` để đồng bộ ngược dữ liệu về hồ sơ khách hàng (CRM).
*   **Điểm yếu:**
    *   **Thiếu Snapshot cấu trúc câu hỏi:** Chưa có cơ chế lưu trữ bản chụp (snapshot) cho cấu trúc `intakeFields`.
    *   **Rủi ro:** Nếu Admin sửa mẫu (ví dụ: đổi câu hỏi 1 từ "Dị ứng" thành "Tiền sử bệnh"), các form đã ký trước đó sẽ hiển thị câu trả lời cũ với câu hỏi mới, dẫn đến **sai lệch hồ sơ y tế nghiêm trọng**.

### B. Signing Process (Quy trình ký - User/Customer)
*   **Component:** `ConsentSigningModal.tsx`
*   **Giao diện:** Modal popup với nội dung cuộn, yêu cầu đọc hết mới được tick "Agree".
*   **Trải nghiệm:**
    1.  Hiển thị nội dung văn bản (Rich Text).
    2.  Hiển thị các câu hỏi (Intake Fields).
    3.  Ký tên (Signature Pad).
*   **Vấn đề:** Giao diện nhập liệu (Input/Select) khi ký đang khác biệt về style và layout so với giao diện xem lại (Read-only Text) trong trang quản trị.

### C. Signed Consents (Xem lại - Admin/Staff)
*   **URL:** `/webapp/operations/signed-consents`
*   **Component:** `SignedConsentDetailView.tsx`
*   **Dữ liệu lưu trữ:**
    *   `contentSnapshot`: Lưu nội dung văn bản tại thời điểm ký (Tốt).
    *   `medicalHistoryAnswers`: Chỉ lưu câu trả lời dạng Key-Value (ví dụ: `{"question_1": "Yes"}`).
    *   `template`: Reference đến mẫu gốc.
*   **Rủi ro hiển thị:** Hiện tại `SignedConsentDetailView` đang dựa vào `template.intakeFields` **hiện tại** để render nhãn câu hỏi. Điều này gây rủi ro sai lệch dữ liệu lịch sử nếu mẫu gốc bị sửa đổi (như đã phân tích ở mục A).

---

## 2. Đề xuất cải tiến (Action Plan)

Để giải quyết vấn đề "User confuse" và đảm bảo tính pháp lý/nhất quán, cần thực hiện các giai đoạn sau:

### 🚀 Giai đoạn 1: Data Integrity (Quan trọng nhất)
**Mục tiêu:** Đảm bảo những gì khách hàng nhìn thấy khi ký là chính xác những gì được lưu lại, bất kể mẫu gốc có thay đổi sau này.

1.  **Snapshot Intake Fields:**
    *   Cập nhật Collection `SignedConsent`: Thêm trường `intakeFieldsSnapshot` (lưu mảng JSON cấu trúc câu hỏi tại thời điểm ký).
    *   Logic: Khi lưu `SignedConsent` (API create), copy nguyên mảng `intakeFields` từ Template sang `intakeFieldsSnapshot`.
2.  **Cập nhật Detail View:**
    *   Sửa `SignedConsentDetailView` để ưu tiên render từ `intakeFieldsSnapshot` thay vì `template.intakeFields`.

### 🎨 Giai đoạn 2: UI Consistency (Đồng bộ giao diện)
**Mục tiêu:** Giao diện "Ký" và giao diện "Xem lại" phải giống nhau 99% (chỉ khác là một bên nhập liệu, một bên chỉ đọc).

1.  **Tạo Shared Component `ConsentDocumentLayout`:**
    *   Component này sẽ chịu trách nhiệm layout toàn bộ tờ cam kết: Header -> Content -> Questionnaire -> Signature.
    *   Sử dụng chung cho cả `ConsentSigningModal` (Mode: Edit) và `SignedConsentDetailView` (Mode: Read-only).
2.  **Styling chuẩn văn bản:**
    *   Sử dụng font chữ có chân (Serif) hoặc Monospace cho các phần dữ liệu điền vào để tạo cảm giác "văn bản hành chính/y tế".
    *   Thêm border bao quanh giống tờ giấy A4 thật sự.

### 🛠️ Giai đoạn 3: Tính năng mở rộng
1.  **PDF Export thật sự:**
    *   Implement `react-pdf` hoặc `html2canvas` + `jspdf` để tạo file PDF từ chính `ConsentDocumentLayout`.
    *   Đảm bảo file PDF tải về giống hệt giao diện web.
2.  **Staff Countersign (Chữ ký nhân viên):**
    *   Bổ sung khu vực ký cho nhân viên/bác sĩ nếu quy trình yêu cầu (ví dụ: xác nhận đã tư vấn rủi ro).

---

## 3. Implementation Checklist (2025-12-09)

### Phase 1: Data Integrity (Snapshot)
- [x] **Update Collection Schema**: Add `intakeFieldsSnapshot` to `SignedConsents` collection.
- [x] **Update API Logic**: Modify `POST /api/signed-consents` to copy `intakeFields` from Template to Snapshot.
- [x] **Update Detail View**: Refactor `SignedConsentDetailView` to use `intakeFieldsSnapshot` (with fallback to Template).
- [ ] **Verify**: Test signing a new form and checking if snapshot is saved and displayed correctly.

### Phase 2: UI Consistency
- [ ] **Create Shared Layout**: Implement `ConsentDocumentLayout` component.
- [ ] **Refactor Signing Modal**: Update `ConsentSigningModal` to use shared layout.
- [ ] **Refactor Detail View**: Update `SignedConsentDetailView` to use shared layout.

### Phase 3: Advanced Features
- [ ] **PDF Export**: Implement PDF generation.
- [ ] **Staff Signature**: Add staff signature field and logic.
