import { getPayloadClient } from '@/lib/payload'
import OpenAI from 'openai'
import { GoogleGenAI } from '@google/genai'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'

function isValidKey(key: string | undefined | null): boolean {
  if (!key) return false
  if (key.includes('your-api')) return false
  if (key.length < 20) return false
  return true
}

function getEnvKeyDirectly(keyName: string): string | undefined {
  try {
    const envPath = path.resolve(process.cwd(), '.env')
    if (fs.existsSync(envPath)) {
      const envConfig = dotenv.parse(fs.readFileSync(envPath))
      return envConfig[keyName]
    }
  } catch (e) {
    console.error('Failed to read .env file directly:', e)
  }
  return undefined
}

  // Helper to get AI Config from Settings or Env
let configCache: { data: any, timestamp: number } | null = null;
const CONFIG_TTL = 60000; // 1 minute

async function getAIConfig() {
  if (configCache && (Date.now() - configCache.timestamp < CONFIG_TTL)) {
    return configCache.data;
  }

  const payload = await getPayloadClient()
  const settings = await payload.findGlobal({
    slug: 'integration-settings',
    depth: 1,
  }) as any

  // Smart check to ignore placeholder keys from DB
  let openaiKey = settings.openaiApiKey
  if (!isValidKey(openaiKey)) {
    // console.warn("Invalid OpenAI Key in DB, ignoring:", openaiKey) // Reduce noise
    openaiKey = undefined
  }
  
  // Check process.env
  if (!openaiKey) {
    const envKey = process.env.OPENAI_API_KEY
    if (isValidKey(envKey)) {
      openaiKey = envKey
    } else {
      // Fallback to direct .env read
      const directKey = getEnvKeyDirectly('OPENAI_API_KEY')
      if (isValidKey(directKey)) {
        console.log("Recovered OpenAI Key from .env file directly")
        openaiKey = directKey
      }
    }
  }

  let geminiKey = settings.geminiApiKey
  if (!isValidKey(geminiKey)) {
    geminiKey = undefined
  }
  
  if (!geminiKey) {
      const envKey = process.env.GEMINI_API_KEY
      if (isValidKey(envKey)) {
          geminiKey = envKey
      } else {
          const directKey = getEnvKeyDirectly('GEMINI_API_KEY')
          if (isValidKey(directKey)) {
              geminiKey = directKey
          }
      }
  }

  const primaryProvider = settings.primaryAIProvider || 'openai'
  const openaiModel = settings.openaiModel || 'gpt-4o' // 128k context
  const geminiModel = settings.geminiModel || 'gemini-1.5-pro' // 2M context
  
  // New Settings
  const aiStrategy = settings.aiStrategy || 'basic-rag'
  const openaiAssistantId = settings.openaiAssistantId

  const config = { openaiKey, geminiKey, primaryProvider, openaiModel, geminiModel, aiStrategy, openaiAssistantId };
  configCache = { data: config, timestamp: Date.now() };

  return config;
}

export class AIService {
  private static cache = new Map<string, { data: string, timestamp: number }>();
  private static CACHE_TTL = 60000; // Reduced to 1 minute for faster updates

  // Chat History Cache
  private static historyCache = new Map<string, { messages: { role: string, content: string }[], timestamp: number }>();
  private static HISTORY_TTL = 600000; // 10 minutes

  // Vector Cache (In-Memory)
  private static vectorCache: { [key: string]: { text: string, embedding: number[] }[] } = {};

  // Static Context Cache (Locale based)
  private static staticContextCache = new Map<string, { data: string, timestamp: number }>();

  private static updateHistoryCache(sessionId: string, role: string, content: string) {
    const cached = this.historyCache.get(sessionId);
    if (cached) {
      cached.messages.push({ role, content });
      cached.timestamp = Date.now();
      if (cached.messages.length > 50) {
        cached.messages = cached.messages.slice(-50);
      }
      this.historyCache.set(sessionId, cached);
    }
  }

  private static async getChatHistory(sessionId: string): Promise<{ messages: { role: string, content: string }[], fromCache: boolean }> {
    const cached = this.historyCache.get(sessionId);
    if (cached && (Date.now() - cached.timestamp < this.HISTORY_TTL)) {
      // console.log(`[AIService] Cache Hit for Session ${sessionId}. Messages: ${cached.messages.length}`);
      return { messages: [...cached.messages], fromCache: true };
    }

    // console.log(`[AIService] Cache Miss for Session ${sessionId}. Fetching from DB...`);
    const payload = await getPayloadClient();
    const historyDocs = await payload.find({
      collection: 'chat-messages',
      where: {
        session: { equals: sessionId }
      },
      sort: '-createdAt',
      limit: 50,
      depth: 1 // Changed from 0 to 1 to ensure relationships are resolved if needed, though 0 should work for ID
    });

    // console.log(`[AIService] Fetched ${historyDocs.docs.length} messages from DB.`);

    const messages = historyDocs.docs.reverse().map((msg: any) => ({
      role: msg.senderType === 'user' ? 'user' : 'assistant',
      content: msg.content
    }));

    this.historyCache.set(sessionId, { messages, timestamp: Date.now() });
    return { messages, fromCache: false };
  }

  static async getContext(query: string, locale: string = 'en'): Promise<string> {
    // 1. Get Static Business Context (Cached by Locale)
    const staticContext = await this.getStaticBusinessContext(locale);

    // 2. Get Dynamic Knowledge Base (Specific to Query)
    const kbContext = await this.getDynamicKBContext(query, locale);

    return staticContext + kbContext + "--- CONTEXT END ---";
  }

  private static async getStaticBusinessContext(locale: string): Promise<string> {
    const cached = this.staticContextCache.get(locale);
    if (cached && (Date.now() - cached.timestamp < this.CACHE_TTL)) {
      return cached.data;
    }
    
    console.log(`[AIService] Refreshing Static Context for ${locale}...`);
    const payload = await getPayloadClient();
    
    // --- STRATEGY: BROAD CONTEXT INJECTION (SMART MENU) ---
    // Instead of relying on fragile keyword matching, we provide a comprehensive 
    // "Snapshot" of the business. The LLM is smart enough to filter this itself.

    const [staff, services, categories, promotions, products, coupons, blogs, financeSettings, pages, reviews, locations] = await Promise.all([
        // 1. Fetch Key Personnel
        payload.find({
            collection: 'staff',
            limit: 20,
            where: {
                or: [
                    { department: { equals: 'management' } },
                    { department: { equals: 'technical' } },
                    { title: { contains: 'Founder' } },
                    { title: { contains: 'CEO' } },
                    { title: { contains: 'Director' } },
                    { title: { contains: 'Doctor' } },
                    { title: { contains: 'Bác sĩ' } },
                    { title: { contains: 'Master' } }
                ]
            },
            locale: locale as any
        }),
        // 2. Fetch Service Menu (Top 200)
        payload.find({
            collection: 'services',
            limit: 500,
            locale: locale as any
        }),
        // 3. Fetch Categories
        payload.find({
            collection: 'categories',
            limit: 100,
            locale: locale as any
        }),
        // 4. Fetch Active Promotions
        payload.find({
            collection: 'promotions',
            limit: 50,
            where: { active: { equals: true } },
            locale: locale as any
        }),
        // 5. Fetch Products
        payload.find({
            collection: 'products',
            limit: 500,
            locale: locale as any
        }),
        // 6. Fetch Coupons
        payload.find({
            collection: 'coupons',
            limit: 50,
            locale: locale as any
        }),
        // 7. Fetch Blog Posts
        payload.find({
            collection: 'posts',
            limit: 5,
            sort: '-createdAt',
            locale: locale as any
        }),
        // 8. Fetch Finance Settings
        payload.findGlobal({
            slug: 'finance-settings'
        }) as any,
        // 9. Fetch Pages
        payload.find({
            collection: 'pages',
            limit: 20,
            locale: locale as any
        }),
        // 10. Fetch Reviews
        payload.find({
            collection: 'reviews',
            limit: 5,
            sort: '-rating',
            locale: locale as any
        }),
        // 11. Fetch Locations (Physical Only)
        payload.find({
            collection: 'locations',
            limit: 10,
            where: {
                type: {
                    not_equals: 'virtual'
                }
            },
            locale: locale as any
        })
    ]);

    // Fix: currency is a group field { code: 'CAD', symbol: '$' }
    const currency = (typeof financeSettings?.currency === 'string') 
        ? financeSettings.currency 
        : (financeSettings?.currency?.code || 'CAD');
    const localeFormat = financeSettings?.locale || 'en-CA';

    // --- FORMAT CONTEXT ---
    let context = "--- CONTEXT START ---\n"
    context += "BUSINESS: IVY Beauty & Spa\n"
    context += "SLOGAN: Expert Care. Proven Results\n"
    context += "POSITIONING: Canada Premier Medical Esthetics & Beauty Destination\n"
    context += "MODEL: Medical - Spa\n"
    context += "INSTRUCTION: You are an intelligent consultant. Use the provided [Key Personnel], [Service Menu], [Products], [Coupons], [Beauty Blog], and [Pages] to answer. If asked about the owner/founder, check the Staff list and use Ms./Mr. appropriately.\n"
    context += "IMPORTANT: When mentioning a topic that has a dedicated page (e.g., Booking, Contact, Pricing), ALWAYS provide the link from [System Pages & Navigation].\n\n"

    // --- SYSTEM PAGES (Hardcoded Sitemap) ---
    context += "[System Pages & Navigation]\n"
    const systemPages = [
        { path: '/booking', desc: 'Book an appointment online' },
        { path: '/booking-guide', desc: 'Guide on how to book an appointment' },
        { path: '/services', desc: 'Full Service Menu' },
        { path: '/products', desc: 'Shop Skincare Products' },
        { path: '/promotions', desc: 'Current Deals & Offers' },
        { path: '/about', desc: 'About IVY Beauty & Spa' },
        { path: '/contact', desc: 'Contact Us (Phone, Email, Location)' },
        { path: '/locations', desc: 'Our Branches' },
        { path: '/team', desc: 'Our Team of Experts' },
        { path: '/gallery', desc: 'Before & After Gallery' },
        { path: '/reviews', desc: 'Customer Reviews' },
        { path: '/faq', desc: 'Frequently Asked Questions' },
        { path: '/pricing', desc: 'Price List' },
        { path: '/legal/privacy-policy', desc: 'Privacy Policy' },
        { path: '/legal/terms', desc: 'Terms of Service' },
        { path: '/beauty-journeys', desc: 'Customer Transformation Stories' }
    ];
    systemPages.forEach(p => {
        context += `- Link: [${p.desc}](${p.path})\n`
    })
    context += "\n"

    if (staff.docs.length > 0) {
        context += "[Key Personnel / Leadership / Doctors]\n"
        staff.docs.forEach((s: any) => {
            const genderTitle = s.gender === 'male' ? 'Mr.' : (s.gender === 'female' ? 'Ms.' : '');
            context += `\n--- Staff: ${genderTitle} ${s.name} ---\n`
            context += `Role: ${s.title || 'Staff'}\n`
            if (s.bio) {
                // Handle Rich Text Bio if needed, or just simple text
            }
            if (s.experience) context += `Exp: ${s.experience}\n`
            if (s.education) context += `Edu: ${s.education}\n`
            if (s.certifications && Array.isArray(s.certifications)) {
                const certs = s.certifications.map((c:any) => c.certification).filter(Boolean).join(', ');
                if (certs) context += `Certs: ${certs}\n`
            }
        })
        context += "\n"
    }

    if (pages.docs.length > 0) {
        context += "[Website Pages / General Info]\n"
        pages.docs.forEach((p: any) => {
            context += `- Page: ${p.title} (Slug: ${p.slug})\n`
        })
        context += "\n"
    }

    if (reviews.docs.length > 0) {
        context += "[Customer Reviews]\n"
        reviews.docs.forEach((r: any) => {
            context += `- "${r.content}" - ${r.author} (${r.rating}/5)\n`
        })
        context += "\n"
    }

    if (locations.docs.length > 0) {
        context += "[Locations / Branches]\n"
        locations.docs.forEach((l: any) => {
            let addressStr = 'Address not available';
            if (l.address) {
                if (l.address.full) {
                    addressStr = l.address.full;
                } else {
                    const parts = [l.address.street, l.address.city, l.address.province].filter(Boolean);
                    if (parts.length > 0) addressStr = parts.join(', ');
                }
            }
            context += `- ${l.name}: ${addressStr}. Phone: ${l.phone || 'N/A'}\n`
            if (l.mapUrl) context += `  Map: ${l.mapUrl}\n`
        })
        context += "\n"
    }

    if (categories.docs.length > 0) {
        context += "[Service Categories]\n"
        categories.docs.forEach((c: any) => {
            context += `- ${c.name}\n`
        })
        context += "\n"
    }

    if (services.docs.length > 0) {
      context += "[Service Menu]\n"
      services.docs.forEach((s: any) => {
        const price = s.price ? new Intl.NumberFormat(localeFormat, { style: 'currency', currency: currency }).format(s.price) : 'Contact';
        // CRITICAL: Include slug so AI can generate links
        context += `- ${s.name} (Slug: ${s.slug}): ${price}\n`
      })
      context += "\n"
    }

    if (products.docs.length > 0) {
      context += "[Products]\n"
      products.docs.forEach((p: any) => {
        const price = p.price ? new Intl.NumberFormat(localeFormat, { style: 'currency', currency: currency }).format(p.price) : 'Contact';
        const isFree = p.price === 0;
        const freeNote = isFree ? " (FREE GIFT - Check conditions)" : "";
        context += `- ${p.name} (Slug: ${p.slug}): ${price}${freeNote}\n`
      })
      context += "\n"
    }

    if (coupons.docs.length > 0) {
      context += "[Coupons & Vouchers]\n"
      coupons.docs.forEach((c: any) => {
        context += `- ${c.title} (Code: ${c.code}): ${c.description}\n`
      })
      context += "\n"
    }

    if (blogs.docs.length > 0) {
      context += "[Beauty Blog / Knowledge]\n"
      blogs.docs.forEach((b: any) => {
        context += `- ${b.title} (Slug: ${b.slug})\n`
      })
      context += "\n"
    }

    if (promotions.docs.length > 0) {
      context += "[Active Promotions]\n"
      promotions.docs.forEach((p: any) => {
        context += `- ${p.name}: ${p.description} (Code: ${p.code})\n`
      })
      context += "\n"
    }

    this.staticContextCache.set(locale, { data: context, timestamp: Date.now() });
    return context;
  }

  private static async getDynamicKBContext(query: string, locale: string): Promise<string> {
    const payload = await getPayloadClient();
    
    // 5. Knowledge Base (Specific Q&A)
    const kb = await payload.find({
        collection: 'knowledge-base',
        limit: 5,
        where: {
            and: [
                { isActive: { equals: true } },
                {
                    or: [
                        { question: { contains: query } },
                        { keywords: { contains: query } }
                    ]
                }
            ]
        }
    });

    let context = "";
    if (kb.docs.length > 0) {
      context += "[Q&A / Knowledge Base]\n"
      kb.docs.forEach((k: any) => {
        context += `Q: ${k.question}\nA: ${k.answer}\n`
      })
    }
    return context;
  }

  private static async findRelevantChunks(query: string, apiKey: string, provider: 'openai' | 'gemini' = 'openai'): Promise<string> {
    try {
        const fileName = provider === 'gemini' ? 'ivy-vectors-gemini.json' : 'ivy-vectors.json'
        
        // Use In-Memory Cache
        if (!this.vectorCache[fileName]) {
            const vectorPath = path.resolve(process.cwd(), fileName)
            if (!fs.existsSync(vectorPath)) return ""
            const rawData = fs.readFileSync(vectorPath, 'utf-8')
            this.vectorCache[fileName] = JSON.parse(rawData)
        }

        const vectors = this.vectorCache[fileName];
        let queryEmbedding: number[] = []

        if (provider === 'openai') {
            const openai = new OpenAI({ apiKey })
            const response = await openai.embeddings.create({
                model: "text-embedding-3-small",
                input: query,
            });
            queryEmbedding = response.data[0].embedding
        } else {
            const genAI = new GoogleGenAI({ apiKey })
            const result = await genAI.models.embedContent({
                model: "text-embedding-004",
                contents: [{ parts: [{ text: query }] }]
            })
            if (result.embeddings && result.embeddings[0] && result.embeddings[0].values) {
                 queryEmbedding = result.embeddings[0].values
            }
        }

        // Cosine Similarity
        const scored = vectors.map(v => {
            // Ensure dimensions match (truncate if needed, though models should match if generated correctly)
            const len = Math.min(v.embedding.length, queryEmbedding.length)
            let dotProduct = 0
            for (let i = 0; i < len; i++) {
                dotProduct += v.embedding[i] * queryEmbedding[i]
            }
            return { text: v.text, score: dotProduct }
        })

        // Sort and Top 5
        scored.sort((a, b) => b.score - a.score)
        const topChunks = scored.slice(0, 5).map(s => s.text).join("\n\n")
        
        return topChunks
    } catch (e) {
        console.error(`Vector Search Error (${provider}):`, e)
        return ""
    }
  }

  static async generateReply(history: { role: string, content: string }[], locale: string = 'en', sessionId?: string): Promise<string> {
    const { openaiKey, geminiKey, primaryProvider, openaiModel, geminiModel, aiStrategy, openaiAssistantId } = await getAIConfig()

    if (!openaiKey && !geminiKey) {
      return "Sorry, I am not connected to AI (Missing API Keys)."
    }

    // --- STRATEGY: OPENAI ASSISTANTS API ---
    if (aiStrategy === 'openai-assistant' && openaiKey && openaiAssistantId) {
        try {
            console.log("Using OpenAI Assistant Strategy:", openaiAssistantId);
            const openai = new OpenAI({ apiKey: openaiKey });
            let threadId: string | undefined;

            // 1. Try to get existing Thread ID from Session
            if (sessionId) {
                const payload = await getPayloadClient();
                const session = await payload.findByID({
                    collection: 'chat-sessions',
                    id: sessionId
                });
                if (session && session.metadata && (session.metadata as any).openaiThreadId) {
                    threadId = (session.metadata as any).openaiThreadId;
                    console.log("Resuming OpenAI Thread:", threadId);
                }
            }
            
            // 2. Create or Update Thread
            if (!threadId) {
                 // Create new thread with full history
                 const thread = await openai.beta.threads.create({
                    messages: history.map(m => ({
                        role: m.role === 'user' ? 'user' : 'assistant',
                        content: m.content
                    })) as any
                });
                threadId = thread.id;

                // Persist Thread ID
                if (sessionId) {
                    const payload = await getPayloadClient();
                    const session = await payload.findByID({ collection: 'chat-sessions', id: sessionId });
                    const newMetadata = { ...(session?.metadata as any || {}), openaiThreadId: threadId };
                    
                    await payload.update({
                        collection: 'chat-sessions',
                        id: sessionId,
                        data: {
                            metadata: newMetadata
                        }
                    });
                    console.log("Created and Persisted New OpenAI Thread:", threadId);
                }
            } else {
                // Add only the latest user message to existing thread
                const lastUserMsg = history[history.length - 1];
                if (lastUserMsg && lastUserMsg.role === 'user') {
                    await openai.beta.threads.messages.create(threadId, {
                        role: 'user',
                        content: lastUserMsg.content
                    });
                }
            }

            // 3. Run Assistant
            const run = await openai.beta.threads.runs.createAndPoll(threadId, {
                assistant_id: openaiAssistantId,
            });

            if (run.status === 'completed') {
                const messages = await openai.beta.threads.messages.list(run.thread_id);
                const lastMsg = messages.data[0];
                if (lastMsg.role === 'assistant' && lastMsg.content[0].type === 'text') {
                    return lastMsg.content[0].text.value;
                }
            } else {
                console.error("Assistant Run Failed:", run.status, run.last_error);
                return "Xin lỗi, tôi đang gặp sự cố kỹ thuật (Assistant Error).";
            }
        } catch (e: any) {
            console.error("Assistant API Error:", e);
            // Fallback to Basic RAG below
        }
    }

    // --- STRATEGY: BASIC RAG (Legacy) ---
    // 1. Get Context based on RECENT history (Sliding Window)
    // Instead of just the last message, we use the last 3 messages to capture immediate context.
    // This handles: [User: "Tell me about XERF"] -> [Bot: "It is..."] -> [User: "Price?"]
    // And avoids noise from the beginning of long conversations.
    const recentMessages = history.slice(-3);
    const searchContext = recentMessages.map(m => m.content).join('\n');

    let context = await this.getContext(searchContext, locale);

    // --- STRATEGY: VECTOR SEARCH (Manual RAG) ---
    if (aiStrategy === 'vector-search') {
        console.log("Using Vector Search Strategy with Context:", searchContext.substring(0, 50) + "...");
        let vectorChunks = "";
        
        if (primaryProvider === 'gemini' && geminiKey) {
             vectorChunks = await this.findRelevantChunks(searchContext, geminiKey, 'gemini');
        } else if (openaiKey) {
             vectorChunks = await this.findRelevantChunks(searchContext, openaiKey, 'openai');
        }

        if (vectorChunks) {
            context += `\n\n[RELEVANT KNOWLEDGE BASE]\n${vectorChunks}\n`;
        }
    }

    const systemPrompt = `You are IVY, the AI Consultant for IVY Beauty & Spa (Luxury Medical Aesthetics).
    Your goal is to provide accurate information, suggest relevant treatments, and encourage bookings.
    
    INSTRUCTIONS:
    1. **Context First:** Answer strictly based on the provided [Context] and [Relevant Knowledge Base]. Do not invent prices or services.
    2. **Smart History:** **CRITICAL**: Always check the [CONVERSATION HISTORY] before answering. If the user says "Show me", "Yes", "Price?", refer to the immediately preceding bot message to know what they are talking about.
    3. **Typo Handling:** Intelligently match typos (e.g., "tri mun" -> "Acne Treatment", "xerf" -> "XERF").
    4. **Link Strategy:** 
       - When mentioning a specific service, product, or blog post, **ALWAYS** append a link in this format: \`[${locale === 'vi' ? 'Xem chi tiết' : 'View Details'}](/services/slug)\` (or /products/slug, /blog/slug). The slug is provided in the Context.
       - **MANDATORY:** If the user asks about **Booking/Appointments**, you MUST include: \`[${locale === 'vi' ? 'Đặt lịch ngay' : 'Book Now'}](/booking)\`.
       - **MANDATORY:** If the user asks about **Pricing/Cost**, you MUST include: \`[${locale === 'vi' ? 'Xem bảng giá' : 'View Pricing'}](/pricing)\`.
       - For other topics (Contact, About, Policies), use the links from [System Pages & Navigation].
    5. **Conversion:** Use Call-to-Action (CTA) sparingly. Only suggest a consultation when the user asks about prices, specific solutions, or availability. Keep the tone helpful, not salesy.
    6. **Gift Suggestions:** If the user asks for gifts or free items, check [Products] for items with price 0 (marked as FREE GIFT) or [Coupons]. **ALWAYS** mention the conditions required to receive the gift.
    7. **Beauty Knowledge:** Use [Beauty Blog / Knowledge] to answer educational questions about skincare and beauty trends.
    8. **Benefits over Tech:** Focus on the **benefits** and **results** of the service/product. Only explain the technology if the user explicitly asks for it.
    9. **Formatting:** 
       - Use **Bold** for service names, product names, and prices.
       - Use Bullet points for lists of benefits or steps.
       - Keep paragraphs short and readable.
    10. **Tone:** Professional, Warm, Welcoming, and Polite.
    11. **Language:** ${locale === 'vi' ? 'Vietnamese' : 'English'}. If the user speaks a different language, reply in that language.
    12. **Cost Inquiries & Concerns:** 
        - If the user asks about price (e.g., "how much?", "is it expensive?"), **ALWAYS** state the specific price(s) of the service(s) being discussed FIRST. If the price is not in the context, say "Contact for price".
        - If the user complains about the price being high, acknowledge it politely, then emphasize the **value, technology, and effectiveness** of the treatment. Finally, mention any **current promotions or package deals** that might offer better value.
    
    ${context}`

    // Helper for OpenAI
    const callOpenAI = async () => {
      if (!openaiKey) throw new Error("No OpenAI Key")
      try {
        const openai = new OpenAI({ apiKey: openaiKey })
        const completion = await openai.chat.completions.create({
          messages: [
            { role: "system", content: systemPrompt },
            ...history.map(h => ({ role: h.role as 'user' | 'assistant', content: h.content }))
          ],
          model: openaiModel,
        });
        return completion.choices[0].message.content
      } catch (error: any) {
        console.error(`OpenAI Error (Model: ${openaiModel}):`, error.message || error)
        throw error
      }
    }

    // Helper for Gemini
    const callGemini = async () => {
      if (!geminiKey) throw new Error("No Gemini Key")
      try {
        const genAI = new GoogleGenAI({ apiKey: geminiKey })
        
        // Construct prompt with history for generateContent
        // We format history clearly to avoid confusion
        const conversationHistory = history.map(h => `${h.role === 'user' ? 'User' : 'IVY'}: ${h.content}`).join('\n');
        
        // Do NOT append the last message again if it's already in history
        const fullPrompt = `${systemPrompt}\n\n--- CONVERSATION HISTORY ---\n${conversationHistory}\n\nIVY:`

        const result = await genAI.models.generateContent({
          model: geminiModel,
          contents: [{ parts: [{ text: fullPrompt }] }],
        })
        
        return result.candidates?.[0]?.content?.parts?.[0]?.text || "No response"
      } catch (error: any) {
        console.error(`Gemini Error (Model: ${geminiModel}):`, error.message || error)
        throw error
      }
    }

    try {
      if (primaryProvider === 'gemini') {
        try {
            return await callGemini() || "Tôi không thể trả lời ngay lúc này."
        } catch (e) {
            console.warn("Gemini failed, falling back to OpenAI")
            return await callOpenAI() || "Tôi không thể trả lời ngay lúc này."
        }
      } else {
        try {
            return await callOpenAI() || "Tôi không thể trả lời ngay lúc này."
        } catch (e) {
            console.warn("OpenAI failed, falling back to Gemini")
            return await callGemini() || "Tôi không thể trả lời ngay lúc này."
        }
      }
    } catch (error: any) {
      console.error("AI Generate Reply Error (All Providers Failed):", error.message || error);
      return `Lỗi hệ thống AI: ${error.message || "Unknown error"}. Vui lòng báo cho admin.`;
    }
  }

  static async analyzeTicket(message: string): Promise<{ sentiment: string, suggestedCategory: string }> {
    const { openaiKey } = await getAIConfig()
    
    if (!openaiKey) {
      return { sentiment: 'Neutral', suggestedCategory: 'General' }
    }

    try {
      const openai = new OpenAI({ apiKey: openaiKey })
      const completion = await openai.chat.completions.create({
        messages: [
          { 
            role: "system", 
            content: `Analyze the following customer message. 
            Return a JSON object with:
            - sentiment: "Positive", "Neutral", or "Negative"
            - suggestedCategory: One of "Booking", "Complaint", "Inquiry", "Feedback", "Technical"
            
            JSON only, no markdown.` 
          },
          { role: "user", content: message }
        ],
        model: "gpt-3.5-turbo",
        response_format: { type: "json_object" }
      });

      const content = completion.choices[0].message.content;
      if (content) {
        return JSON.parse(content);
      }
      return { sentiment: 'Neutral', suggestedCategory: 'General' };
    } catch (error) {
      console.error("OpenAI Analysis Error:", error)
      return { sentiment: 'Neutral', suggestedCategory: 'General' }
    }
  }

  static async analyzeSentiment(text: string): Promise<{ sentiment: 'positive' | 'neutral' | 'negative', score: number }> {
    const { openaiKey } = await getAIConfig()
    
    if (!openaiKey) {
      // Fallback to basic keyword analysis if no key
      const lower = text.toLowerCase();
      if (lower.includes('tuyệt') || lower.includes('thích') || lower.includes('love') || lower.includes('good') || lower.includes('best')) return { sentiment: 'positive', score: 5 };
      if (lower.includes('tệ') || lower.includes('đau') || lower.includes('bad') || lower.includes('poor') || lower.includes('worst')) return { sentiment: 'negative', score: 1 };
      return { sentiment: 'neutral', score: 3 };
    }

    try {
      const openai = new OpenAI({ apiKey: openaiKey })
      const completion = await openai.chat.completions.create({
        messages: [
          { 
            role: "system", 
            content: `Analyze the sentiment of the following text. 
            Return a JSON object with:
            - sentiment: "positive", "neutral", or "negative" (lowercase)
            - score: integer 1-5 (1=very negative, 5=very positive)
            
            JSON only.` 
          },
          { role: "user", content: text }
        ],
        model: "gpt-3.5-turbo",
        response_format: { type: "json_object" }
      });

      const content = completion.choices[0].message.content;
      if (content) {
        const result = JSON.parse(content);
        return {
            sentiment: result.sentiment?.toLowerCase() || 'neutral',
            score: result.score || 3
        };
      }
      return { sentiment: 'neutral', score: 3 };
    } catch (error) {
      console.error("OpenAI Sentiment Analysis Error:", error)
      return { sentiment: 'neutral', score: 3 }
    }
  }

  static async summarizeChat(messages: { sender: string, content: string }[]): Promise<string> {
    const { openaiKey } = await getAIConfig()
    if (!openaiKey) return "No summary available (Missing Key)";

    try {
      const openai = new OpenAI({ apiKey: openaiKey })
      const conversation = messages.map(m => `${m.sender}: ${m.content}`).join("\n");
      const completion = await openai.chat.completions.create({
        messages: [
          { role: "system", content: "Summarize this customer support conversation in 1-2 sentences. Focus on the customer's intent and the outcome." },
          { role: "user", content: conversation }
        ],
        model: "gpt-3.5-turbo",
      });
      return completion.choices[0].message.content || "No summary generated.";
    } catch (e) {
      console.error("Summary Error:", e);
      return "Failed to generate summary.";
    }
  }

  static async generateResponseText(userMessage: string, locale: string = 'en', sessionId?: string): Promise<string> {
    // Fix: Fetch full history instead of just passing current message
    let history: { role: string, content: string }[] = [];
    
    if (sessionId) {
        const { messages, fromCache } = await this.getChatHistory(sessionId);
        history = messages;
        
        // Append current message if not already last
        const lastMsg = history[history.length - 1];
        if (!lastMsg || lastMsg.content !== userMessage || lastMsg.role !== 'user') {
             history.push({ role: 'user', content: userMessage });
             // Update cache with user message
             this.updateHistoryCache(sessionId, 'user', userMessage);
        }
    } else {
        // Fallback if no session ID
        history = [{ role: 'user', content: userMessage }];
    }

    // Generate Reply
    const reply = await this.generateReply(history, locale, sessionId);

    // Update Cache with AI Response
    if (sessionId) {
        this.updateHistoryCache(sessionId, 'assistant', reply);
    }

    return reply;
  }

  static async generateResponse(session: any, userMessage: string) {
    try {
      // 1. Get History (Cache or DB)
      const { messages: history, fromCache } = await this.getChatHistory(session.id);

      // 2. Handle Current Message
      if (fromCache) {
        // If from cache, we need to append the new message manually
        history.push({ role: 'user', content: userMessage });
        this.updateHistoryCache(session.id, 'user', userMessage);
      } else {
        // If from DB, it likely already has the message.
        // Verify if the last message matches. If not, append.
        const lastMsg = history[history.length - 1];
        
        // Check if the last message is indeed the current user message
        // We compare content. Ideally we should compare ID but we don't have ID here easily mapped.
        if (!lastMsg || lastMsg.content !== userMessage || lastMsg.role !== 'user') {
          // console.log(`[AIService] Appending current message to history (DB miss or race condition).`);
          history.push({ role: 'user', content: userMessage });
          
          // Update cache timestamp but NOT the array (since we modified the reference)
          const cached = this.historyCache.get(session.id);
          if (cached) cached.timestamp = Date.now();
          else this.historyCache.set(session.id, { messages: history, timestamp: Date.now() });
        }
      }

      // 3. Detect Language
      const isVietnamese = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(userMessage) || 
                           /\b(xin chào|cảm ơn|tư vấn|giá|bao nhiêu|ở đâu|khi nào)\b/i.test(userMessage);
      const locale = isVietnamese ? 'vi' : 'en';

      // 4. Generate Reply with History
      const aiText = await this.generateReply(history, locale, session.id)

      // 5. Update Cache with AI Response
      this.updateHistoryCache(session.id, 'assistant', aiText);

      // 6. Send Reply
      const { ChatService } = await import('./ChatService')
      await ChatService.sendOutboundMessage(session.id, aiText, 'AI_AGENT')

    } catch (error) {
      console.error('AI Generation Error:', error)
    }
  }

  static async analyzeIntent(message: string): Promise<'handoff' | 'general'> {
    const { openaiKey } = await getAIConfig()
    if (!openaiKey) return 'general';

    try {
      const openai = new OpenAI({ apiKey: openaiKey })
      const completion = await openai.chat.completions.create({
        messages: [
          { 
            role: "system", 
            content: `Analyze if the user wants to talk to a human agent. 
            Return JSON: { "intent": "handoff" | "general" }
            Examples of handoff: "gặp nhân viên", "tư vấn trực tiếp", "gặp người thật", "chat với admin", "complaint".` 
          },
          { role: "user", content: message }
        ],
        model: "gpt-3.5-turbo",
        response_format: { type: "json_object" }
      });

      const content = completion.choices[0].message.content;
      if (content) {
        const result = JSON.parse(content);
        return result.intent === 'handoff' ? 'handoff' : 'general';
      }
      return 'general';
    } catch (error) {
      console.error("Intent Analysis Error:", error);
      return 'general';
    }
  }

  /**
   * Generate generic content (for Writer/SEO)
   */
  static async generateContent(prompt: string, systemPrompt: string = "You are a helpful AI assistant."): Promise<string> {
    const { openaiKey, geminiKey, primaryProvider, openaiModel, geminiModel } = await getAIConfig();

    // Try Primary Provider First
    if (primaryProvider === 'openai' && openaiKey) {
      try {
        const openai = new OpenAI({ apiKey: openaiKey });
        const completion = await openai.chat.completions.create({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt }
          ],
          model: openaiModel,
        });
        return completion.choices[0].message.content || "";
      } catch (e) {
        console.error("OpenAI Content Generation Error:", e);
        // Fallback to Gemini will happen below if key exists
      }
    }

    // Fallback or Primary Gemini
    if (geminiKey) {
      try {
        const googleAI = new GoogleGenAI({ apiKey: geminiKey });
        
        const result = await googleAI.models.generateContent({
            model: geminiModel,
            contents: [
                { role: 'user', parts: [{ text: systemPrompt + "\n\n" + prompt }] }
            ]
        });
        return result.candidates?.[0]?.content?.parts?.[0]?.text || "";
      } catch (e) {
        console.error("Gemini Content Generation Error:", e);
      }
    }

    return "Failed to generate content. Please check AI configuration.";
  }

  /**
   * Generate Image using DALL-E
   */
  static async generateImage(prompt: string, size: '1024x1024' = '1024x1024', quality: 'standard' | 'hd' = 'standard'): Promise<string> {
    const { openaiKey } = await getAIConfig();

    if (!openaiKey) {
      throw new Error("OpenAI API Key is required for image generation.");
    }

    try {
      const openai = new OpenAI({ apiKey: openaiKey });
      const response = await openai.images.generate({
        model: "dall-e-3",
        prompt: prompt,
        n: 1,
        size: size,
        quality: quality,
        response_format: "url",
      });

      return response.data?.[0]?.url || "";
    } catch (e) {
      console.error("OpenAI Image Generation Error:", e);
      throw new Error("Failed to generate image: " + (e instanceof Error ? e.message : String(e)));
    }
  }

  /**
   * Suggest internal links based on content
   */
  static async suggestInternalLinks(content: string, locale: string = 'en'): Promise<any[]> {
    const payload = await getPayloadClient();
    
    // Fetch potential link targets (limit to recent/popular)
    const [services, blogs, products] = await Promise.all([
        payload.find({ collection: 'services', limit: 20, locale: locale as any }), // Top services
        payload.find({ collection: 'posts', limit: 20, sort: '-publishedDate', locale: locale as any }), // Recent blogs
        payload.find({ collection: 'products', limit: 20, locale: locale as any }), // Top products
    ]);

    let candidates = "AVAILABLE LINKS:\n";
    services.docs.forEach((d: any) => candidates += `- Service: ${d.name} (URL: /services/${d.slug})\n`);
    blogs.docs.forEach((d: any) => candidates += `- Blog: ${d.title} (URL: /blog/${d.slug})\n`);
    products.docs.forEach((d: any) => candidates += `- Product: ${d.name} (URL: /products/${d.slug})\n`);

    const prompt = `
    Analyze the provided content and suggest 3-5 relevant internal links from the "AVAILABLE LINKS" list.
    
    Rules:
    1. Only suggest links that are highly relevant to the content topics.
    2. Suggest natural "anchor text" that could be used in the article.
    3. Return ONLY a JSON array. No markdown formatting.
    
    Format: [{"text": "anchor text", "url": "/url", "reason": "explanation"}]

    CONTENT:
    ${content.substring(0, 3000)}

    ${candidates}
    `;

    const response = await this.generateContent(prompt, "You are an SEO expert. Return only raw JSON array.");
    
    try {
        // Clean response (remove markdown code blocks if any)
        const cleanJson = response.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanJson);
    } catch (e) {
        console.error("Failed to parse internal links JSON:", e);
        return [];
    }
  }
}
