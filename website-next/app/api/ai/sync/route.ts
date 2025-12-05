import { NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { GoogleGenerativeAI } from '@google/generative-ai'

/**
 * POST /api/ai/sync
 * Trigger manual AI knowledge base sync
 * Syncs collections to vector database for RAG
 */
export async function POST(req: NextRequest) {
  try {
    const payload = await getPayloadClient()
    
    // Mark as syncing
    await payload.updateGlobal({
      slug: 'ai-settings' as any,
      data: {
        isSyncing: true,
        syncStatus: 'Syncing in progress...',
      },
    }).catch(() => {})
    
    // Get AI settings for included collections
    let includedCollections = ['services', 'products', 'blogs', 'locations']
    try {
      const settings = await payload.findGlobal({ slug: 'ai-settings' as any })
      if (settings?.includedCollections?.length > 0) {
        includedCollections = settings.includedCollections
      }
    } catch (e) {
      console.warn('Could not fetch ai-settings, using defaults')
    }
    
    // Fetch data from collections
    const knowledgeBase: any = {
      generatedAt: new Date().toISOString(),
      business: {
        name: "IVY Beauty & Spa",
        description: "Luxury Medical Aesthetics & Spa in Vietnam",
      },
      data: []
    }
    
    let totalChunks = 0
    const collections: string[] = []
    
    // Helper to extract text from rich text fields
    const extractText = (node: any): string => {
      if (!node) return ''
      if (typeof node === 'string') return node
      if (Array.isArray(node)) return node.map(extractText).join(' ')
      if (typeof node === 'object') {
        if (node.text) return node.text
        if (node.children) return extractText(node.children)
      }
      return ''
    }
    
    // Sync Services
    if (includedCollections.includes('services')) {
      try {
        const services = await payload.find({
          collection: 'services',
          limit: 1000,
        })
        
        services.docs.forEach((s: any) => {
          knowledgeBase.data.push({
            type: 'service',
            id: s.id,
            name: s.name,
            price: s.price,
            duration: s.duration,
            description: extractText(s.description),
            category: s.category?.name || '',
          })
          totalChunks++
        })
        
        collections.push(`services (${services.docs.length})`)
      } catch (e) {
        console.warn('Failed to sync services:', e)
      }
    }
    
    // Sync Products
    if (includedCollections.includes('products')) {
      try {
        const products = await payload.find({
          collection: 'products',
          limit: 500,
        })
        
        products.docs.forEach((p: any) => {
          knowledgeBase.data.push({
            type: 'product',
            id: p.id,
            name: p.name,
            brand: p.brand,
            price: p.price,
            description: extractText(p.description),
          })
          totalChunks++
        })
        
        collections.push(`products (${products.docs.length})`)
      } catch (e) {
        console.warn('Failed to sync products:', e)
      }
    }
    
    // Sync Blogs
    if (includedCollections.includes('blogs')) {
      try {
        const blogs = await payload.find({
          collection: 'blogs',
          limit: 200,
        })
        
        blogs.docs.forEach((b: any) => {
          knowledgeBase.data.push({
            type: 'blog',
            id: b.id,
            title: b.title,
            excerpt: b.excerpt,
            content: extractText(b.content),
          })
          totalChunks++
        })
        
        collections.push(`blogs (${blogs.docs.length})`)
      } catch (e) {
        console.warn('Failed to sync blogs:', e)
      }
    }
    
    // Sync Locations
    if (includedCollections.includes('locations')) {
      try {
        const locations = await payload.find({
          collection: 'locations',
          limit: 50,
        })
        
        locations.docs.forEach((l: any) => {
          knowledgeBase.data.push({
            type: 'location',
            id: l.id,
            name: l.name,
            address: l.address,
            phone: l.phone,
            hours: l.hours,
          })
          totalChunks++
        })
        
        collections.push(`locations (${locations.docs.length})`)
      } catch (e) {
        console.warn('Failed to sync locations:', e)
      }
    }
    
    // TODO: Generate embeddings with Gemini API
    // For now, save as JSON for Customer Support Chatbot to use
    const fs = await import('fs/promises')
    const path = await import('path')
    const vectorDbPath = path.join(process.cwd(), 'ivy-knowledge-base.json')
    
    await fs.writeFile(
      vectorDbPath, 
      JSON.stringify(knowledgeBase, null, 2),
      'utf-8'
    )
    
    // Update sync status
    await payload.updateGlobal({
      slug: 'ai-settings' as any,
      data: {
        lastSyncedAt: new Date().toISOString(),
        isSyncing: false,
        syncStatus: `Success: ${totalChunks} chunks synced from ${collections.length} collections`,
      },
    }).catch(() => {})

    return NextResponse.json({ 
      success: true, 
      message: 'Knowledge base synced successfully',
      totalChunks,
      collections,
    })
  } catch (error: any) {
    console.error('Sync Error:', error)
    
    // Update sync status with error
    try {
      const payload = await getPayloadClient()
      await payload.updateGlobal({
        slug: 'ai-settings' as any,
        data: {
          isSyncing: false,
          syncStatus: `Error: ${error.message}`,
        },
      }).catch(() => {})
    } catch (updateError) {
      console.error('Failed to update sync status:', updateError)
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Sync failed',
      }, 
      { status: 500 }
    )
  }
}
