
import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import OpenAI from 'openai'
import { GoogleGenerativeAI as GoogleGenAI } from '@google/generative-ai'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'

export const dynamic = 'force-dynamic'

function isValidKey(key: string | undefined | null): boolean {
  if (!key) return false
  if (key.includes('your-api')) return false
  if (key.length < 20) return false
  // OpenAI keys usually start with sk-
  // Gemini keys usually start with AIza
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

export async function GET() {
  const status = {
    database: { status: 'unknown', latency: 0, message: '' },
    cms: { status: 'unknown', latency: 0, message: '' },
    openai: { status: 'unknown', latency: 0, message: '' },
    gemini: { status: 'unknown', latency: 0, message: '' },
    socket: { status: 'unknown', latency: 0, message: '' },
    zalo: { status: 'unknown', latency: 0, message: '' },
    facebook: { status: 'unknown', latency: 0, message: '' },
    overall: 'healthy' // healthy, degraded, down
  }

  console.log('--- System Status Check Initiated ---')

  // Helper for timeout
  const withTimeout = (promise: Promise<any>, ms: number) => {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), ms))
    ])
  }

  // 1. Check Database & CMS (Payload)
  const checkDB = async () => {
    try {
      const payload = await getPayloadClient()
      const dbStart = Date.now()
      // Simple query to check DB connection
      await withTimeout(payload.findGlobal({ slug: 'finance-settings' }), 5000)
      status.database = { status: 'operational', latency: Date.now() - dbStart, message: 'Connected' }
      status.cms = { status: 'operational', latency: Date.now() - dbStart, message: 'Ready' }
    } catch (error: any) {
      status.database = { status: 'down', latency: 0, message: error.message }
      status.cms = { status: 'degraded', latency: 0, message: 'DB Connection Failed' }
    }
  }

  // 2. Check OpenAI
  const checkOpenAI = async () => {
    try {
      const payload = await getPayloadClient()
      const settings = await payload.findGlobal({ slug: 'integration-settings' }) as any
      
      let apiKey = settings.openaiApiKey
      // console.log('Raw OpenAI Key from DB:', apiKey ? apiKey.substring(0, 10) + '...' : 'undefined')

      if (!isValidKey(apiKey)) {
        // console.log('Invalid DB Key, trying env...')
        apiKey = undefined
      }
      
      if (!apiKey) {
          const envKey = process.env.OPENAI_API_KEY
          if (isValidKey(envKey)) {
              // console.log('Using valid OpenAI Key from process.env')
              apiKey = envKey
          } else {
              // console.log('Invalid process.env Key, trying .env file directly...')
              const directKey = getEnvKeyDirectly('OPENAI_API_KEY')
              if (isValidKey(directKey)) {
                  // console.log('Found valid OpenAI Key in .env file')
                  apiKey = directKey
              }
          }
      }

      if (!apiKey) {
        // console.log('No valid OpenAI Key found anywhere')
        status.openai = { status: 'warning', latency: 0, message: 'Missing API Key' }
      } else {
        // console.log('Testing OpenAI with key:', apiKey.substring(0, 5) + '...')
        const openai = new OpenAI({ apiKey })
        const aiStart = Date.now()
        await withTimeout(openai.models.list(), 5000)
        status.openai = { status: 'operational', latency: Date.now() - aiStart, message: 'Connected' }
      }
    } catch (error: any) {
      console.error('OpenAI Check Failed:', error.message)
      status.openai = { status: 'down', latency: 0, message: error.message }
    }
  }

  // 3. Check Gemini
  const checkGemini = async () => {
    try {
      const payload = await getPayloadClient()
      const settings = await payload.findGlobal({ slug: 'integration-settings' }) as any
      
      let apiKey = settings.geminiApiKey
      if (apiKey && (apiKey.includes('your-api') || apiKey.length < 20)) {
        apiKey = undefined
      }
      apiKey = apiKey || process.env.GEMINI_API_KEY

      if (!apiKey) {
        status.gemini = { status: 'warning', latency: 0, message: 'Missing API Key' }
      } else {
        const genAI = new GoogleGenAI(apiKey)
        // Try gemini-2.5-flash as it is verified to work
        const aiStart = Date.now()
        // Simple generation to test
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
        await withTimeout(model.generateContent('ping'), 5000)
        status.gemini = { status: 'operational', latency: Date.now() - aiStart, message: 'Connected' }
      }
    } catch (error: any) {
      status.gemini = { status: 'down', latency: 0, message: error.message }
    }
  }

  // 4. Check Socket Server
  const checkSocket = async () => {
    try {
      // With custom server, socket runs on the same port as the app
      const port = process.env.PORT || 3000
      const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || `http://localhost:${port}`
      const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || baseUrl
      
      const socketStart = Date.now()
      // Simple fetch to check if server is reachable (Socket.io usually serves a health check or static file)
      // Note: Socket.io handshake is complex, here we just check if the HTTP server is up
      const res = await withTimeout(fetch(socketUrl), 3000)
      if (res.ok || res.status === 404) { // 404 is fine, means server is running but no route
          status.socket = { status: 'operational', latency: Date.now() - socketStart, message: 'Connected' }
      } else {
          status.socket = { status: 'down', latency: 0, message: `HTTP ${res.status}` }
      }
    } catch (error: any) {
      status.socket = { status: 'down', latency: 0, message: 'Unreachable' }
    }
  }

  // 5. Check Zalo Webhook
  const checkZalo = async () => {
    try {
      const zaloSecret = process.env.ZALO_OA_SECRET_KEY
      if (!zaloSecret) {
          status.zalo = { status: 'warning', latency: 0, message: 'Missing Secret Key' }
      } else {
          status.zalo = { status: 'operational', latency: 0, message: 'Configured' }
      }
    } catch (error: any) {
      status.zalo = { status: 'down', latency: 0, message: error.message }
    }
  }

  // 6. Check Facebook Webhook
  const checkFacebook = async () => {
    try {
      const fbToken = process.env.FACEBOOK_ACCESS_TOKEN
      if (!fbToken) {
          status.facebook = { status: 'warning', latency: 0, message: 'Missing Access Token' }
      } else {
          status.facebook = { status: 'operational', latency: 0, message: 'Configured' }
      }
    } catch (error: any) {
      status.facebook = { status: 'down', latency: 0, message: error.message }
    }
  }

  // Run all checks in parallel
  await Promise.allSettled([
    checkDB(),
    checkOpenAI(),
    checkGemini(),
    checkSocket(),
    checkZalo(),
    checkFacebook()
  ])

  // Determine Overall Status
  // Critical services that affect core functionality
  const criticalServices = [status.database, status.cms, status.openai, status.gemini, status.socket]
  // Optional services (Social channels) - their failure shouldn't bring down the "Overall" status
  const optionalServices = [status.zalo, status.facebook]

  const criticalDowns = criticalServices.filter(s => s.status === 'down').length
  const criticalWarnings = criticalServices.filter(s => s.status === 'warning').length
  
  // Optional services only contribute to warnings, never "down"
  const optionalDowns = optionalServices.filter(s => s.status === 'down').length

  if (criticalDowns > 0) status.overall = 'down'
  else if (criticalWarnings > 0 || optionalDowns > 0) status.overall = 'degraded'
  else status.overall = 'healthy'

  return NextResponse.json(status)
}
