# AI & Automation Module - User Guide

**Last Updated:** December 4, 2025  
**Module:** AI & Automation  
**Location:** `/webapp/ai/*`

---

## 📋 Overview

The AI & Automation module provides intelligent tools for IVY Beauty & Spa staff to improve efficiency and customer service quality. All features are powered by dual AI providers (OpenAI + Gemini) with automatic failover.

---

## 🗂️ Module Structure

```
/webapp/ai/
├── chat/                   🤖 AI Chat Interface
├── provider-dashboard/     📊 Provider Health Monitoring
├── settings/              ⚙️ AI Configuration (redirects to /webapp/settings/ai-assistant)
├── vector-store/          🗄️ Knowledge Base Management
├── test-failover/         ⚡ Failover Testing (Dev/Ops)
└── sync-history/          📜 Sync Operation Logs
```

---

## 🔐 Access Control

| Page | Route | Roles | Purpose |
|------|-------|-------|---------|
| **AI Chat** | `/webapp/ai/chat` | ALL | Internal AI assistant |
| **Provider Health** | `/webapp/ai/provider-dashboard` | Super Manager, Branch Manager, Admin, Super Admin | Health monitoring |
| **AI Settings** | `/webapp/settings/ai-assistant` | Super Manager, Admin, Super Admin | Configuration |
| **Vector Store** | `/webapp/ai/vector-store` | Super Manager, Admin, Super Admin | Knowledge management |
| **Test Failover** | `/webapp/ai/test-failover` | Admin, Super Admin | Testing only |
| **Sync History** | `/webapp/ai/sync-history` | Super Manager, Admin, Super Admin | Logs |

---

## 🤖 1. AI Chat (`/webapp/ai/chat`)

### Purpose
Internal AI assistant for staff to:
- Look up service prices, policies, treatment procedures
- Draft professional customer responses
- Get product recommendations
- Answer questions about spa operations

### How to Use

1. **Navigate:** Click "AI Chat" in sidebar menu
2. **Ask Questions:** Type your question in the text area
3. **Quick Actions:** Use pre-defined buttons for common queries:
   - Giá dịch vụ (Service prices)
   - Chính sách (Policies)
   - Tư vấn sản phẩm (Product recommendations)
   - Soạn phản hồi (Draft responses)
4. **Send:** Press Enter or click Send button
5. **View Response:** AI will reply with relevant information

### Tips
- Be specific in your questions for accurate answers
- Example: "Giá liệu trình trị mụn cho da dầu?" instead of just "Giá?"
- Use "Soạn câu trả lời..." to generate professional customer responses

### Keyboard Shortcuts
- **Enter:** Send message
- **Shift+Enter:** New line (without sending)

---

## 📊 2. Provider Health (`/webapp/ai/provider-dashboard`)

### Purpose
Monitor real-time health of AI providers (OpenAI and Gemini):
- Circuit breaker states
- Success/error rates
- Average response times
- System status

### How to Use

1. **Navigate:** Click "Provider Health" in sidebar
2. **View Dashboard:** See real-time metrics for both providers
3. **Check Circuit Breaker:** 
   - 🟢 CLOSED = Healthy (all requests go through)
   - 🟡 HALF_OPEN = Testing recovery
   - 🔴 OPEN = Down (requests blocked)
4. **Monitor Trends:** Track success rates and response times

### When to Check
- Before important customer interactions
- When AI Chat seems slow or failing
- During system health reviews

---

## ⚙️ 3. AI Settings (`/webapp/settings/ai-assistant`)

### Purpose
Configure AI providers, models, and RAG (Retrieval-Augmented Generation) settings.

### How to Use

1. **Navigate:** Click "AI Settings" in sidebar
2. **Select Provider:** Choose primary provider (OpenAI or Gemini)
3. **Choose Model:** Select from 17+ available models
4. **Configure RAG:**
   - Enable/disable RAG
   - Set Top K results (default: 5)
   - Set similarity threshold (default: 0.5)
5. **Sync Settings:**
   - Auto-sync: On/Off
   - Sync interval: Minutes
   - Sync on content change: Yes/No
6. **Save:** Click "Save Settings"

### Best Practices
- Use Gemini for cost-effective operations
- Use OpenAI GPT-4 for complex reasoning
- Enable RAG for accurate, context-aware responses
- Set auto-sync for real-time knowledge updates

---

## 🗄️ 4. Vector Store (`/webapp/ai/vector-store`)

### Purpose
Manage the knowledge base that powers AI responses:
- View indexed content
- Trigger manual syncs
- Search vector database
- Monitor collection statistics

### How to Use

1. **Navigate:** Click "Vector Store" in sidebar
2. **View Stats:** Check total chunks, database size, last sync time
3. **Manual Sync:** Click "Manual Sync" to update knowledge base
4. **Search Vectors:** Use search box to find content semantically
5. **View Collections:** See breakdown by type (Services, Products, Blogs, etc.)

### When to Sync
- After adding new services/products
- After updating policies or FAQs
- After publishing new blog posts
- When AI responses seem outdated

### Collections Synced
- ✅ Services (treatments, procedures)
- ✅ Products (retail items)
- ✅ Blogs (articles, guides)
- ✅ Pages (static content)
- ✅ Locations (spa locations)
- ✅ Staff (team members)
- ✅ Knowledge Base (policies, FAQs)

---

## ⚡ 5. Test Failover (`/webapp/ai/test-failover`)

**⚠️ Admin/Dev Only**

### Purpose
Test the automatic failover mechanism between AI providers.

### How to Use

1. **Navigate:** Click "Test Failover" in sidebar
2. **Run Normal Test:** Click "Run Normal Test"
   - Tests with current settings
   - Verifies primary provider works
3. **Simulate Failure:** Click "Simulate Failure"
   - Forces primary to fail
   - Checks fallback to secondary provider
4. **View Results:**
   - Primary attempt (status, response time, error)
   - Fallback attempt (if triggered)
   - Circuit breaker states
   - Total response time

### When to Test
- After changing AI settings
- Before major events (promotions, launches)
- After provider API updates
- During monthly system health checks

---

## 📜 6. Sync History (`/webapp/ai/sync-history`)

### Purpose
View detailed logs of all knowledge base sync operations.

### How to Use

1. **Navigate:** Click "Sync History" in sidebar
2. **View Stats:** Check success rate, average duration, total operations
3. **Browse Table:** See detailed sync records:
   - Timestamp
   - Status (success, failed, partial, running)
   - Provider used
   - Chunks synced
   - Duration
   - Collections processed
   - Error messages (if failed)
4. **Refresh:** Click "Refresh" for latest data

### Troubleshooting Failed Syncs
- Check error message in table
- Verify API keys in AI Settings
- Check Provider Health dashboard
- Contact admin if issue persists

---

## 🚨 Common Issues & Solutions

### Issue: AI Chat not responding
**Solution:**
1. Check Provider Health dashboard
2. Verify at least one provider is healthy (CLOSED state)
3. Try refreshing the page
4. Check AI Settings (ensure enableFallback is ON)

### Issue: Outdated AI responses
**Solution:**
1. Go to Vector Store page
2. Click "Manual Sync"
3. Wait for sync to complete
4. Verify last sync time updated

### Issue: "Module disabled" message
**Solution:**
1. Admin needs to enable "AI Assistant & Automation" in Modules settings
2. Navigate to `/webapp/modules`
3. Find "Enable AI Assistant & Automation" checkbox
4. Toggle ON

### Issue: Vector Store shows 0 chunks
**Solution:**
1. Run first sync from Vector Store page
2. Wait 15-60 seconds for completion
3. Refresh page to see updated count

---

## 📊 Usage Analytics

### Success Metrics
- **AI Chat Usage:** Track daily conversations per staff
- **Response Accuracy:** Monitor customer satisfaction after using AI-drafted responses
- **Time Saved:** Average time saved per query (est. 2-5 minutes)
- **Sync Success Rate:** Target >95% success rate

### Best Practices for Teams
1. **Morning Check:** Team lead checks Provider Health each morning
2. **Weekly Sync:** Sync knowledge base every Monday
3. **Training:** New staff complete AI Chat tutorial
4. **Feedback:** Report inaccurate responses to admin for training data

---

## 🔧 Admin Configuration

### Module Toggle
- **Path:** `/webapp/modules`
- **Setting:** "Enable AI Assistant & Automation"
- **Default:** ON (true)
- **Impact:** Hides entire AI & Automation section when OFF

### Role-Based Access
Defined in `components/webapp/Sidebar.tsx`:
```typescript
{ 
  label: "AI Chat", 
  href: "/webapp/ai/chat", 
  icon: Bot, 
  roles: ['all'], // Everyone
  module: 'enableAiAssistant' 
},
{ 
  label: "Vector Store", 
  href: "/webapp/ai/vector-store", 
  icon: Database, 
  roles: ['super-manager', 'admin', 'super-admin'], // Managers only
  module: 'enableAiAssistant' 
}
```

---

## 📚 Related Documentation

- **API Documentation:** `docs/AI-FAILOVER-TESTING-GUIDE.md`
- **Menu Analysis:** `docs/WEBAPP-MENU-STRUCTURE-ANALYSIS.md`
- **Module Architecture:** `docs/DOCS_MODULE_CUSTOMER_SUPPORT_CENTER.md`
- **Implementation Guide:** `docs/IMPLEMENTATION-GUIDE-BOOKING-ORDER.md`

---

## 🆘 Support

**For Technical Issues:**
- Contact: IT Admin
- Email: it@ivybeautyspa.com
- Phone: Ext. 101

**For AI Training/Data Issues:**
- Contact: Operations Manager
- Update knowledge base via PayloadCMS Admin
- Trigger manual sync after updates

---

**Version:** 1.0  
**Module Status:** ✅ Production Ready  
**Last Updated:** December 4, 2025
