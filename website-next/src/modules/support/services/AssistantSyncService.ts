import { getPayloadClient } from '@/lib/payload'
import fs from 'fs'
import path from 'path'
import OpenAI from 'openai'
import { GoogleGenAI } from '@google/genai'

export class AssistantSyncService {
  
  /**
   * Generates a sanitized Knowledge Base file (JSON) from the CMS.
   * Excludes sensitive data like phone numbers, salaries, home addresses.
   */
  static async generateKnowledgeBase(): Promise<string> {
    const payload = await getPayloadClient()
    const exportData: any = {
      generatedAt: new Date().toISOString(),
      business: {
        name: "IVY Beauty & Spa",
        description: "Luxury Medical Aesthetics & Spa",
      },
      services: [],
      products: [],
      categories: [],
      locations: [],
      staff: [],
      promotions: [],
      policies: [],
      pages: [],
      blogs: []
    }

    // Helper to extract text from Rich Text (Slate/Lexical)
    const extractText = (node: any): string => {
      if (!node) return ''
      if (typeof node === 'string') return node
      if (Array.isArray(node)) return node.map(extractText).join(' ')
      if (typeof node === 'object') {
        if (node.text) return node.text
        if (node.children) return extractText(node.children)
        // Handle specific block types if needed, but children usually covers it
      }
      return ''
    }

    // 1. Fetch Services (Public)
    const services = await payload.find({
      collection: 'services',
      limit: 1000,
      locale: 'vi' // Default to Vietnamese for KB
    })
    
    exportData.services = services.docs.map((s: any) => ({
      name: s.name,
      price: s.price,
      duration: s.duration,
      description: extractText(s.description), 
      category: s.category?.name,
      process: s.process?.map((p: any) => `${p.title}: ${p.description}`).join('\n'),
      faqs: s.faqs?.map((f: any) => `Q: ${f.question} A: ${f.answer}`).join('\n'),
      benefits: s.benefits?.map((b: any) => b.title).join(', '),
      highlights: s.highlights?.map((h: any) => h.text).join(', ')
    }))

    // 2. Fetch Products (Public)
    const products = await payload.find({
      collection: 'products',
      limit: 200,
      locale: 'vi'
    })

    exportData.products = products.docs.map((p: any) => ({
      name: p.name,
      brand: p.brand,
      price: p.price,
      category: p.category?.name,
      description: extractText(p.description)
    }))

    // 3. Fetch Categories
    const categories = await payload.find({
      collection: 'categories',
      limit: 50,
      locale: 'vi'
    })

    exportData.categories = categories.docs.map((c: any) => ({
      name: c.name,
      description: extractText(c.description),
      type: c.type
    }))

    // 4. Fetch Locations (Branches)
    const locations = await payload.find({
      collection: 'locations',
      limit: 20,
      locale: 'vi'
    })

    exportData.locations = locations.docs.map((l: any) => ({
      name: l.name,
      address: l.address?.full,
      phone: l.phone,
      email: l.email,
      hours: l.hours, // Might need formatting
      amenities: l.amenities?.map((a: any) => a.label).join(', ')
    }))

    // 5. Fetch Staff (Sanitized)
    // ONLY fetch Management and Technical staff.
    const staff = await payload.find({
      collection: 'staff',
      limit: 100,
      where: {
        or: [
            { department: { equals: 'management' } },
            { department: { equals: 'technical' } },
            { title: { contains: 'Doctor' } },
            { title: { contains: 'Bác sĩ' } }
        ]
      },
      locale: 'vi'
    })

    exportData.staff = staff.docs.map((s: any) => ({
      name: s.name,
      title: s.title,
      bio: extractText(s.bio), 
      experience: s.experience,
      education: s.education,
      certifications: s.certifications?.map((c: any) => c.certification).filter(Boolean),
      // EXPLICITLY EXCLUDE: phone, email, salary, homeAddress, dob
    }))

    // 6. Fetch Promotions (Public)
    const promotions = await payload.find({
      collection: 'promotions',
      limit: 50,
      where: { active: { equals: true } },
      locale: 'vi'
    })

    exportData.promotions = promotions.docs.map((p: any) => ({
      name: p.name,
      code: p.code,
      description: extractText(p.description),
      discountValue: p.discountValue,
      validUntil: p.validUntil
    }))

    // 7. Fetch Knowledge Base (Public)
    const kb = await payload.find({
      collection: 'knowledge-base',
      limit: 1000,
      where: { isActive: { equals: true } }
    })

    exportData.policies = kb.docs.map((k: any) => ({
      question: k.question,
      answer: k.answer,
      category: k.category
    }))

    // 8. Fetch Pages (Policies & Info)
    const pages = await payload.find({
      collection: 'pages',
      limit: 100,
      locale: 'vi'
    })

    exportData.pages = pages.docs.map((p: any) => {
      // Extract text from layout blocks
      let content = ''
      if (p.layout && Array.isArray(p.layout)) {
        content = p.layout.map((block: any) => {
          if (block.blockType === 'content' && block.content) {
            return extractText(block.content)
          }
          return ''
        }).join('\n')
      }
      return {
        title: p.title,
        slug: p.slug,
        content: content
      }
    })

    // 9. Fetch Blogs (Articles)
    const blogs = await payload.find({
      collection: 'blogs',
      limit: 200,
      locale: 'vi'
    })

    exportData.blogs = blogs.docs.map((b: any) => ({
      title: b.title,
      slug: b.slug,
      excerpt: b.excerpt,
      content: extractText(b.content),
      category: b.category?.map((c: any) => typeof c === 'object' ? c.name : c).join(', '),
      author: typeof b.author === 'object' ? b.author?.name : ''
    }))

    // Write to file
    const filePath = path.resolve(process.cwd(), 'ivy-knowledge-base.json')
    fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2))
    
    return filePath
  }

  /**
   * Uploads the KB file to OpenAI and updates/creates the Assistant.
   */
  static async syncOpenAIAssistant(apiKey: string, existingAssistantId?: string): Promise<string> {
    const openai = new OpenAI({ apiKey })
    const filePath = await this.generateKnowledgeBase()
    
    // 1. Upload File
    const fileStream = fs.createReadStream(filePath)
    const file = await openai.files.create({
      file: fileStream,
      purpose: "assistants",
    });

    let assistantId = existingAssistantId;

    // 2. Create or Update Assistant
    if (assistantId) {
        // Update existing
        await openai.beta.assistants.update(assistantId, {
            tool_resources: {
                file_search: {
                    vector_store_ids: [] // We might need to manage vector stores properly
                }
            }
        })
        
        // For simplicity in this v1, we'll just create a new Vector Store and attach it
        // TODO: Re-enable after upgrading openai SDK to version with vectorStores API
        /* const vectorStore = await openai.beta.vectorStores.create({
            name: "IVY Spa Knowledge Base",
        });
        
        await openai.beta.vectorStores.files.createAndPoll(vectorStore.id, {
            file_id: file.id
        }); */

        /* await openai.beta.assistants.update(assistantId, {
            tool_resources: {
                file_search: {
                    vector_store_ids: [vectorStore.id]
                }
            }
        }); */

    } else {
        // Create New
        const assistant = await openai.beta.assistants.create({
            name: "IVY Spa AI Consultant",
            instructions: "You are a professional consultant for IVY Beauty & Spa. Use the attached Knowledge Base to answer customer questions about services, prices, and staff. If the answer is not in the file, say you don't know.",
            model: "gpt-4o",
            tools: [{ type: "file_search" }],
        });
        
        /* TODO: Re-enable after upgrading openai SDK
        const vectorStore = await openai.beta.vectorStores.create({
            name: "IVY Spa Knowledge Base",
        });
        
        await openai.beta.vectorStores.files.createAndPoll(vectorStore.id, {
            file_id: file.id
        });
        
        await openai.beta.assistants.update(assistant.id, {
            tool_resources: {
                file_search: {
                    vector_store_ids: [vectorStore.id]
                }
            }
        }); */

        assistantId = assistant.id;
    }

    return assistantId!;
  }

  /**
   * Generates Embeddings for the Knowledge Base (Manual RAG).
   * Saves to ivy-vectors.json
   */
  static async generateEmbeddings(apiKey: string): Promise<string> {
    const openai = new OpenAI({ apiKey })
    const filePath = await this.generateKnowledgeBase()
    const rawData = fs.readFileSync(filePath, 'utf-8')
    const data = JSON.parse(rawData)

    const chunks: string[] = []

    // Helper to chunk text
    const addChunk = (text: string, source: string) => {
        if (!text) return
        // Simple chunking by sentences or length could be better, but for now:
        chunks.push(`[${source}] ${text}`)
    }

    // Process Services
    data.services.forEach((s: any) => {
        addChunk(`Service: ${s.name}. Price: ${s.price}. ${s.description}. Process: ${s.process}. FAQs: ${s.faqs}`, 'Service')
    })

    // Process Products
    data.products?.forEach((p: any) => {
        addChunk(`Product: ${p.name}. Brand: ${p.brand}. Price: ${p.price}. ${p.description}`, 'Product')
    })

    // Process Locations
    data.locations?.forEach((l: any) => {
        addChunk(`Branch: ${l.name}. Address: ${l.address}. Phone: ${l.phone}. Hours: ${JSON.stringify(l.hours)}`, 'Location')
    })

    // Process Staff
    data.staff.forEach((s: any) => {
        addChunk(`Staff: ${s.name} (${s.title}). Bio: ${s.bio}`, 'Staff')
    })

    // Process Policies
    data.policies.forEach((p: any) => {
        addChunk(`Q: ${p.question} A: ${p.answer}`, 'Policy')
    })

    // Process Pages (Policies/Info)
    data.pages?.forEach((p: any) => {
        addChunk(`Page: ${p.title}. Content: ${p.content}`, 'Page')
    })

    // Process Blogs (Articles)
    data.blogs?.forEach((b: any) => {
        addChunk(`Article: ${b.title}. Category: ${b.category}. Excerpt: ${b.excerpt}. Content: ${b.content}`, 'Article')
    })

    console.log(`Generating embeddings for ${chunks.length} chunks...`)

    const vectors: { text: string, embedding: number[] }[] = []

    // Batch process (OpenAI limit is usually 2048 dimensions, but batch size matters)
    // We'll do one by one or small batches for simplicity
    for (const chunk of chunks) {
        try {
            const response = await openai.embeddings.create({
                model: "text-embedding-3-small",
                input: chunk,
            });
            vectors.push({
                text: chunk,
                embedding: response.data[0].embedding
            })
        } catch (e) {
            console.error("Embedding Error:", e)
        }
    }

    const vectorPath = path.resolve(process.cwd(), 'ivy-vectors.json')
    fs.writeFileSync(vectorPath, JSON.stringify(vectors, null, 2))
    
    return vectorPath
  }

  /**
   * Generates Embeddings using Google Gemini (text-embedding-004)
   * Saves to ivy-vectors-gemini.json
   */
  static async generateGeminiEmbeddings(apiKey: string): Promise<string> {
    const genAI = new GoogleGenAI({ apiKey })
    
    const filePath = await this.generateKnowledgeBase()
    const rawData = fs.readFileSync(filePath, 'utf-8')
    const data = JSON.parse(rawData)

    const chunks: string[] = []
    const addChunk = (text: string, source: string) => {
        if (!text) return
        chunks.push(`[${source}] ${text}`)
    }

    data.services.forEach((s: any) => addChunk(`Service: ${s.name}. Slug: /dich-vu/${s.slug}. Price: ${s.price}. ${s.description}. Process: ${s.process}. FAQs: ${s.faqs}`, 'Service'))
    data.products?.forEach((p: any) => addChunk(`Product: ${p.name}. Slug: /san-pham/${p.slug}. Brand: ${p.brand}. Price: ${p.price}. ${p.description}`, 'Product'))
    data.locations?.forEach((l: any) => addChunk(`Branch: ${l.name}. Address: ${l.address}. Phone: ${l.phone}. Hours: ${JSON.stringify(l.hours)}`, 'Location'))
    data.staff.forEach((s: any) => addChunk(`Staff: ${s.name} (${s.title}). Bio: ${s.bio}`, 'Staff'))
    data.policies.forEach((p: any) => addChunk(`Q: ${p.question} A: ${p.answer}`, 'Policy'))
    data.pages?.forEach((p: any) => addChunk(`Page: ${p.title}. Slug: /${p.slug}. Content: ${p.content}`, 'Page'))
    data.blogs?.forEach((b: any) => addChunk(`Article: ${b.title}. Slug: /blog/${b.slug}. Category: ${b.category}. Excerpt: ${b.excerpt}. Content: ${b.content}`, 'Article'))

    console.log(`Generating Gemini embeddings for ${chunks.length} chunks...`)
    const vectors: { text: string, embedding: number[] }[] = []

    // Gemini has rate limits, so we process in batches
    const BATCH_SIZE = 5
    const DELAY_MS = 1000 // 1 second delay between batches

    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
        const batch = chunks.slice(i, i + BATCH_SIZE)
        console.log(`Processing batch ${i / BATCH_SIZE + 1}/${Math.ceil(chunks.length / BATCH_SIZE)}...`)
        
        const promises = batch.map(async (chunk) => {
            try {
                const result = await genAI.models.embedContent({
                    model: "text-embedding-004",
                    contents: [{ parts: [{ text: chunk }] }]
                })
                
                if (result.embeddings && result.embeddings[0] && result.embeddings[0].values) {
                    return {
                        text: chunk,
                        embedding: result.embeddings[0].values
                    }
                }
            } catch (e) {
                console.error("Gemini Embedding Error for chunk:", chunk.substring(0, 50) + "...", e)
            }
            return null
        })

        const results = await Promise.all(promises)
        results.forEach(r => {
            if (r) vectors.push(r)
        })

        // Rate limit protection
        if (i + BATCH_SIZE < chunks.length) {
            await new Promise(resolve => setTimeout(resolve, DELAY_MS))
        }
    }

    const vectorPath = path.resolve(process.cwd(), 'ivy-vectors-gemini.json')
    fs.writeFileSync(vectorPath, JSON.stringify(vectors, null, 2))
    
    return vectorPath
  }

  /**
   * Orchestrates the full sync process:
   * 1. Updates Status
   * 2. Generates Embeddings
   * 3. Updates Status
   */
  static async sync(): Promise<string> {
    const payload = await getPayloadClient()
    
    try {
      await payload.updateGlobal({
        slug: 'ai-settings' as any,
        data: {
          isSyncing: true,
          syncStatus: 'Syncing started (Job)...'
        } as any
      })

      const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY
      if (!apiKey) throw new Error('Missing API Key')

      // Default to Gemini
      const vectorPath = await this.generateGeminiEmbeddings(apiKey)

      await payload.updateGlobal({
        slug: 'ai-settings' as any,
        data: {
          isSyncing: false,
          lastSyncedAt: new Date().toISOString(),
          syncStatus: 'Success (Job)'
        } as any
      })

      return vectorPath
    } catch (error: any) {
      console.error('Sync Job Error:', error)
      await payload.updateGlobal({
        slug: 'ai-settings' as any,
        data: {
          isSyncing: false,
          syncStatus: `Failed: ${error.message}`
        } as any
      })
      throw error
    }
  }
}
