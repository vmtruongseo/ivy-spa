
import { getPayload } from 'payload'
import config from '../payload.config'
import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(__dirname, '../.env') })

async function testAIConfig() {
  console.log("Starting AI Config Test...")
  try {
    const payload = await getPayload({ config })
    console.log("Payload initialized.")

    const settings = await payload.findGlobal({
      slug: 'integration-settings',
      depth: 1,
    }) as any

    console.log("Raw Settings:", JSON.stringify(settings, null, 2))

    const openaiKey = settings.openaiApiKey || process.env.OPENAI_API_KEY
    const geminiKey = settings.geminiApiKey || process.env.GEMINI_API_KEY
    const primaryProvider = settings.primaryAIProvider || 'openai'
    
    console.log("--- Resolved Config ---")
    console.log("OpenAI Key Present:", !!openaiKey)
    console.log("Gemini Key Present:", !!geminiKey)
    console.log("Primary Provider:", primaryProvider)
    console.log("OpenAI Model:", settings.openaiModel)
    console.log("Gemini Model:", settings.geminiModel)

  } catch (error) {
    console.error("Error fetching config:", error)
  }
  process.exit(0)
}

testAIConfig()
