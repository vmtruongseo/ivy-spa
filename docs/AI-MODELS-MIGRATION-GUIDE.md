# AI Model Migration Guide - 2025 Updates

**Quick Reference:** How to upgrade your AI models to latest versions

---

## 🚀 Quick Migration Steps

### **Step 1: Update Settings UI** ✅ COMPLETED

Settings page now includes:
- ✅ OpenAI: 9 models (o1, o1-mini, o3-mini, GPT-4o variants, GPT-4, GPT-3.5)
- ✅ Gemini: 8 models (3 Pro, 2.5 Pro/Flash, 2.0 Flash, 1.5 legacy)

**Location:** `/webapp/settings/ai-assistant`

---

### **Step 2: Choose Your Primary Model**

#### **For IVY Spa Platform - Recommended:**

```typescript
// CURRENT (High Cost)
primaryProvider: 'openai'
openaiModel: 'gpt-4o'  // $2.50/$10 per 1M tokens

// RECOMMENDED (80% Savings)
primaryProvider: 'gemini'
geminiModel: 'gemini-2.5-flash'  // ~$0.0001 per 1K chars
```

**Why Switch?**
- Same quality as GPT-4o
- 80% cheaper
- Faster response times
- 1M token context window (vs 128K)

---

### **Step 3: Configure Fallback**

```typescript
// Recommended Fallback Configuration
fallbackProvider: 'openai'
openaiModel: 'gpt-4o-mini'  // Cheap, reliable backup
enableFallback: true
```

**Benefits:**
- Cost-effective primary (Gemini)
- Reliable backup (OpenAI)
- Automatic failover on errors

---

### **Step 4: Enable Reasoning for Complex Tasks**

```typescript
// For Treatment Planning, Complex Booking Logic
openaiModel: 'o3-mini'  // or 'o1' for maximum quality
```

**Use Cases:**
- Treatment protocol planning
- Multi-appointment scheduling
- Conflict resolution
- Financial calculations

---

## 📊 Migration Scenarios

### **Scenario 1: High-Volume Chat (Current)**

**Before:**
```typescript
primaryProvider: 'openai'
openaiModel: 'gpt-4o'
Cost: ~$100/month for 10M tokens
```

**After:**
```typescript
primaryProvider: 'gemini'
geminiModel: 'gemini-2.5-flash'
Cost: ~$20/month for 10M tokens
```

**Savings:** 80% 💰

---

### **Scenario 2: Image Analysis + Chat**

**Before:**
```typescript
primaryProvider: 'openai'
openaiModel: 'gpt-4o'  // Multimodal
```

**After (Hybrid Approach):**
```typescript
// For image tasks: Keep OpenAI
primaryProvider: 'openai'
openaiModel: 'gpt-4o'

// For text chat: Use Gemini in code
if (!hasImages) {
  // Route to Gemini for text-only
  model: 'gemini-2.5-flash'
}
```

**Savings:** 60% (mixed workload) 💰

---

### **Scenario 3: Complex Reasoning Tasks**

**Before:**
```typescript
openaiModel: 'gpt-4o'  // Not optimized for reasoning
```

**After:**
```typescript
openaiModel: 'o3-mini'  // 5x better at reasoning
// or 'o1' for maximum quality
```

**Benefits:** 
- Better accuracy on complex tasks
- Multi-step problem solving
- Chain-of-thought reasoning

---

## 🔄 Migration Checklist

### **Pre-Migration**

- [ ] Review current usage patterns (check logs)
- [ ] Identify high-volume vs complex tasks
- [ ] Backup current settings
- [ ] Test new models in staging

### **Migration**

- [ ] Update `primaryProvider` in settings
- [ ] Update `geminiModel` to `gemini-2.5-flash`
- [ ] Configure `fallbackProvider` to `openai`
- [ ] Set `enableFallback` to `true`
- [ ] Test chat responses
- [ ] Monitor error rates

### **Post-Migration**

- [ ] Monitor costs (should drop 60-80%)
- [ ] Check response quality
- [ ] Adjust RAG settings if needed
- [ ] Update documentation

---

## ⚠️ Breaking Changes & Compatibility

### **OpenAI Models**

| Old Model | Status | Replacement |
|-----------|--------|-------------|
| `gpt-4` | ⚠️ Legacy | `gpt-4o` or `o3-mini` |
| `gpt-4-turbo` | ⚠️ Legacy | `gpt-4o` |
| `gpt-3.5-turbo` | ⚠️ Consider upgrade | `gpt-4o-mini` (better quality, similar price) |

### **Gemini Models**

| Old Model | Status | Replacement |
|-----------|--------|-------------|
| `gemini-1.5-pro` | ⚠️ Legacy | `gemini-2.5-pro` |
| `gemini-1.5-flash` | ⚠️ Legacy | `gemini-2.5-flash` |
| `gemini-1.0-pro` | ❌ Deprecated | `gemini-2.5-flash` |

**Note:** Legacy models still work but won't receive updates.

---

## 🧪 Testing New Models

### **Quick Test Script**

```bash
# Test in settings UI
1. Navigate to /webapp/settings/ai-assistant
2. Select model from dropdown
3. Click "Save Settings"
4. Open chat widget
5. Ask: "Giải thích liệu trình điều trị mụn cho da dầu"
6. Evaluate response quality

# Check logs
7. Open DevTools Console
8. Look for model name in API calls
9. Verify correct model is being used
```

---

## 💡 Best Practices

### **1. Use Model-Specific Prompts**

```typescript
// For o1/o3 (Reasoning Models)
systemPrompt: "Think step-by-step to solve this problem."

// For GPT-4o (Multimodal)
systemPrompt: "Analyze the image and describe what you see."

// For Gemini Flash (Fast Chat)
systemPrompt: "Provide a quick, concise answer."
```

---

### **2. Set Appropriate Temperature**

```typescript
// Reasoning models (o1, o3)
temperature: 1.0  // Default, don't change

// Chat models (GPT-4o, Gemini)
temperature: 0.7  // Balanced

// Factual Q&A
temperature: 0.3  // More deterministic
```

---

### **3. Monitor Token Usage**

```typescript
// Enable logging
enableLogging: true
logLevel: 'info'

// Check logs for:
- Tokens per request
- Response times
- Error rates
- Cost per session
```

---

## 📈 Expected Results

### **After Migration to Gemini 2.5 Flash**

**Performance:**
- Response time: 20-30% faster ✅
- Quality: Comparable to GPT-4o ✅
- Context retention: Better (1M vs 128K) ✅

**Cost:**
- Monthly savings: 70-80% 💰
- Same request volume
- Better scalability

**Reliability:**
- Uptime: 99.9%+ ✅
- Failover to OpenAI if needed ✅
- No service disruption ✅

---

## 🆘 Troubleshooting

### **Issue: Responses seem lower quality**

**Solution:**
```typescript
// Try adjusting RAG settings
ragTopK: 7  // Increase from 5
ragMinSimilarity: 0.4  // Lower from 0.5

// Or switch to higher-tier model
geminiModel: 'gemini-2.5-pro'  // Instead of flash
```

---

### **Issue: Rate limit errors**

**Solution:**
```typescript
// Enable fallback immediately
enableFallback: true
fallbackProvider: 'openai'

// Or upgrade Gemini tier (free → paid)
// Visit: https://aistudio.google.com/
```

---

### **Issue: Model not found error**

**Check:**
1. Model name spelling (case-sensitive)
2. API key has access to model
3. Region availability (some models region-locked)

---

## 🔗 Quick Links

- **Settings Page:** `/webapp/settings/ai-assistant`
- **Provider Dashboard:** `/webapp/ai/provider-dashboard`
- **Full Reference:** `docs/AI-MODELS-REFERENCE-GUIDE.md`
- **OpenAI Docs:** https://platform.openai.com/docs/models
- **Gemini Docs:** https://ai.google.dev/gemini-api/docs/models

---

**Updated:** December 4, 2025  
**Next Review:** Monthly (or when new models release)
