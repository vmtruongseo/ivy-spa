# AI System Architecture - IVY Beauty & Spa Platform

**Last Updated:** December 4, 2025
**Status:** In Development

---

## 📊 SYSTEM OVERVIEW

IVY Platform có **2 hệ thống AI riêng biệt** phục vụ 2 mục đích khác nhau:

| Feature | **AI Assistant** (`/api/ai/chat`) | **Customer Support Chatbot** (`/api/chat`) |
|:--------|:-----------------------------------|:-------------------------------------------|
| **Purpose** | Internal staff tool for quick lookups | Public-facing customer support automation |
| **Users** | 👥 IVY Staff (all roles) | 🌍 Customers (public website visitors) |
| **UI Location** | `/webapp/ai/chat` (WebApp admin panel) | Widget on public website (bottom-right corner) |
| **Technology** | Direct OpenAI/Gemini SDK calls | `AIService` with RAG + Intent Analysis |
| **Features** | ✅ Quick Q&A<br>❌ No context<br>❌ No history | ✅ Full RAG (Vector Search)<br>✅ Intent Detection<br>✅ Handoff to human agents<br>✅ Chat history |
| **Database** | ❌ No persistent storage | ✅ `chat-sessions`, `chat-messages` collections |
| **Authentication** | ✅ Required (Staff only) | ❌ Optional (Guest + Auth modes) |
| **Current Status** | ⚠️ Lỗi 500 (API keys issue) | ✅ Hoạt động tốt (Phase 4 complete) |

---

## 🔧 TECHNICAL IMPLEMENTATION

### 1. AI Assistant (Internal Staff Tool)

**File:** `app/api/ai/chat/route.ts`

**Architecture:**
```
┌─────────────────────┐
│ Staff clicks       │
│ "AI Chat" in menu  │
└─────────┬───────────┘
          ↓
┌─────────────────────┐
│ /webapp/ai/chat     │ (UI Page)
│ - Message input     │
│ - Quick actions     │
│ - Reset button      │
└─────────┬───────────┘
          ↓ POST
┌─────────────────────┐
│ /api/ai/chat        │ (API Endpoint)
│ 1. Fetch settings   │
│ 2. Try OpenAI       │
│ 3. Failover Gemini  │
│ 4. Return response  │
└─────────────────────┘
```

**Current Issues:**
- ❌ **Lỗi 401:** OpenAI API key từ DB là placeholder (`your-api*****here`)
- ❌ **Lỗi 404:** Gemini model name sai (`gemini-1.5-pro` không tồn tại)

**Fix Applied (Pending Restart):**
1. Force read API keys from `.env.local` instead of DB
2. Override Gemini model to stable `gemini-pro`
3. Validate keys (reject if contains `your-api`)

---

### 2. Customer Support Chatbot (Public)

**File:** `app/api/chat/route.ts`

**Architecture:**
```
┌─────────────────────┐
│ Customer visits     │
│ ivyspa.com          │
└─────────┬───────────┘
          ↓
┌─────────────────────┐
│ Chat Widget         │ (Bottom-right popup)
│ - Auto-greeting     │
│ - File upload       │
│ - Visitor tracking  │
└─────────┬───────────┘
          ↓ POST
┌─────────────────────┐
│ /api/chat           │ (Smart Routing)
│ 1. Create/Get       │
│    ChatSession      │
│ 2. Save message     │
│ 3. Analyze intent   │
│ 4. AI or Handoff?   │
└─────────┬───────────┘
          ↓
┌─────────────────────┐     ┌─────────────────────┐
│ AIService           │     │ RoutingService      │
│ - RAG Context       │     │ - Find online agent │
│ - Vector Search     │     │ - Assign to queue   │
│ - Generate response │     │ - Notify agent      │
└─────────────────────┘     └─────────────────────┘
```

**Status:** ✅ **Phase 4 Complete**

**Features:**
- ✅ Zalo OA integration
- ✅ Facebook Messenger integration
- ✅ SMS (Twilio) integration
- ✅ WhatsApp (Meta Cloud) integration
- ✅ Unified Agent Inbox
- ✅ Ticket Management
- ✅ Customer 360 View
- ✅ Analytics Dashboard

---

## 🚨 CRITICAL DIFFERENCES

| Aspect | AI Assistant | Customer Support |
|:-------|:-------------|:-----------------|
| **Complexity** | Simple (Direct API call) | Complex (RAG + Intent + Routing) |
| **Context** | No context (stateless) | Full context (RAG from Services/Products/FAQs) |
| **History** | No memory | Persistent chat history in DB |
| **Handoff** | N/A (staff only) | ✅ Auto-escalate to human agent |
| **Security** | Staff auth required | Guest mode + Optional auth |
| **Purpose** | Quick facts for staff | Full customer journey support |

---

## ⚠️ IMPORTANT: NO DUPLICATION

**Question:** "Có bị trùng lặp không?"

**Answer:** ❌ **KHÔNG BỊ TRÙNG LẶP**

Hai hệ thống này phục vụ 2 đối tượng hoàn toàn khác nhau:

1. **AI Assistant** → Công cụ nội bộ cho nhân viên (như "Siri for Staff")
2. **Customer Support** → Chatbot công khai cho khách hàng (như "LiveChat + AI")

**Analogy:**
- AI Assistant = "Google Search" cho staff
- Customer Support = "Zendesk + ChatGPT" cho khách hàng

---

## 🔍 DATA FLOW COMPARISON

### AI Assistant (Simple)
```
User Input → OpenAI API → Response
```

### Customer Support (Complex)
```
User Input 
  ↓
Intent Analysis (AIService)
  ↓
┌─────────────┬─────────────┐
│   Booking?  │  Handoff?   │
├─────────────┼─────────────┤
│ Search      │ Find        │
│ Services    │ Available   │
│ (RAG)       │ Agent       │
├─────────────┼─────────────┤
│ Generate    │ Create      │
│ Response    │ Ticket      │
│ + Booking   │ + Transfer  │
│ Link        │ to Human    │
└─────────────┴─────────────┘
  ↓             ↓
Save to DB    Notify Agent
```

---

## 🐛 BUG REPORT: AI Assistant (Dec 4, 2025)

**Issue:** HTTP 500 Error on `/api/ai/chat`

**Root Causes:**

1. **OpenAI API Key Error (401)**
   ```
   Error: Incorrect API key provided: your-api*****here
   ```
   - **Reason:** `/api/ai/settings` returns placeholder from DB
   - **Expected:** Should read from `process.env.OPENAI_API_KEY`
   - **Fix:** Force env var priority, reject placeholders

2. **Gemini Model Not Found (404)**
   ```
   Error: models/gemini-1.5-pro is not found for API version v1beta
   ```
   - **Reason:** Wrong model name from DB settings
   - **Expected:** Should use stable `gemini-pro`
   - **Fix:** Hardcode fallback to `gemini-pro`

**Files Changed:**
- ✅ `app/api/ai/chat/route.ts` (3 edits)
- ✅ `.env.local` (Added API keys)

**Status:** ⏳ **Fixed in code, pending server restart**

---

## 📋 NEXT STEPS

### AI Assistant (Priority: HIGH)
1. ✅ Add API keys to `.env.local`
2. ✅ Fix key validation logic
3. ✅ Fix Gemini model name
4. ⏳ **Restart server** (Required!)
5. ⏳ Test with `curl` or browser
6. ⏳ Update AI Settings in DB to use correct keys

### Customer Support (Priority: LOW)
- ✅ Already working
- 📝 Consider adding more intents (refund, complaint, etc.)
- 📝 Improve RAG with more data sources

---

## 🔐 SECURITY NOTES

### API Keys Storage

**Current Setup:**
- ✅ `.env` - Master keys (committed to repo for team use)
- ✅ `.env.local` - Local overrides (gitignored)
- ⚠️ Database - Contains placeholders (should NOT be used)

**Best Practice:**
1. **Development:** Use `.env.local`
2. **Production:** Use Vercel Environment Variables
3. **Database:** Remove API keys from `IntegrationSettings` global

### Access Control

**AI Assistant:**
- ✅ Sidebar role check: `roles: ['all']` (all authenticated staff)
- ❌ No API-level auth (assumes internal network)
- 📝 TODO: Add user role verification in `/api/ai/chat`

**Customer Support:**
- ✅ Public endpoint (no auth required for guests)
- ✅ Optional auth (personalized responses if logged in)
- ✅ Rate limiting (10 msg/min per IP)

---

## 📞 SUPPORT CONTACTS

**For AI Assistant Issues:**
- File: `app/api/ai/chat/route.ts`
- Logs: Check server terminal for OpenAI/Gemini errors
- Docs: This file

**For Customer Support Issues:**
- File: `app/api/chat/route.ts`
- Service: `src/modules/support/services/AIService.ts`
- Docs: `docs/DOCS_MODULE_CUSTOMER_SUPPORT_CENTER.md`

---

## 🎯 CONCLUSION

**IVY Platform có 2 hệ thống AI độc lập:**

1. **AI Assistant** - Công cụ nội bộ cho staff (Đang lỗi, cần restart)
2. **Customer Support** - Chatbot công khai cho khách hàng (Hoạt động tốt)

**Không bị trùng lặp** - Mỗi hệ thống có mục đích riêng biệt và cấu trúc code khác nhau.

**Action Required:** Restart server để fix AI Assistant lỗi 500.
