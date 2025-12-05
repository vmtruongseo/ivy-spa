# Phân Tích Cấu Trúc Menu WebApp - AI & Support Modules

**Ngày cập nhật:** 4 tháng 12, 2025  
**Người phân tích:** AI Agent

---

## 📊 Tổng Quan Hiện Trạng

### ✅ Module Support Center (Hoàn Chỉnh)

**Cấu trúc thư mục:**
```
app/(webapp)/webapp/(general)/support/
├── inbox/page.tsx ✅ Hộp thư thoại thống nhất
└── kanban/page.tsx ✅ Bảng Kanban quản lý ticket
```

**Menu sidebar:**
```
Support
├── Inbox (/webapp/support/inbox)
└── Tickets (/webapp/support/kanban)
```

**Đánh giá:** ✅ **Tốt**
- Cấu trúc rõ ràng, dễ tìm
- Có trong menu chính
- Phân quyền đúng
- Phù hợp với tài liệu DOCS_MODULE_CUSTOMER_SUPPORT_CENTER.md

---

### ⚠️ Module AI Assistant (Thiếu Cấu Trúc)

**Cấu trúc thư mục hiện tại:**
```
app/(webapp)/webapp/(general)/
├── ai/
│   └── provider-dashboard/page.tsx ✅ Giám sát sức khỏe provider
└── settings/
    └── ai-assistant/page.tsx ⚠️ Cấu hình AI (sai vị trí)
```

**Menu sidebar:**
```
System
├── Settings (/webapp/settings)
└── (Không có mục AI nào)

(Không có section "AI & Automation")
```

**Đánh giá:** ❌ **Cần cải thiện**
- Trang `/webapp/ai/provider-dashboard` tồn tại nhưng KHÔNG có trong menu (orphaned page)
- Trang `/webapp/ai-assistant` nằm SAI chỗ (ở Settings thay vì AI module)
- Không có menu section riêng cho AI
- Khó phát hiện các tính năng AI

---

## 🔴 Vấn Đề Chính

### 1. **AI Provider Dashboard bị "mồ côi"**

**Hiện trạng:**
- Trang đã được tạo: `/webapp/ai/provider-dashboard`
- Có giao diện đầy đủ: Health cards, Circuit breaker status, Success rates
- **NHƯNG:** Không xuất hiện trong menu sidebar

**Hậu quả:**
- User không biết trang này tồn tại
- Chỉ truy cập được nếu biết URL trực tiếp
- Công sức dev bị lãng phí

**Giải pháp:**
Thêm vào menu trong section "AI & Automation"

---

### 2. **AI Assistant Settings nằm sai chỗ**

**Hiện trạng:**
- Đường dẫn: `/webapp/settings/ai-assistant`
- Nằm trong Settings module (cùng với General Settings, Finance Settings)

**Tại sao sai?**
- **Settings module** = Cấu hình TOÀN HỆ THỐNG (tiền tệ, múi giờ, thông báo)
- **AI Assistant** = Cấu hình TÍNH NĂNG RIÊNG (model AI, RAG, vector store)

**So sánh với các nền tảng khác:**
- Intercom: `/settings/ai` (trong section AI, không phải General Settings)
- Zendesk: `/admin/ai-chatbot` (module riêng)

**Giải pháp:**
Chuyển sang `/webapp/ai/settings` hoặc `/webapp/ai/assistant`

---

### 3. **Thiếu các trang AI cần thiết**

**Các trang đã có:**
- ✅ Provider Dashboard (`/webapp/ai/provider-dashboard`)
- ✅ AI Settings (`/webapp/settings/ai-assistant` - sai vị trí)

**Các trang THIẾU:**
- ❌ AI Chat (`/webapp/ai/chat`) - Giao diện chat AI cho nhân viên
- ❌ Vector Store Management (`/webapp/ai/vector-store`) - Quản lý knowledge base
- ❌ Test Failover UI (`/webapp/ai/test-failover`) - Kiểm tra failover có giao diện
- ❌ Sync History (`/webapp/ai/sync-history`) - Lịch sử đồng bộ knowledge base

---

## ✅ Đề Xuất Cấu Trúc Mới

### Cấu trúc thư mục (Đề xuất)

```
app/(webapp)/webapp/(general)/ai/
├── chat/
│   └── page.tsx 🆕 AI Chat Interface (cho nhân viên)
├── settings/
│   └── page.tsx 🔄 DI CHUYỂN từ /settings/ai-assistant
├── provider-dashboard/
│   └── page.tsx ✅ Đã có (thêm vào menu)
├── vector-store/
│   └── page.tsx 🆕 Quản lý Knowledge Base
├── test-failover/
│   └── page.tsx 🆕 Kiểm tra Failover (có UI)
└── sync-history/
    └── page.tsx 🆕 Lịch sử đồng bộ
```

---

### Menu Sidebar (Đề xuất)

**THÊM MỚI section "AI & Automation":**

```typescript
{
  title: "AI & Automation",
  items: [
    { 
      label: "AI Chat", 
      href: "/webapp/ai/chat", 
      icon: Bot, 
      roles: ['all'], // Tất cả nhân viên có thể dùng
      module: 'enableAiAssistant' 
    },
    { 
      label: "Provider Health", 
      href: "/webapp/ai/provider-dashboard", 
      icon: Activity, 
      roles: ['super-manager', 'admin', 'super-admin'],
      module: 'enableAiAssistant' 
    },
    { 
      label: "AI Settings", 
      href: "/webapp/ai/settings", 
      icon: Settings, 
      roles: ['super-manager', 'admin', 'super-admin'],
      module: 'enableAiAssistant' 
    },
    { 
      label: "Vector Store", 
      href: "/webapp/ai/vector-store", 
      icon: Database, 
      roles: ['super-manager', 'admin', 'super-admin'],
      module: 'enableAiAssistant' 
    },
    { 
      label: "Test Failover", 
      href: "/webapp/ai/test-failover", 
      icon: Zap, 
      roles: ['admin', 'super-admin'], // Chỉ dev/ops
      module: 'enableAiAssistant' 
    },
  ]
}
```

**Vị trí trong menu:** Giữa "Management" và "Support"

**Thứ tự các section:**
1. Top Level (Dashboard, Reports, Calendar)
2. Operations (POS, Bookings, Orders...)
3. Management (Customers, Staff, Finance...)
4. **AI & Automation** ⭐️ MỚI
5. Support (Inbox, Tickets)
6. System (Users, Roles, Settings)

---

## 📋 Kế Hoạch Triển Khai

### Phase 1: Cải Thiện Menu (Tuần 1)

**Ưu tiên CAO:**

1. ✅ **Thêm section "AI & Automation" vào Sidebar**
   - File: `components/webapp/Sidebar.tsx`
   - Thêm import icon: `Bot`, `Database`, `Zap`
   - Thêm section mới sau "Management"

2. ✅ **Thêm Provider Dashboard vào menu**
   - Hiện tại: trang tồn tại nhưng không có trong menu
   - Hành động: Thêm menu item "Provider Health"

3. ✅ **Di chuyển AI Settings**
   - Từ: `/webapp/settings/ai-assistant`
   - Sang: `/webapp/ai/settings`
   - Tạo redirect để không bị broken link

---

### Phase 2: Tạo Các Trang Mới (Tuần 2-3)

**Trang 1: AI Chat** (`/webapp/ai/chat`) 🆕

**Mục đích:** Giao diện chat AI cho nhân viên nội bộ

**Tính năng:**
- Chat với AI để hỏi thông tin (giá dịch vụ, chính sách)
- Soạn thảo câu trả lời cho khách hàng
- Tìm kiếm nhanh trong knowledge base

**Component:** `<AIChatInterface />`

**Quyền:** Tất cả nhân viên (`roles: ['all']`)

---

**Trang 2: Vector Store** (`/webapp/ai/vector-store`) 🆕

**Mục đích:** Quản lý Knowledge Base (kho tri thức)

**Tính năng:**
- Xem các collection đã được index (Services, FAQs, Blogs)
- Đồng bộ thủ công (Manual Sync)
- Tìm kiếm trong vector store
- Xem số lượng chunks, kích thước file

**Component:** `<VectorStoreManager />`

**Quyền:** Admin (`super-manager`, `admin`, `super-admin`)

---

**Trang 3: Test Failover UI** (`/webapp/ai/test-failover`) 🆕

**Mục đích:** Kiểm tra cơ chế failover với giao diện

**Tính năng:**
- Nút "Test Failover" (simple)
- Nút "Force Failure" (giả lập lỗi)
- Hiển thị kết quả:
  - Primary attempt (thành công/thất bại)
  - Fallback attempt (nếu có)
  - Circuit breaker states
  - Response times
- Màu sắc trực quan (🟢 Success, 🔴 Failed, 🟡 Degraded)

**Component:** `<FailoverTester />`

**Quyền:** Chỉ Dev/Ops (`admin`, `super-admin`)

**Tích hợp API:**
```typescript
// Gọi API test-failover đã có
const response = await fetch('/api/test-failover', {
  method: 'GET' // hoặc POST với { forceFailure: true }
})
const result = await response.json()
// Hiển thị result lên UI
```

---

**Trang 4: Sync History** (`/webapp/ai/sync-history`) 🆕

**Mục đích:** Xem lịch sử đồng bộ knowledge base

**Tính năng:**
- Bảng danh sách các lần sync
- Cột: Thời gian, Status, Provider, Số chunks, Thời lượng
- Filter theo status (Success/Failed/Running)
- Xem chi tiết lỗi (nếu failed)

**Component:** `<SyncHistoryTable />`

**Quyền:** Admin (`super-manager`, `admin`, `super-admin`)

**Data source:** Collection `assistant-sync-history` (đã có)

---

### Phase 3: Testing (Tuần 4)

- [ ] Test routing tất cả trang mới
- [ ] Test RBAC (ẩn menu với role không được phép)
- [ ] Test module flag `enableAiAssistant` (bật/tắt)
- [ ] Test trên mobile (responsive)

---

## 🎨 Thiết Kế UI/UX

### Icons (Lucide React)

| Trang | Icon | Màu sắc |
|-------|------|---------|
| AI Chat | `Bot` | `text-ivy-primary` |
| Provider Health | `Activity` | `text-green-600` (healthy) |
| AI Settings | `Settings` | `text-gray-600` |
| Vector Store | `Database` | `text-blue-600` |
| Test Failover | `Zap` | `text-yellow-600` |
| Sync History | `RefreshCw` | `text-purple-600` |

---

### Badges (Chỉ báo trạng thái)

**Menu item "Provider Health" có badge:**
```tsx
<Link href="/webapp/ai/provider-dashboard">
  <Activity className="h-5 w-5" />
  <span>Provider Health</span>
  <Badge variant={healthStatus === 'healthy' ? 'success' : 'warning'}>
    {healthStatus === 'healthy' ? '🟢' : '🟡'}
  </Badge>
</Link>
```

**Menu item "Sync History" có badge:**
```tsx
<Link href="/webapp/ai/sync-history">
  <RefreshCw className="h-5 w-5" />
  <span>Sync History</span>
  {lastSyncStatus === 'failed' && (
    <Badge variant="destructive">Failed</Badge>
  )}
</Link>
```

---

## 📊 So Sánh Trước/Sau

### Menu Sidebar - TRƯỚC (Hiện tại)

```
Dashboard
Reports
Calendar
───────────────
Operations (7 items)
───────────────
Management (7 items)
───────────────
Support
├── Inbox
└── Tickets
───────────────
System
├── Users
├── Roles
├── Modules
├── Preferences
└── Settings
```

**Vấn đề:**
- ❌ Không có section AI
- ❌ Trang AI Provider Dashboard không xuất hiện
- ❌ AI Settings nằm chôn trong Settings

---

### Menu Sidebar - SAU (Đề xuất)

```
Dashboard
Reports
Calendar
───────────────
Operations (7 items)
───────────────
Management (7 items)
───────────────
AI & Automation ⭐️ MỚI
├── AI Chat
├── Provider Health
├── AI Settings
├── Vector Store
└── Test Failover
───────────────
Support
├── Inbox
└── Tickets
───────────────
System
├── Users
├── Roles
├── Modules
├── Preferences
└── Settings (chỉ General Settings)
```

**Cải thiện:**
- ✅ Section AI riêng biệt
- ✅ Tất cả tính năng AI ở 1 chỗ
- ✅ Dễ phát hiện, dễ sử dụng
- ✅ Phù hợp chuẩn industry (Intercom, Zendesk)

---

## 🔐 Phân Quyền

| Trang | Roles | Module Flag |
|-------|-------|-------------|
| AI Chat | `all` (mọi nhân viên) | `enableAiAssistant` |
| Provider Health | `super-manager`, `admin`, `super-admin` | `enableAiAssistant` |
| AI Settings | `super-manager`, `admin`, `super-admin` | `enableAiAssistant` |
| Vector Store | `super-manager`, `admin`, `super-admin` | `enableAiAssistant` |
| Test Failover | `admin`, `super-admin` (dev/ops only) | `enableAiAssistant` |
| Sync History | `super-manager`, `admin`, `super-admin` | `enableAiAssistant` |

**Module Flag mới cần thêm:**
- Tên: `enableAiAssistant`
- File: `src/modules/core/globals/ModuleConfig.ts`
- Type: `checkbox`
- Default: `true`

---

## 📚 Tài Liệu Liên Quan

**Tài liệu hiện có:**
- ✅ `DOCS_MODULE_CUSTOMER_SUPPORT_CENTER.md` - Kiến trúc Support Center (có phần AI)
- ✅ `AI-MODELS-REFERENCE-GUIDE.md` - Tài liệu các model AI
- ✅ `AI-FAILOVER-TESTING-GUIDE.md` - Hướng dẫn test failover

**Tài liệu cần tạo mới:**
- 📝 `DOCS_MODULE_AI_ASSISTANT.md` - Tách riêng khỏi Support Center
- 📝 `AI-CHAT-USER-GUIDE.md` - Hướng dẫn dùng AI Chat cho nhân viên
- 📝 `AI-VECTOR-STORE-GUIDE.md` - Hướng dẫn quản lý Knowledge Base

---

## ✅ Checklist Tổng Hợp

### Cần làm NGAY (Tuần 1)

- [ ] **Thêm section "AI & Automation" vào Sidebar**
  - File: `components/webapp/Sidebar.tsx`
  - Import icons: `Bot`, `Database`, `Zap`, `RefreshCw`
  - Thêm sau section "Management"

- [ ] **Thêm module flag `enableAiAssistant`**
  - File: `src/modules/core/globals/ModuleConfig.ts`
  - Type: checkbox, default: true

- [ ] **Thêm Provider Dashboard vào menu**
  - Menu item: "Provider Health"
  - Route: `/webapp/ai/provider-dashboard`
  - Icon: `Activity`

### Cần làm SAU (Tuần 2-3)

- [ ] Di chuyển AI Settings từ `/settings/ai-assistant` sang `/ai/settings`
- [ ] Tạo trang AI Chat
- [ ] Tạo trang Vector Store
- [ ] Tạo trang Test Failover UI
- [ ] Tạo trang Sync History

### Testing (Tuần 4)

- [ ] Test tất cả routes
- [ ] Test RBAC
- [ ] Test module flag
- [ ] Test responsive mobile

---

**Tổng kết:**
- ✅ Support Center: Cấu trúc tốt, không cần sửa
- ❌ AI Module: Thiếu cấu trúc, cần tổ chức lại
- 🎯 Mục tiêu: Tạo section "AI & Automation" riêng, di chuyển AI Settings, thêm 4 trang mới

**Ưu tiên cao nhất:** Thêm menu section "AI & Automation" để user có thể phát hiện các tính năng AI.
