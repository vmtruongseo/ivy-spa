# WebApp Menu Structure Analysis - AI & Support Modules

**Last Updated:** December 4, 2025  
**Status:** ✅ Comprehensive Analysis  
**Purpose:** Document current page and menu structure for AI Assistant, Settings, and Support Center modules

---

## 📋 Executive Summary

**Current State:**
- ✅ Support Center: Properly organized with dedicated section (Inbox, Tickets)
- ⚠️ AI Assistant: Split across Settings and AI sections (inconsistent)
- ⚠️ Menu Structure: Missing dedicated "AI & Automation" section
- ⚠️ Navigation: AI features scattered, difficult to discover

**Recommended Actions:**
1. Create unified "AI & Automation" menu section
2. Move AI Assistant settings to dedicated AI module
3. Add AI Chat/Assistant pages
4. Organize AI features logically (Settings → Monitoring → Chat → Testing)

---

## 🗂️ Current Folder Structure

### 1. AI Module (`app/(webapp)/webapp/(general)/ai/`)

**Current Pages:**
```
ai/
└── provider-dashboard/
    └── page.tsx ✅ Provider Health Monitoring
```

**Status:** ❌ Incomplete
- Only 1 page (Provider Dashboard)
- Missing: AI Chat, Assistant Config, Vector Store Management, Testing Tools

**Route:** `/webapp/ai/provider-dashboard`

**Access Control:** 
- Roles: `super-manager`, `branch-manager`, `admin`, `super-admin`
- Not visible in sidebar menu (orphaned page)

---

### 2. Settings Module (`app/(webapp)/webapp/(general)/settings/`)

**Current Pages:**
```
settings/
├── page.tsx ✅ General Settings Hub
├── roles/
│   └── page.tsx ✅ Role Management
└── ai-assistant/
    └── page.tsx ✅ AI Assistant Configuration
```

**Status:** ⚠️ Mixed Purpose
- Main settings page: System-wide configs
- AI Assistant: Buried under Settings (should be in AI module)
- Roles: Correctly placed

**Routes:**
- `/webapp/settings` - General Settings
- `/webapp/settings/roles` - Role Matrix
- `/webapp/settings/ai-assistant` - AI Assistant Config

**Access Control:**
- Settings: `super-manager`, `branch-manager`, `admin`, `super-admin`
- AI Assistant: Same as above
- Roles: `super-manager`, `admin`, `super-admin`

---

### 3. Support Center Module (`app/(webapp)/webapp/(general)/support/`)

**Current Pages:**
```
support/
├── inbox/
│   └── page.tsx ✅ Agent Inbox (Unified)
└── kanban/
    └── page.tsx ✅ Ticket Kanban Board
```

**Status:** ✅ Well Organized
- Clear separation: Inbox (real-time chat) vs Kanban (async tickets)
- Matches DOCS_MODULE_CUSTOMER_SUPPORT_CENTER.md structure
- Properly integrated in sidebar menu

**Routes:**
- `/webapp/support/inbox` - Unified Inbox
- `/webapp/support/kanban` - Ticket Kanban

**Components:**
- `AgentInbox` → `src/modules/support/components/AgentInbox`
- `TicketKanban` → `src/modules/support/components/TicketKanban`

**Access Control:**
- Both pages: `super-manager`, `branch-manager`, `receptionist`, `admin`, `super-admin`

---

## 📊 Current Sidebar Menu Structure

**From:** `components/webapp/Sidebar.tsx`

### Menu Sections (Current State)

#### 1. **Unnamed Section** (Top Level)
```typescript
items: [
  { label: "Dashboard", href: "/webapp/dashboard", icon: LayoutDashboard, roles: ['all'] },
  { label: "Reports", href: "/webapp/reports/analytics", icon: BarChart, roles: ['super-manager', ...] },
  { label: "Calendar", href: "/webapp/calendar", icon: Calendar, roles: ['all'] },
]
```

#### 2. **Operations**
```typescript
items: [
  { label: "POS", href: "/webapp/pos", icon: ShoppingBag },
  { label: "Bookings", href: "/webapp/bookings", icon: List },
  { label: "Orders", href: "/webapp/orders", icon: ClipboardList },
  { label: "Check-in", href: "/webapp/checkin/quick", icon: UserCheck },
  { label: "My Attendance", href: "/webapp/staff/attendance", icon: Clock },
  { label: "My Tasks", href: "/webapp/my-tasks", icon: ClipboardList },
  { label: "My Earnings", href: "/webapp/my-earnings", icon: Coins },
]
```

#### 3. **Management**
```typescript
items: [
  { label: "Customers", href: "/webapp/customers", icon: Users },
  { label: "Staff & HR", href: "/webapp/staff", icon: BadgeCheck },
  { label: "Inventory", href: "/webapp/inventory", icon: Package },
  { label: "Finance", href: "/webapp/finance", icon: DollarSign },
  { label: "Commission", href: "/webapp/commission", icon: Coins },
  { label: "Tip Payouts", href: "/webapp/tips", icon: Coins },
  { label: "Marketing", href: "/webapp/marketing", icon: Megaphone },
]
```

#### 4. **Support** ✅
```typescript
items: [
  { label: "Inbox", href: "/webapp/support/inbox", icon: MessageSquare },
  { label: "Tickets", href: "/webapp/support/kanban", icon: Ticket },
]
```

**Status:** ✅ Correct
- Clear naming
- Logical grouping
- Icons match functionality

#### 5. **System**
```typescript
items: [
  { label: "Users", href: "/webapp/users", icon: UserCog },
  { label: "Roles", href: "/webapp/settings/roles", icon: BadgeCheck },
  { label: "Modules", href: "/webapp/modules", icon: Package },
  { label: "Preferences", href: "/webapp/preferences", icon: User },
  { label: "Settings", href: "/webapp/settings", icon: Settings },
]
```

**Status:** ⚠️ Incomplete
- Missing: AI Assistant menu item
- Settings points to general settings (no sub-menu)
- No AI-related entries

---

## ❌ Issues & Gaps Identified

### 1. **AI Module is Invisible**

**Problem:**
- `/webapp/ai/provider-dashboard` exists but not in menu
- Users cannot discover AI features without direct URL

**Impact:**
- Low adoption of AI monitoring tools
- Wasted development effort (orphaned page)

**Solution:**
Create "AI & Automation" menu section

---

### 2. **AI Assistant Settings Misplaced**

**Problem:**
- AI Assistant config at `/webapp/settings/ai-assistant`
- Should be at `/webapp/ai/assistant` or `/webapp/ai/settings`

**Why It's Wrong:**
- Settings module = System-wide configs (Currency, Notifications, etc.)
- AI Assistant = Feature-specific config (belongs in AI module)

**Industry Standard:**
- Intercom: `/settings/ai` (under AI section, not general settings)
- Zendesk: `/admin/ai-chatbot` (dedicated AI admin)

**Solution:**
Move to `/webapp/ai/settings` or `/webapp/ai/assistant`

---

### 3. **Missing AI Pages**

**Expected Pages (Based on Documentation):**

| Page | Route | Status | Purpose |
|------|-------|--------|---------|
| AI Chat | `/webapp/ai/chat` | ❌ Missing | Internal AI assistant for staff |
| AI Settings | `/webapp/ai/settings` | ❌ Missing (exists at wrong path) | AI configuration |
| Provider Dashboard | `/webapp/ai/provider-dashboard` | ✅ Exists | Health monitoring |
| Vector Store | `/webapp/ai/vector-store` | ❌ Missing | Knowledge base management |
| Test Failover | `/webapp/ai/test-failover` | ❌ Missing | Failover testing UI |
| Sync History | `/webapp/ai/sync-history` | ❌ Missing | Sync logs |

---

### 4. **No AI Section in Menu**

**Current:**
- AI features scattered across Settings and orphaned pages
- No clear entry point for AI functionality

**Expected:**
```typescript
{
  title: "AI & Automation",
  items: [
    { label: "AI Chat", href: "/webapp/ai/chat", icon: Bot },
    { label: "Provider Health", href: "/webapp/ai/provider-dashboard", icon: Activity },
    { label: "AI Settings", href: "/webapp/ai/settings", icon: Settings },
    { label: "Vector Store", href: "/webapp/ai/vector-store", icon: Database },
    { label: "Test Failover", href: "/webapp/ai/test-failover", icon: TestTube },
  ]
}
```

---

## ✅ Recommended Menu Structure

### Option 1: Dedicated AI Section (Recommended)

```typescript
const MENU_ITEMS: MenuSection[] = [
  {
    items: [
      { label: "Dashboard", href: "/webapp/dashboard", icon: LayoutDashboard, roles: ['all'] },
      { label: "Reports", href: "/webapp/reports/analytics", icon: BarChart, ... },
      { label: "Calendar", href: "/webapp/calendar", icon: Calendar, roles: ['all'] },
    ]
  },
  {
    title: "Operations",
    items: [
      { label: "POS", ... },
      { label: "Bookings", ... },
      // ... existing items
    ]
  },
  {
    title: "Management",
    items: [
      { label: "Customers", ... },
      // ... existing items
    ]
  },
  // ⭐️ NEW: AI & Automation Section
  {
    title: "AI & Automation",
    items: [
      { 
        label: "AI Chat", 
        href: "/webapp/ai/chat", 
        icon: Bot, 
        roles: ['all'],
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
        roles: ['admin', 'super-admin'],
        module: 'enableAiAssistant' 
      },
    ]
  },
  {
    title: "Support",
    items: [
      { label: "Inbox", href: "/webapp/support/inbox", icon: MessageSquare },
      { label: "Tickets", href: "/webapp/support/kanban", icon: Ticket },
    ]
  },
  {
    title: "System",
    items: [
      { label: "Users", ... },
      { label: "Roles", ... },
      { label: "Modules", ... },
      { label: "Preferences", ... },
      { label: "Settings", ... }, // General settings only
    ]
  }
]
```

**Benefits:**
- Clear separation of AI features
- Easy to discover
- Scalable (add more AI tools later)
- Matches industry standards (Intercom, Zendesk)

---

### Option 2: Merge AI into Support (Alternative)

```typescript
{
  title: "Support & AI",
  items: [
    { label: "Inbox", href: "/webapp/support/inbox", icon: MessageSquare },
    { label: "Tickets", href: "/webapp/support/kanban", icon: Ticket },
    { label: "AI Assistant", href: "/webapp/support/ai-assistant", icon: Bot },
    { label: "AI Health", href: "/webapp/support/ai-health", icon: Activity },
  ]
}
```

**Pros:**
- AI used mainly for customer support
- Fewer menu sections

**Cons:**
- AI has broader use (internal chat, data analysis, automation)
- Limits future expansion (AI-powered analytics, AI scheduling, etc.)

**Verdict:** ❌ Not Recommended (too limiting)

---

## 🎯 Recommended Page Structure

### AI Module (`app/(webapp)/webapp/(general)/ai/`)

**Proposed Structure:**
```
ai/
├── chat/
│   └── page.tsx 🆕 AI Chat Interface (Internal use)
├── settings/
│   └── page.tsx 🔄 Move from /settings/ai-assistant
├── provider-dashboard/
│   └── page.tsx ✅ Already exists
├── vector-store/
│   └── page.tsx 🆕 Knowledge Base Management
├── test-failover/
│   └── page.tsx 🆕 Failover Testing UI
└── sync-history/
    └── page.tsx 🆕 Sync Logs & Status
```

**Pages to Create:**

#### 1. AI Chat (`/webapp/ai/chat`) 🆕
- **Purpose:** Internal AI assistant for staff
- **Features:** 
  - Chat with AI about customer queries
  - Quick lookup (service prices, policies)
  - Draft responses for customer support
- **Component:** `<AIChatInterface />`
- **Roles:** `all` (everyone can use)

#### 2. AI Settings (`/webapp/ai/settings`) 🔄
- **Purpose:** AI configuration (move from `/webapp/settings/ai-assistant`)
- **Features:** 
  - Provider selection (OpenAI/Gemini)
  - Model selection (17 models)
  - RAG settings
  - Sync configuration
- **Component:** Existing `AIAssistantSettingsPage` (move)
- **Roles:** `super-manager`, `admin`, `super-admin`

#### 3. Provider Dashboard (`/webapp/ai/provider-dashboard`) ✅
- **Status:** Already exists
- **Purpose:** Real-time health monitoring
- **Features:** Circuit breaker status, success rates, response times

#### 4. Vector Store (`/webapp/ai/vector-store`) 🆕
- **Purpose:** Manage knowledge base
- **Features:**
  - View indexed content (Services, FAQs, Blogs)
  - Manual sync trigger
  - View sync history
  - Search vector store
- **Component:** `<VectorStoreManager />`
- **Roles:** `super-manager`, `admin`, `super-admin`

#### 5. Test Failover (`/webapp/ai/test-failover`) 🆕
- **Purpose:** Test AI provider failover
- **Features:**
  - Run failover test
  - View test results
  - Force failure simulation
  - View circuit breaker states
- **Component:** `<FailoverTester />`
- **Roles:** `admin`, `super-admin` (dev/ops only)

#### 6. Sync History (`/webapp/ai/sync-history`) 🆕
- **Purpose:** View knowledge base sync logs
- **Features:**
  - Table of all sync operations
  - Status (success/failed/running)
  - Duration, chunks synced
  - Error details
- **Component:** `<SyncHistoryTable />`
- **Roles:** `super-manager`, `admin`, `super-admin`

---

## 🔐 Access Control Matrix

### AI Module

| Page | Route | Roles | Module Flag |
|------|-------|-------|-------------|
| AI Chat | `/webapp/ai/chat` | `all` | `enableAiAssistant` |
| AI Settings | `/webapp/ai/settings` | `super-manager`, `admin`, `super-admin` | `enableAiAssistant` |
| Provider Dashboard | `/webapp/ai/provider-dashboard` | `super-manager`, `admin`, `super-admin` | `enableAiAssistant` |
| Vector Store | `/webapp/ai/vector-store` | `super-manager`, `admin`, `super-admin` | `enableAiAssistant` |
| Test Failover | `/webapp/ai/test-failover` | `admin`, `super-admin` | `enableAiAssistant` |
| Sync History | `/webapp/ai/sync-history` | `super-manager`, `admin`, `super-admin` | `enableAiAssistant` |

**Module Flag:** `enableAiAssistant` (add to `module-config` global)

---

### Settings Module (After Cleanup)

| Page | Route | Roles | Purpose |
|------|-------|-------|---------|
| General Settings | `/webapp/settings` | `super-manager`, `branch-manager`, `admin`, `super-admin` | System-wide configs |
| Roles | `/webapp/settings/roles` | `super-manager`, `admin`, `super-admin` | RBAC management |
| ~~AI Assistant~~ | ~~`/webapp/settings/ai-assistant`~~ | ~~Moved~~ | 🔄 Move to `/webapp/ai/settings` |

---

### Support Module (No Changes)

| Page | Route | Roles | Purpose |
|------|-------|-------|---------|
| Inbox | `/webapp/support/inbox` | `super-manager`, `branch-manager`, `receptionist`, `admin`, `super-admin` | Unified inbox |
| Tickets | `/webapp/support/kanban` | `super-manager`, `branch-manager`, `receptionist`, `admin`, `super-admin` | Kanban board |

**Status:** ✅ Already correct

---

## 📝 Implementation Checklist

### Phase 1: Menu Restructuring (Week 1)

- [ ] **Add "AI & Automation" section to Sidebar**
  - File: `components/webapp/Sidebar.tsx`
  - Add new section after "Management", before "Support"
  - Import icons: `Bot`, `Activity`, `Database`, `Zap`

- [ ] **Add module flag `enableAiAssistant`**
  - File: `src/modules/core/globals/ModuleConfig.ts`
  - Add checkbox field for AI Assistant module
  - Default: `true` (enabled)

- [ ] **Update menu items with module flag**
  - All AI menu items should check `enableAiAssistant`
  - Hide entire section if module disabled

### Phase 2: Page Migration (Week 1-2)

- [ ] **Move AI Assistant Settings**
  - From: `app/(webapp)/webapp/(general)/settings/ai-assistant/page.tsx`
  - To: `app/(webapp)/webapp/(general)/ai/settings/page.tsx`
  - Add redirect: `/webapp/settings/ai-assistant` → `/webapp/ai/settings`
  - Update all internal links

- [ ] **Create AI Chat Page**
  - Path: `app/(webapp)/webapp/(general)/ai/chat/page.tsx`
  - Component: `<AIChatInterface />` (new)
  - Features: Chat UI, message history, quick actions

- [ ] **Create Vector Store Page**
  - Path: `app/(webapp)/webapp/(general)/ai/vector-store/page.tsx`
  - Component: `<VectorStoreManager />` (new)
  - Features: View indexed content, manual sync, search

- [ ] **Create Test Failover Page**
  - Path: `app/(webapp)/webapp/(general)/ai/test-failover/page.tsx`
  - Component: `<FailoverTester />` (new)
  - Features: Run tests, view results, simulate failures

- [ ] **Create Sync History Page**
  - Path: `app/(webapp)/webapp/(general)/ai/sync-history/page.tsx`
  - Component: `<SyncHistoryTable />` (new)
  - Features: Table view, filters, error details

### Phase 3: Component Development (Week 2-3)

- [ ] **Build `AIChatInterface` component**
  - Chat UI with message bubbles
  - Integration with `/api/ai/chat`
  - Support context injection (current page, customer)

- [ ] **Build `VectorStoreManager` component**
  - List indexed collections
  - Manual sync buttons
  - Search interface

- [ ] **Build `FailoverTester` component**
  - Test buttons (Simple, Force Failure)
  - Results display with color coding
  - Circuit breaker state visualization

- [ ] **Build `SyncHistoryTable` component**
  - DataTable with filters
  - Fetch from `assistant-sync-history` collection
  - Pagination, sorting

### Phase 4: Testing & Documentation (Week 3-4)

- [ ] **Test all new pages**
  - Verify routing works
  - Check RBAC (hide for unauthorized roles)
  - Test module flag (toggle on/off)

- [ ] **Update documentation**
  - Update `DOCS_MODULE_CUSTOMER_SUPPORT_CENTER.md`
  - Create `DOCS_MODULE_AI_ASSISTANT.md` (separate from Support)
  - Update `PROJECT-STATUS-CURRENT.md`

- [ ] **Update user guides**
  - Screenshot new menu structure
  - Document AI features usage
  - Create admin setup guide

---

## 🎨 UI/UX Recommendations

### 1. **Consistent Icon System**

**AI & Automation Icons:**
- AI Chat: `Bot` (Lucide React)
- Provider Health: `Activity` (existing)
- AI Settings: `Settings` (existing)
- Vector Store: `Database` (new)
- Test Failover: `Zap` (new)
- Sync History: `History` or `RefreshCw` (new)

### 2. **Visual Hierarchy**

**Menu Sections Order (Recommended):**
1. Top Level (Dashboard, Reports, Calendar)
2. Operations (POS, Bookings, Orders, Check-in)
3. Management (Customers, Staff, Inventory, Finance)
4. **AI & Automation** (Chat, Health, Settings, Vector, Testing) ⭐️ NEW
5. Support (Inbox, Tickets)
6. System (Users, Roles, Modules, Settings)

**Rationale:**
- AI positioned before Support (AI powers Support features)
- System section last (admin-only tools)

### 3. **Badge Indicators**

**Add status badges to menu items:**
- AI Chat: Show unread AI suggestions count
- Provider Health: 🟢 Healthy / 🟡 Degraded / 🔴 Down
- Sync History: Show last sync status (Success/Failed)

**Example:**
```tsx
<Link href="/webapp/ai/provider-dashboard">
  <Activity className="h-5 w-5" />
  <span>Provider Health</span>
  <Badge variant={status === 'healthy' ? 'success' : 'warning'}>
    {status}
  </Badge>
</Link>
```

### 4. **Breadcrumb Navigation**

**Add breadcrumbs to all AI pages:**
```
AI & Automation > Provider Health > Details
AI & Automation > Settings > RAG Configuration
```

---

## 📚 Related Documentation

**Current Documentation:**
- `DOCS_MODULE_CUSTOMER_SUPPORT_CENTER.md` - Support Center architecture (includes AI section)
- `AI-MODELS-REFERENCE-GUIDE.md` - AI models documentation
- `AI-FAILOVER-TESTING-GUIDE.md` - Failover testing guide

**Recommended New Documentation:**
- `DOCS_MODULE_AI_ASSISTANT.md` - Dedicated AI Assistant module docs
- `AI-CHAT-USER-GUIDE.md` - How to use AI Chat for staff
- `AI-VECTOR-STORE-GUIDE.md` - Knowledge base management

---

## 🔗 Quick Reference

### Current Routes (Existing)
- `/webapp/settings/ai-assistant` ⚠️ To be moved
- `/webapp/ai/provider-dashboard` ✅ Orphaned (add to menu)
- `/webapp/support/inbox` ✅ Correct
- `/webapp/support/kanban` ✅ Correct

### Proposed Routes (New)
- `/webapp/ai/chat` 🆕
- `/webapp/ai/settings` 🔄 (moved from settings)
- `/webapp/ai/vector-store` 🆕
- `/webapp/ai/test-failover` 🆕
- `/webapp/ai/sync-history` 🆕

### API Endpoints (Supporting)
- `POST /api/ai/chat` ✅ Exists
- `GET /api/ai-health` ✅ Exists
- `GET /api/test-failover` ✅ Exists
- `GET /api/ai/settings` ✅ Exists
- `GET /api/ai/sync-status` ✅ Exists

---

## 🎯 Success Metrics

**After Implementation:**
1. ✅ AI features discoverable (visible in menu)
2. ✅ Logical grouping (all AI pages under `/webapp/ai/`)
3. ✅ Consistent with Support module structure
4. ✅ Clear separation (Settings = system, AI = feature)
5. ✅ Scalable (easy to add new AI tools)

**User Feedback Goals:**
- "I can easily find AI features" (Discoverability)
- "AI tools are logically organized" (Information Architecture)
- "I understand what each AI page does" (Clarity)

---

**Last Updated:** December 4, 2025  
**Status:** ✅ Analysis Complete  
**Next Steps:** Begin Phase 1 (Menu Restructuring)
