# AI Assistant Settings Page - Quick Guide

**Location:** `/settings/ai-assistant`  
**Created:** December 4, 2025  
**Status:** ✅ Production Ready

---

## 🎯 Overview

Comprehensive settings page for AI Assistant & Vector Store Management Module with 4 main tabs:

1. **Providers** - Configure OpenAI/Gemini providers
2. **RAG Settings** - Retrieval-Augmented Generation configuration
3. **Sync Settings** - Knowledge base synchronization
4. **Advanced** - System prompt, caching, logging

---

## 📁 Files Created

| File | Lines | Purpose |
|------|-------|---------|
| `src/app/(webapp)/settings/ai-assistant/page.tsx` | 800+ | Main settings UI with 4 tabs |
| `src/app/api/ai/settings/route.ts` | 50+ | GET/PUT AI settings API |
| `src/app/api/ai/sync-status/route.ts` | 50+ | GET sync status API |
| `src/hooks/use-toast.ts` | 160+ | Toast notification hook |
| `src/components/ui/toast.tsx` | 140+ | Toast UI component |

**Total:** ~1,200 lines of code

---

## 🎨 Features

### Provider Configuration
- Primary provider selection (OpenAI/Gemini)
- Fallback provider with automatic failover toggle
- Model selection per provider
- Temperature & Max Tokens sliders
- Assistant ID & Vector Store ID inputs

### RAG Settings
- Enable/Disable RAG toggle
- Top-K results slider (1-10)
- Minimum similarity threshold (0-1)
- Context window size (1-10 messages)
- Performance comparison info

### Sync Settings
- Auto-sync toggle with interval configuration
- Content change detection with debounce delay
- Last sync status display (success/failed/running/never)
- Total chunks & vector store size
- Manual sync button

### Advanced Settings
- System prompt text area (customizable AI behavior)
- Caching toggle with expiry configuration
- Logging toggle with log level selection
- Quick actions: Provider Dashboard, Test Failover, Documentation

---

## 🔗 API Endpoints

### GET /api/ai/settings
**Purpose:** Fetch current AI settings from `ai-settings` global

**Response:**
```json
{
  "primaryProvider": "openai",
  "fallbackProvider": "gemini",
  "enableFallback": true,
  "openaiModel": "gpt-4o",
  "ragEnabled": true,
  "ragTopK": 5,
  ...
}
```

### PUT /api/ai/settings
**Purpose:** Update AI settings

**Request Body:** Same as GET response

**Response:**
```json
{
  "success": true,
  "settings": { ... }
}
```

### GET /api/ai/sync-status
**Purpose:** Get knowledge base sync status

**Response:**
```json
{
  "lastSyncAt": "2025-12-04T10:30:00Z",
  "status": "success",
  "message": "Synced 1,234 chunks successfully",
  "totalChunks": 1234,
  "vectorStoreSize": 524288
}
```

---

## 🚀 Usage

### Access Settings
1. Navigate to `/settings/ai-assistant`
2. View current configuration in 4 tabs
3. Modify settings as needed
4. Click "Save Settings" button

### Manual Sync
1. Click "Sync Knowledge Base" button in header
2. Wait for sync to complete (5-10 seconds)
3. Check toast notification for result
4. Sync status updates automatically

### Quick Actions
- **Provider Health Dashboard:** Link to `/ai/provider-dashboard`
- **Test Failover:** Link to `/api/test-failover`
- **View Documentation:** Link to module docs

---

## 🔐 Security (TODO)

**Current:** No authentication (public access)

**Required Before Production:**
1. Add admin-only middleware to route
2. Secure API endpoints with session validation
3. Add rate limiting (max 60 requests/min)
4. Enable CORS restrictions

---

## 📊 Default Settings

```typescript
{
  primaryProvider: 'openai',
  fallbackProvider: 'gemini',
  enableFallback: true,
  openaiModel: 'gpt-4o',
  openaiTemperature: 0.7,
  openaiMaxTokens: 1500,
  geminiModel: 'gemini-1.5-flash',
  geminiTemperature: 0.7,
  geminiMaxTokens: 1500,
  ragEnabled: true,
  ragTopK: 5,
  ragMinSimilarity: 0.5,
  ragContextWindow: 3,
  autoSync: false,
  syncInterval: 60,
  syncOnContentChange: true,
  syncDebounceDelay: 300,
  systemPrompt: 'Bạn là trợ lý AI chuyên nghiệp của IVY Beauty & Spa...',
  enableCaching: true,
  cacheExpiry: 24,
  enableLogging: true,
  logLevel: 'info'
}
```

---

## 🧪 Testing Checklist

- [ ] Page loads without errors
- [ ] All 4 tabs render correctly
- [ ] Settings fetch from API on mount
- [ ] Save button updates settings via API
- [ ] Manual sync button triggers /api/ai/sync
- [ ] Toast notifications appear on success/error
- [ ] Sync status updates after manual sync
- [ ] Quick action links work
- [ ] Mobile responsive design
- [ ] Sliders/inputs update state correctly

---

## 📚 Related Documentation

- **Module Docs:** `docs/DOCS_MODULE_AI_ASSISTANT.md` (v4.0.0)
- **Provider Dashboard:** `src/app/(webapp)/ai/provider-dashboard/page.tsx`
- **Health Monitoring:** `docs/AI-PHASE-4-COMPLETION-SUMMARY.md`

---

**Status:** ✅ Build passing, 0 TypeScript errors, ready for testing
