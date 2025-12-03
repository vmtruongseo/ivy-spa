# Test Cases: Customer Support Center (AI Chatbot)

**Module:** Support Center
**Version:** 1.0
**Date:** December 2, 2025
**Status:** Ready for Testing

> ℹ️ **Note:** These test cases cover the AI Chatbot, Live Widget, and Agent Dashboard UI.

---

## 🧪 1. AI Chatbot Logic (Backend)

**Target:** `src/modules/support/services/AIService.ts` & `/api/chat`

| ID | Test Case | Pre-condition | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AI-01** | **General Greeting** | Server running | Send POST `/api/chat` with `{"message": "Xin chào"}` | JSON response `{"reply": "..."}` containing a polite greeting in Vietnamese. | ⬜ |
| **AI-02** | **Service Inquiry (RAG)** | Service "Trị mụn" exists in DB | Send `{"message": "Giá trị mụn bao nhiêu?"}` | Response includes the price and details of "Trị mụn" fetched from DB. | ⬜ |
| **AI-03** | **Promotion Inquiry (RAG)** | Active Promotion "SALE10" exists | Send `{"message": "Có khuyến mãi gì không?"}` | Response mentions the "SALE10" promotion code and details. | ⬜ |
| **AI-04** | **Unknown Information** | No context provided | Send `{"message": "Thời tiết hôm nay thế nào?"}` | Response politely states that it only knows about IVY Spa services. | ⬜ |
| **AI-05** | **Empty Message** | N/A | Send `{"message": ""}` | HTTP 400 Error: "Message is required". | ⬜ |
| **AI-06** | **Language Detection** | N/A | Send `{"message": "Hello, what is the price?"}` | Response is in English (if configured) or polite fallback. | ⬜ |

## 💬 2. Live Chat Widget (Frontend)

**Target:** `src/modules/support/components/ChatWidget.tsx` (Website)

| ID | Test Case | Pre-condition | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UI-01** | **Widget Visibility** | Website Homepage | Load the homepage. | The floating chat bubble (Tiffany Blue) appears in the bottom-right corner. | ⬜ |
| **UI-02** | **Open/Close** | Widget Visible | Click the bubble icon. | Chat window opens with animation. Click 'X' or Minimize to close. | ⬜ |
| **UI-03** | **Send Message** | Chat Window Open | Type "Test" and press Enter. | 1. User message appears immediately.<br>2. "Typing..." indicator appears.<br>3. Bot response appears after delay. | ⬜ |
| **UI-04** | **Auto-Scroll** | Many messages | Send multiple messages to fill the view. | Chat window automatically scrolls to the newest message. | ⬜ |
| **UI-05** | **Persist State** | Chat Open | Navigate to another page (e.g., /services). | Widget should remain present (state reset is acceptable for MVP, but persistence is better). | ⬜ |

## 📨 3. Agent Inbox (Dashboard UI)

**Target:** `src/modules/support/components/AgentInbox.tsx` (Admin)

| ID | Test Case | Pre-condition | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DB-01** | **Session List** | Mock Data | Open `/webapp/support/inbox`. | List of active conversations is displayed on the left sidebar. | ⬜ |
| **DB-02** | **Select Session** | Session List Visible | Click on a user (e.g., "Nguyễn Văn A"). | Main chat area updates to show history with that user. Customer info panel appears on right. | ⬜ |
| **DB-03** | **Filter Status** | N/A | Click "Chưa đọc" (Unread) filter pill. | List filters to show only unread messages (UI simulation). | ⬜ |
| **DB-04** | **Reply Interface** | Session Selected | Type in the textarea and click Send. | Message appears in the chat stream (UI simulation). | ⬜ |
| **DB-05** | **Customer Info** | Session Selected | Check Right Sidebar. | Shows Name, Phone, Tags (VIP), and Notes. | ⬜ |

## 📋 4. Ticket Kanban (Dashboard UI)

**Target:** `src/modules/support/components/TicketKanban.tsx` (Admin)

| ID | Test Case | Pre-condition | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **KB-01** | **Board Rendering** | Open Page | Go to `/webapp/support/kanban`. | 4 Columns appear: "Mới tiếp nhận", "Đang xử lý", "Chờ phản hồi", "Đã giải quyết". | ⬜ |
| **KB-02** | **Card Details** | Cards Visible | Observe a ticket card. | Shows Title, Customer Name, Priority Badge (Red/Orange/Green), and Tags. | ⬜ |
| **KB-03** | **Add Ticket** | N/A | Click "Thêm thẻ mới" (Add New). | (If implemented) A modal or input appears to create a ticket. | ⬜ |

## 🔌 5. Channel Integrations (Adapters)

**Target:** `src/modules/support/adapters/*`

| ID | Test Case | Pre-condition | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CH-01** | **Zalo Webhook** | Zalo App Configured | Simulate POST to webhook with Zalo payload. | `ZaloAdapter.normalizePayload` correctly extracts text and sender ID. | ⬜ |
| **CH-02** | **Facebook Webhook** | FB App Configured | Simulate POST to webhook with FB payload. | `FacebookAdapter.normalizePayload` correctly extracts text and sender ID. | ⬜ |
| **CH-03** | **Factory Selection** | N/A | Call `ChannelFactory.getAdapter('zalo')`. | Returns an instance of `ZaloAdapter`. | ⬜ |

## 🏢 6. Internal Chat (Staff Communication)

**Target:** `src/modules/support/components/AgentInbox.tsx` & `/api/internal-chats`

| ID | Test Case | Pre-condition | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **IC-01** | **Switch Tab** | Agent Inbox Open | Click "Staff" tab in sidebar. | List switches to show internal chats (Direct, Group, Department). | ⬜ |
| **IC-02** | **Create Group** | Staff Tab Active | Click "+" button -> "Create Group". Enter name, select members, click Create. | New group appears in list. | ⬜ |
| **IC-03** | **Department Chat** | Staff Tab Active | Check list for "Department Team". | If user belongs to a department, their department chat should be visible automatically. | ⬜ |
| **IC-04** | **Direct Message** | Staff Tab Active | Select a staff member from list (if available) or create new direct chat. | Chat opens. Messages sent are private between two staff. | ⬜ |

---

## 🐛 Known Limitations (MVP)

1.  **Inbox Real-time:** The Agent Inbox currently uses **Mock Data**. It does not yet fetch real `ChatSessions` from the database.
2.  **Auth Context:** The AI currently runs in **Guest Mode** (Public Context only). It cannot yet answer "What is my booking status?" for logged-in users.
3.  **Zalo/FB:** Adapters are implemented but require **App Credentials** in `.env` and Webhook configuration in the respective developer portals to function.
