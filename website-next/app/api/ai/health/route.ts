/**
 * AI Provider Health Check API
 * 
 * Tests connectivity and response time for all configured providers
 * 
 * GET /api/ai/health
 */

import { NextRequest, NextResponse } from 'next/server'

interface ProviderHealth {
  provider: string
  model: string
  status: 'healthy' | 'degraded' | 'down'
  responseTime: number
  error?: string
  lastChecked: string
}

export async function GET(request: NextRequest) {
  const startTime = Date.now()
  const healthChecks: ProviderHealth[] = []

  try {
    // Fetch AI settings
    const settingsResponse = await fetch('http://localhost:3000/api/ai/settings', {
      cache: 'no-store',
    })

    if (!settingsResponse.ok) {
      return NextResponse.json({
        success: false,
        error: 'Could not fetch AI settings',
      }, { status: 500 })
    }

    const settings = await settingsResponse.json()

    // Test OpenAI
    if (process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes('your-api')) {
      const openaiHealth = await checkOpenAI(settings.openaiModel || 'gpt-4o')
      healthChecks.push(openaiHealth)
    }

    // Test Gemini
    if (process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('your-api')) {
      const geminiHealth = await checkGemini(settings.geminiModel || 'gemini-2.5-flash')
      healthChecks.push(geminiHealth)
    }

    // Test Custom Provider (DeepSeek/Qwen/Kimi)
    if (settings.customApiEnabled && settings.customBaseURL && settings.customApiKey) {
      const customHealth = await checkCustomProvider(
        settings.customApiName || 'Custom Provider',
        settings.customBaseURL,
        settings.customApiKey,
        settings.customModel || 'deepseek-chat'
      )
      healthChecks.push(customHealth)
    }

    // Calculate overall status
    const allHealthy = healthChecks.every(h => h.status === 'healthy')
    const anyDown = healthChecks.some(h => h.status === 'down')
    const overallStatus = allHealthy ? 'healthy' : anyDown ? 'degraded' : 'healthy'

    return NextResponse.json({
      success: true,
      overallStatus,
      providers: healthChecks,
      totalChecks: healthChecks.length,
      healthyProviders: healthChecks.filter(h => h.status === 'healthy').length,
      responseTime: Date.now() - startTime,
    })
  } catch (error) {
    console.error('Health check error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      providers: healthChecks,
    }, { status: 500 })
  }
}

/**
 * Check OpenAI health
 */
async function checkOpenAI(model: string): Promise<ProviderHealth> {
  const startTime = Date.now()
  
  try {
    const OpenAI = (await import('openai')).default
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })

    const response = await openai.chat.completions.create({
      model,
      messages: [{ role: 'user', content: 'ping' }],
      max_tokens: 5,
    })

    const responseTime = Date.now() - startTime

    return {
      provider: 'OpenAI',
      model,
      status: responseTime < 3000 ? 'healthy' : 'degraded',
      responseTime,
      lastChecked: new Date().toISOString(),
    }
  } catch (error) {
    return {
      provider: 'OpenAI',
      model,
      status: 'down',
      responseTime: Date.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
      lastChecked: new Date().toISOString(),
    }
  }
}

/**
 * Check Gemini health
 */
async function checkGemini(model: string): Promise<ProviderHealth> {
  const startTime = Date.now()
  
  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai')
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
    
    const gemini = genAI.getGenerativeModel({ model })
    const result = await gemini.generateContent('ping')
    
    const responseTime = Date.now() - startTime

    return {
      provider: 'Gemini',
      model,
      status: responseTime < 3000 ? 'healthy' : 'degraded',
      responseTime,
      lastChecked: new Date().toISOString(),
    }
  } catch (error) {
    return {
      provider: 'Gemini',
      model,
      status: 'down',
      responseTime: Date.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
      lastChecked: new Date().toISOString(),
    }
  }
}

/**
 * Check Custom Provider health (DeepSeek/Qwen/Kimi)
 */
async function checkCustomProvider(
  name: string,
  baseURL: string,
  apiKey: string,
  model: string
): Promise<ProviderHealth> {
  const startTime = Date.now()
  
  try {
    const OpenAI = (await import('openai')).default
    const customClient = new OpenAI({
      apiKey,
      baseURL,
    })

    const response = await customClient.chat.completions.create({
      model,
      messages: [{ role: 'user', content: 'ping' }],
      max_tokens: 5,
    })

    const responseTime = Date.now() - startTime

    return {
      provider: name,
      model,
      status: responseTime < 5000 ? 'healthy' : 'degraded',
      responseTime,
      lastChecked: new Date().toISOString(),
    }
  } catch (error) {
    return {
      provider: name,
      model,
      status: 'down',
      responseTime: Date.now() - startTime,
      error: error instanceof Error ? error.message : 'Unknown error',
      lastChecked: new Date().toISOString(),
    }
  }
}
