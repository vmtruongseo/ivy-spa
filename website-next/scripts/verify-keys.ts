
import OpenAI from 'openai'
import { GoogleGenAI } from '@google/genai'
import dotenv from 'dotenv'
import path from 'path'

// Force override to ensure we read from .env file
const result = dotenv.config({ path: path.resolve(process.cwd(), '.env'), override: true })

if (result.error) {
  console.error("Error loading .env:", result.error)
}

async function verifyKeys() {
  console.log("Verifying API Keys...")
  
  const openaiKey = process.env.OPENAI_API_KEY
  const geminiKey = process.env.GEMINI_API_KEY

  console.log("OpenAI Key:", openaiKey ? `Present (${openaiKey.substring(0, 15)}...)` : "Missing")
  console.log("Gemini Key:", geminiKey ? `Present (${geminiKey.substring(0, 10)}...)` : "Missing")

  // Test OpenAI
  if (openaiKey) {
    try {
      console.log("Testing OpenAI...")
      const openai = new OpenAI({ apiKey: openaiKey })
      const completion = await openai.chat.completions.create({
        messages: [{ role: "user", content: "Hello" }],
        model: "gpt-3.5-turbo", 
      });
      console.log("OpenAI Success:", completion.choices[0].message.content)
    } catch (error: any) {
      console.error("OpenAI Failed:", error.message)
    }
  }

  // Test Gemini
  if (geminiKey) {
    const genAI = new GoogleGenAI({ apiKey: geminiKey })
    try {
      const modelsToTry = ["gemini-2.5-flash", "gemini-2.5-pro"]
      
      for (const modelName of modelsToTry) {
        try {
            console.log(`Testing Gemini (${modelName})...`)
            const result = await genAI.models.generateContent({
              model: modelName,
              contents: "Hello"
            })
            console.log(`Gemini Success (${modelName}):`, result.text)
            break; // Stop if success
        } catch (e: any) {
            console.error(`Gemini Failed (${modelName}):`, e.message) 
        }
      }

    } catch (error: any) {
      console.error("Gemini General Error:", error.message)
    }
  }
}

verifyKeys()
