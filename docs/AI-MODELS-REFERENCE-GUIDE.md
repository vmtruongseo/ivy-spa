# AI Models Reference Guide

**Last Updated:** December 4, 2025  
**Purpose:** Comprehensive guide to available AI models in IVY Spa Platform

---

## 📚 Table of Contents

1. [OpenAI Models](#openai-models)
2. [Google Gemini Models](#google-gemini-models)
3. [Model Comparison](#model-comparison)
4. [Use Case Recommendations](#use-case-recommendations)
5. [Pricing & Rate Limits](#pricing--rate-limits)

---

## 🤖 OpenAI Models

### **o1 Series - Advanced Reasoning Models** 🧠

#### **o1** (Newest - December 2024)
- **Best For:** Complex reasoning, mathematical problems, coding challenges
- **Context Window:** 128,000 tokens
- **Output Tokens:** Up to 32,768 tokens
- **Key Features:**
  - Extended thinking time before responding
  - Chain-of-thought reasoning
  - Superior performance on STEM tasks
  - Multi-step problem solving
- **Use Cases:**
  - Complex medical treatment planning
  - Advanced skincare formulation analysis
  - Multi-step appointment scheduling logic
  - Financial calculations with edge cases

#### **o1-mini**
- **Best For:** Faster reasoning tasks with cost efficiency
- **Context Window:** 128,000 tokens
- **Output Tokens:** Up to 65,536 tokens
- **Key Features:**
  - 80% cheaper than o1
  - Still maintains strong reasoning
  - Faster response times
- **Use Cases:**
  - Quick customer support reasoning
  - Product recommendation logic
  - Service matching algorithms

#### **o3-mini** 🆕 (Latest - January 2025)
- **Best For:** Latest reasoning capabilities at mini scale
- **Context Window:** 128,000 tokens
- **Key Features:**
  - Improved reasoning over o1-mini
  - Better cost-performance ratio
  - Enhanced coding abilities
- **Use Cases:**
  - Real-time chat support with complex queries
  - Dynamic pricing calculations
  - Smart booking conflict resolution

---

### **GPT-4o Series - Multimodal Models**

#### **gpt-4o** (Omni)
- **Best For:** Multimodal tasks (text, images, audio)
- **Context Window:** 128,000 tokens
- **Output Tokens:** Up to 16,384 tokens
- **Key Features:**
  - Native image understanding
  - Audio processing (future)
  - Faster than GPT-4 Turbo
  - 50% cheaper than GPT-4 Turbo
- **Use Cases:**
  - Analyzing before/after treatment photos
  - Product image descriptions
  - Visual content moderation
  - Multi-language customer support

#### **gpt-4o-2024-11-20** (Snapshot)
- **Best For:** Stable production deployments
- **Context Window:** 128,000 tokens
- **Key Features:**
  - Frozen model version (no auto-updates)
  - Predictable behavior
  - Recommended for production
- **Use Cases:**
  - Production chatbot (no surprises)
  - Compliance-sensitive applications
  - A/B testing against newer models

#### **gpt-4o-mini**
- **Best For:** High-volume, cost-sensitive tasks
- **Context Window:** 128,000 tokens
- **Output Tokens:** Up to 16,384 tokens
- **Key Features:**
  - **60% cheaper** than GPT-3.5 Turbo
  - **Faster** than GPT-3.5 Turbo
  - Still maintains GPT-4 quality
- **Use Cases:**
  - High-volume customer chat
  - Real-time response generation
  - Translation services
  - Content summarization

---

### **GPT-4 Series - Legacy Premium Models**

#### **gpt-4-turbo**
- **Best For:** Complex tasks (legacy fallback)
- **Context Window:** 128,000 tokens
- **Status:** ⚠️ Legacy (use GPT-4o instead)
- **Use Cases:**
  - Existing integrations not yet migrated
  - Specific use cases requiring this version

#### **gpt-4**
- **Context Window:** 8,192 tokens
- **Status:** ⚠️ Legacy (use GPT-4o instead)
- **Note:** Older model, use for compatibility only

---

### **GPT-3.5 Series - Budget Models**

#### **gpt-3.5-turbo**
- **Best For:** Simple, high-volume tasks
- **Context Window:** 16,385 tokens
- **Key Features:**
  - Cheapest option
  - Fast response times
  - Good for simple Q&A
- **Status:** ⚠️ Consider GPT-4o-mini instead (better quality, similar price)
- **Use Cases:**
  - Simple FAQ responses
  - Basic text generation
  - High-volume low-complexity tasks

---

## 🌟 Google Gemini Models

### **Gemini 3.0 Series** 🆕

#### **gemini-3-pro-preview**
- **Best For:** Most intelligent multimodal understanding
- **Context Window:** Very large (exact specs TBD)
- **Key Features:**
  - State-of-the-art reasoning
  - Rich visual understanding
  - Advanced agentic capabilities
  - "Vibe-coding" support
- **Use Cases:**
  - Complex treatment planning with images
  - Advanced visual skin analysis
  - Multi-modal customer support
  - Research and analysis tasks

---

### **Gemini 2.5 Series** ⭐

#### **gemini-2.5-pro**
- **Best For:** Advanced thinking and long-context tasks
- **Context Window:** 1 million tokens
- **Key Features:**
  - Superior reasoning on complex problems
  - Excellent for code, math, STEM
  - Can analyze entire documents/codebases
  - Long-context window
- **Use Cases:**
  - Analyzing patient history (long documents)
  - Complex treatment protocol design
  - Multi-appointment scheduling logic
  - Large-scale data analysis

#### **gemini-2.5-flash** (Recommended Default)
- **Best For:** Best price-performance ratio
- **Context Window:** Large (1M tokens)
- **Key Features:**
  - Balanced speed and quality
  - Great for high-volume tasks
  - Supports thinking and agentic use cases
  - **60% cheaper than 2.5 Pro**
- **Use Cases:**
  - Real-time customer chat (IVY default)
  - Product recommendations
  - Booking assistance
  - General Q&A

#### **gemini-2.5-flash-lite**
- **Best For:** Ultra-fast, high-throughput tasks
- **Context Window:** Large
- **Key Features:**
  - Fastest Gemini model
  - Optimized for cost-efficiency
  - Very high request throughput
- **Use Cases:**
  - Simple chatbot responses
  - Auto-completion
  - Real-time suggestions
  - High-traffic scenarios

---

### **Gemini 2.0 Series**

#### **gemini-2.0-flash**
- **Best For:** Workhorse tasks with 1M context
- **Context Window:** 1 million tokens
- **Key Features:**
  - Second-generation model
  - Good balance of speed/quality
  - Large context window
- **Use Cases:**
  - Document analysis
  - Long conversation history
  - Multi-turn support sessions

#### **gemini-2.0-flash-lite**
- **Best For:** Lightweight version of 2.0
- **Context Window:** 1 million tokens
- **Key Features:**
  - Faster than gemini-2.0-flash
  - Maintains large context
- **Use Cases:**
  - Quick lookups with context
  - Fast multi-turn chats

---

### **Gemini Special Models**

#### **gemini-flash-latest**
- **Best For:** Always using the latest stable Gemini
- **Key Features:**
  - Auto-updates to newest version
  - 2-week notice before changes
- **Use Cases:**
  - Testing latest capabilities
  - Non-critical applications
- **⚠️ Warning:** May change behavior without code changes

---

### **Gemini 1.5 Series - Legacy**

#### **gemini-1.5-pro**
- **Context Window:** 2 million tokens (largest!)
- **Status:** ⚠️ Legacy (use 2.5 Pro instead)

#### **gemini-1.5-flash**
- **Context Window:** 1 million tokens
- **Status:** ⚠️ Legacy (use 2.5 Flash instead)

---

## 📊 Model Comparison

### **By Use Case**

| Use Case | Recommended Model | Alternative | Reason |
|----------|------------------|-------------|--------|
| **Real-time Chat** | `gemini-2.5-flash` | `gpt-4o-mini` | Best speed/quality balance |
| **Complex Reasoning** | `o1` | `gemini-2.5-pro` | Advanced thinking required |
| **Image Analysis** | `gpt-4o` | `gemini-3-pro-preview` | Multimodal capabilities |
| **Long Documents** | `gemini-2.5-pro` | `gemini-1.5-pro` | 1M+ context window |
| **High Volume** | `gpt-4o-mini` | `gemini-2.5-flash-lite` | Cost-efficient, fast |
| **Production Stable** | `gpt-4o-2024-11-20` | `gemini-2.5-flash` | No auto-updates |
| **Budget** | `gpt-3.5-turbo` | `gpt-4o-mini` | Lowest cost |

---

### **By Performance Metric**

#### **Intelligence (Complex Tasks)**
1. 🥇 `o1` (OpenAI)
2. 🥈 `gemini-3-pro-preview` (Google)
3. 🥉 `gemini-2.5-pro` (Google)
4. `gpt-4o` (OpenAI)
5. `o1-mini` (OpenAI)

#### **Speed (Response Time)**
1. 🥇 `gemini-2.5-flash-lite` (Google)
2. 🥈 `gpt-4o-mini` (OpenAI)
3. 🥉 `gemini-2.5-flash` (Google)
4. `gpt-3.5-turbo` (OpenAI)
5. `gpt-4o` (OpenAI)

#### **Cost Efficiency (Quality per Dollar)**
1. 🥇 `gpt-4o-mini` (OpenAI)
2. 🥈 `gemini-2.5-flash` (Google)
3. 🥉 `gemini-2.5-flash-lite` (Google)
4. `gpt-3.5-turbo` (OpenAI)
5. `o1-mini` (OpenAI)

#### **Context Window Size**
1. 🥇 `gemini-1.5-pro` (2M tokens)
2. 🥈 `gemini-2.5-pro` (1M tokens)
3. 🥈 `gemini-2.5-flash` (1M tokens)
4. 🥉 `gpt-4o` (128K tokens)
5. 🥉 `o1` (128K tokens)

---

## 💡 Use Case Recommendations

### **IVY Spa Platform - Specific Scenarios**

#### **Customer Support Chat (Primary Use)**
**Recommended:** `gemini-2.5-flash`

**Reasoning:**
- High-quality responses at low cost
- Fast enough for real-time chat
- Handles Vietnamese well
- 1M context for conversation history

**Fallback:** `gpt-4o-mini`

---

#### **Treatment Planning & Consultation**
**Recommended:** `o1` or `gemini-2.5-pro`

**Reasoning:**
- Complex reasoning needed
- Multi-step treatment protocols
- Safety-critical decisions
- Can analyze long patient history

---

#### **Before/After Photo Analysis**
**Recommended:** `gpt-4o`

**Reasoning:**
- Native image understanding
- Multimodal capabilities
- Good at visual comparison
- Can generate detailed descriptions

**Alternative:** `gemini-3-pro-preview` (when available)

---

#### **Knowledge Base Sync**
**Current:** `gemini-2.5-flash`

**Reasoning:**
- Large context for document processing
- Cost-efficient for batch operations
- Good embedding quality

---

#### **Auto-Translation (VI ↔ EN)**
**Recommended:** `gpt-4o-mini`

**Reasoning:**
- Fast response needed
- Simple task (doesn't need reasoning)
- High volume
- Very cost-effective

---

#### **Booking Conflict Resolution**
**Recommended:** `o3-mini`

**Reasoning:**
- Requires logical reasoning
- Fast enough for real-time
- More affordable than o1
- Good at constraint satisfaction

---

## 💰 Pricing & Rate Limits

### **OpenAI (Approximate as of Dec 2025)**

| Model | Input Price | Output Price | RPM Limit | TPM Limit |
|-------|-------------|--------------|-----------|-----------|
| `o1` | $15.00 / 1M | $60.00 / 1M | 500 | 30,000 |
| `o1-mini` | $3.00 / 1M | $12.00 / 1M | 500 | 30,000 |
| `o3-mini` | $1.50 / 1M | $6.00 / 1M | 500 | 40,000 |
| `gpt-4o` | $2.50 / 1M | $10.00 / 1M | 500 | 30,000 |
| `gpt-4o-mini` | $0.15 / 1M | $0.60 / 1M | 500 | 200,000 |
| `gpt-4-turbo` | $10.00 / 1M | $30.00 / 1M | 500 | 30,000 |
| `gpt-3.5-turbo` | $0.50 / 1M | $1.50 / 1M | 3,500 | 200,000 |

**Notes:**
- RPM = Requests Per Minute
- TPM = Tokens Per Minute
- Prices may vary by tier (Free, Paid, Enterprise)

---

### **Google Gemini (Approximate)**

| Model | Free Tier | Paid Tier | Context |
|-------|-----------|-----------|---------|
| `gemini-3-pro-preview` | Limited | TBD | Large |
| `gemini-2.5-pro` | 2 RPM | 1,000 RPM | 1M tokens |
| `gemini-2.5-flash` | 15 RPM | 1,000 RPM | 1M tokens |
| `gemini-2.5-flash-lite` | 30 RPM | 4,000 RPM | Large |
| `gemini-2.0-flash` | 15 RPM | 1,000 RPM | 1M tokens |

**Notes:**
- Free tier suitable for development/testing
- Paid tier ($0.0001 - $0.001 per 1K chars)
- Much cheaper than OpenAI for comparable quality

---

## 🎯 IVY Spa Platform - Current Configuration

### **Primary Provider: OpenAI**
- Model: `gpt-4o` (Default)
- Reasoning: Stable, predictable, good multimodal support

### **Fallback Provider: Gemini**
- Model: `gemini-2.5-flash` (Default)
- Reasoning: Cost-effective, fast, good quality

### **Recommended Updates (2025):**

1. **Switch Primary to Gemini 2.5 Flash**
   - Save ~80% on costs
   - Maintain similar quality
   - Faster response times

2. **Use o3-mini for Complex Queries**
   - Enable reasoning for treatment planning
   - Better handling of edge cases
   - Still affordable

3. **Keep OpenAI as Fallback**
   - Reliability guarantee
   - Multimodal backup
   - Brand trust

---

## 📚 Additional Resources

### **OpenAI Documentation**
- Models Overview: https://platform.openai.com/docs/models
- Pricing: https://openai.com/api/pricing/
- Rate Limits: https://platform.openai.com/docs/guides/rate-limits

### **Google Gemini Documentation**
- Models Overview: https://ai.google.dev/gemini-api/docs/models
- Pricing: https://ai.google.dev/gemini-api/docs/pricing
- Rate Limits: https://ai.google.dev/gemini-api/docs/rate-limits

### **Model Comparison Tools**
- LLM Leaderboard: https://chat.lmsys.org/
- Artificial Analysis: https://artificialanalysis.ai/

---

## 🔄 Update History

| Date | Change | Reason |
|------|--------|--------|
| 2025-12-04 | Added o3-mini, Gemini 3 Pro | Latest models released |
| 2025-12-04 | Updated default Gemini to 2.5 Flash | Better price/performance |
| 2025-12-04 | Added detailed use case recommendations | IVY Spa specific guidance |

---

**Maintained by:** IVY Spa Platform Team  
**Next Review:** January 2025 (Monthly)
