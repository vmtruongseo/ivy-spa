# 📊 WebApp Pages Analysis & Implementation Plan

**Date:** December 8, 2025
**Status:** Planning
**Objective:** Analyze the expanded WebApp Sidebar, identify missing backend collections, and define a checklist for implementing the corresponding UI pages.

---

## 1. 🚨 Gap Analysis (Sidebar vs. Backend)

The following table maps the new Sidebar items to existing PayloadCMS collections.

### Legend
*   ✅ **Ready:** Collection exists.
*   ❌ **Missing:** Collection needs to be created in Payload.
*   ⚠️ **System/Log:** Collection exists but might not need a standalone page (view via parent).

### 1.1 Operations Module
| Sidebar Item | Route | Collection | Status | Action |
| :--- | :--- | :--- | :--- | :--- |
| **POS** | `/webapp/pos` | N/A (UI Only) | ✅ | Page Exists |
| **Bookings** | `/webapp/bookings` | `bookings` | ✅ | Page Exists |
| **Orders** | `/webapp/orders` | `orders` | ✅ | Page Exists |
| **Check-in** | `/webapp/checkin/quick` | N/A (UI Only) | ✅ | Page Exists |
| **Rooms** | `/webapp/operations/rooms` | `rooms` | ❌ | **Create Collection** |
| **Signed Consents** | `/webapp/operations/signed-consents` | `signed-consents` | ✅ | Create List Page |
| **Consent Forms** | `/webapp/operations/consent-forms` | `consent-forms` | ❌ | **Create Collection** (Templates) |

### 1.2 CRM & EMR Module
| Sidebar Item | Route | Collection | Status | Action |
| :--- | :--- | :--- | :--- | :--- |
| **Customers** | `/webapp/customers` | `customers` | ✅ | Page Exists |
| **Memberships** | `/webapp/crm/memberships` | `memberships` | ❌ | **Create Collection** |
| **Loyalty Points** | `/webapp/crm/loyalty` | `loyalty-points` | ❌ | **Create Collection** (Log) |
| **Beauty Journeys** | `/webapp/crm/beauty-journeys` | `beauty-journeys` | ✅ | Create List Page |
| **Treatment Records** | `/webapp/emr/records` | `treatment-records` | ✅ | Create List Page |
| **Treatment Courses** | `/webapp/emr/courses` | `treatment-courses` | ✅ | Create List Page |
| **Prescriptions** | `/webapp/emr/prescriptions` | `prescriptions` | ❌ | **Create Collection** |
| **Surveys** | `/webapp/crm/surveys` | `surveys` | ✅ | Create List Page |

### 1.3 Catalog & Content Module
| Sidebar Item | Route | Collection | Status | Action |
| :--- | :--- | :--- | :--- | :--- |
| **Services** | `/webapp/services` | `services` | ✅ | Page Exists |
| **Products** | `/webapp/products` | `products` | ✅ | Page Exists |
| **Packages** | `/webapp/services/packages` | `packages` | ✅ | Create List Page |
| **Categories** | `/webapp/catalog/categories` | `categories` | ❌ | **Create Collection** |
| **Blogs** | `/webapp/content/blogs` | `posts` | ❌ | **Create Collection** (Rename Pages?) |
| **Media** | `/webapp/content/media` | `media` | ❌ | **Create Collection** |
| **Videos** | `/webapp/content/videos` | `videos` | ❌ | **Create Collection** |
| **Galleries** | `/webapp/content/galleries` | `galleries` | ❌ | **Create Collection** |
| **FAQs** | `/webapp/content/faqs` | `faqs` | ❌ | **Create Collection** |

### 1.4 Marketing Module
| Sidebar Item | Route | Collection | Status | Action |
| :--- | :--- | :--- | :--- | :--- |
| **Overview** | `/webapp/marketing` | N/A (Dashboard) | ❌ | Create Dashboard |
| **Reviews** | `/webapp/marketing/reviews` | `reviews` | ✅ | Create List Page |
| **Promotions** | `/webapp/marketing/promotions` | `promotions` | ❌ | **Create Collection** |
| **Coupons** | `/webapp/marketing/coupons` | `coupons` | ✅ | Create List Page |
| **Vouchers** | `/webapp/marketing/vouchers` | `vouchers` | ✅ | Create List Page |
| **Campaigns** | `/webapp/marketing/campaigns` | `campaigns` | ✅ | Create List Page |
| **Popups** | `/webapp/marketing/popups` | `popups` | ✅ | Create List Page |

### 1.5 Staff & HR Module
| Sidebar Item | Route | Collection | Status | Action |
| :--- | :--- | :--- | :--- | :--- |
| **Staff List** | `/webapp/staff` | `users` (role=staff) | ✅ | Create List Page |
| **Shifts** | `/webapp/staff/shifts` | `rosters` | ✅ | Create List Page |
| **Attendance** | `/webapp/staff/attendance-manager` | `attendance` | ✅ | Create List Page |
| **Leave Requests** | `/webapp/staff/leave-requests` | `leave-requests` | ✅ | Create List Page |
| **My Attendance** | `/webapp/staff/attendance` | `attendance` | ✅ | Create Personal View |
| **My Tasks** | `/webapp/my-tasks` | N/A (Aggregated) | ❌ | Create Dashboard |
| **My Earnings** | `/webapp/my-earnings` | `commission-records` | ✅ | Create Personal View |

### 1.6 Finance & Inventory Module
| Sidebar Item | Route | Collection | Status | Action |
| :--- | :--- | :--- | :--- | :--- |
| **Finance** | `/webapp/finance` | N/A (Dashboard) | ❌ | Create Dashboard |
| **Invoices** | `/webapp/finance/invoices` | `invoices` | ❌ | **Create Collection** |
| **Payments** | `/webapp/finance/payments` | `payments` | ❌ | **Create Collection** |
| **Transactions** | `/webapp/finance/transactions` | `transactions` | ❌ | **Create Collection** |
| **Inventory** | `/webapp/inventory` | `stock-levels` | ✅ | Create List Page |
| **Purchase Orders** | `/webapp/inventory/purchase-orders` | `purchase-orders` | ✅ | Create List Page |
| **Expenses** | `/webapp/finance/expenses` | `expenses` | ✅ | Create List Page |
| **Cash Drawers** | `/webapp/finance/cash-drawers` | `cash-drawers` | ❌ | **Create Collection** |
| **Commission** | `/webapp/commission` | `commission-records` | ✅ | Create List Page |
| **Tip Payouts** | `/webapp/tips` | `tip-records` | ✅ | Create List Page |

### 1.7 AI & Automation Module
| Sidebar Item | Route | Collection | Status | Action |
| :--- | :--- | :--- | :--- | :--- |
| **AI Chat** | `/webapp/ai/chat` | N/A (UI) | ✅ | Page Exists |
| **Provider Health** | `/webapp/ai/provider-dashboard` | N/A (UI) | ✅ | Page Exists |
| **AI Settings** | `/webapp/settings/ai-assistant` | `globals` | ✅ | Page Exists |
| **Vector Store** | `/webapp/ai/vector-store` | N/A (UI) | ✅ | Page Exists |
| **Knowledge Base** | `/webapp/ai/knowledge-base` | `knowledge-base` | ✅ | Create List Page |
| **Cost Metrics** | `/webapp/ai/costs` | `ai-cost-metrics` | ✅ | Create List Page |
| **Test Failover** | `/webapp/ai/test-failover` | N/A (UI) | ✅ | Page Exists |
| **Sync History** | `/webapp/ai/sync-history` | `assistant-sync-history` | ✅ | Create List Page |

### 1.8 Support Module
| Sidebar Item | Route | Collection | Status | Action |
| :--- | :--- | :--- | :--- | :--- |
| **Inbox** | `/webapp/support/inbox` | `chat-messages` | ✅ | Create Inbox UI |
| **Tickets** | `/webapp/support/kanban` | `tickets` | ❌ | **Create Collection** |
| **Chat Sessions** | `/webapp/support/sessions` | `chat-sessions` | ✅ | Create List Page |
| **Canned Responses** | `/webapp/support/canned-responses` | `canned-responses` | ✅ | Create List Page |
| **Channel Configs** | `/webapp/support/channels` | `channel-configs` | ✅ | Create List Page |

### 1.9 Website Management Module (New)
| Sidebar Item | Route | Collection | Status | Action |
| :--- | :--- | :--- | :--- | :--- |
| **Menus** | `/webapp/content/menus` | `navigation` | ✅ | Create List Page |
| **Pages** | `/webapp/content/pages` | `pages` | ✅ | Create List Page |
| **Home Slider** | `/webapp/content/home-slider` | `home-page` (Global) | ✅ | Create Editor Page |

---

## 2. 📝 Implementation Checklist

### Phase 1: Backend Gaps (Create Missing Collections)
- [ ] **Operations:** `Rooms`, `ConsentForms` (Templates).
- [ ] **CRM:** `Memberships`, `LoyaltyPoints`, `Prescriptions`.
- [ ] **Catalog:** `Categories`, `Posts` (Blogs), `Media`, `Videos`, `Galleries`, `FAQs`.
- [ ] **Marketing:** `Promotions`.
- [ ] **Finance:** `Invoices`, `Payments`, `Transactions`, `CashDrawers`.
- [ ] **Support:** `Tickets`.

### Phase 2: List Pages (Standard CRUD)
*Use the `ResourceListView` template for these.*

- [ ] **Website:** Menus, Pages, Home Slider.
- [ ] **Operations:** Signed Consents.
- [ ] **CRM:** Beauty Journeys, Treatment Records, Treatment Courses, Surveys.
- [ ] **Catalog:** Packages.
- [ ] **Marketing:** Reviews, Coupons, Vouchers, Campaigns, Popups.
- [ ] **Staff:** Staff List, Shifts, Attendance, Leave Requests.
- [ ] **Finance:** Inventory (Stock Levels), Purchase Orders, Expenses, Commission, Tips.
- [ ] **AI:** Knowledge Base, Cost Metrics, Sync History.
- [ ] **Support:** Chat Sessions, Canned Responses, Channel Configs.

### Phase 3: Complex Dashboards & Views
- [ ] **Marketing Overview:** Dashboard with charts.
- [ ] **Finance Overview:** Dashboard with charts.
- [ ] **Support Inbox:** Chat interface (not just a list).
- [ ] **My Tasks:** Aggregated view for staff.
- [ ] **My Earnings:** Personal commission view.

---

## 3. 🧹 Cleanup & Optimization

### 3.1 Hidden Collections (No Sidebar Item)
These collections serve as data logs or relations and do not need a top-level menu:
*   `AuditLogs` (View in System Settings or per-item history).
*   `CampaignLogs` (View in Campaign Detail).
*   `StockMovements` (View in Product Detail).
*   `InternalChats` (Part of Inbox).
*   `PaymentMethods` (Settings).
*   `ShippingMethods` (Settings).
*   `Suppliers` (Inventory Settings).

### 3.2 Role-Based Access Control (RBAC)
Ensure all new pages check permissions:
*   `read` access for List Pages.
*   `create` access for "New" buttons.
*   `update` access for Edit actions.
