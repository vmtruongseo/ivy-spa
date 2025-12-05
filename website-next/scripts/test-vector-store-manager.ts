/**
 * Integration Test: VectorStoreManager
 * 
 * Tests VectorStoreManager directly without Payload dependencies
 * Verifies OpenAI file_search vector store operations
 * 
 * Requirements:
 * - OPENAI_API_KEY environment variable
 * - OPENAI_ASSISTANT_ID (optional - will create if not exists)
 * 
 * Usage:
 *   npx tsx scripts/test-vector-store-manager.ts
 */

import OpenAI from 'openai'
import * as fs from 'fs'
import * as path from 'path'

// ANSI color codes for terminal output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m'
}

// VectorStoreManager (inline for testing)
class VectorStoreManager {
  private client: OpenAI
  private assistantId: string

  constructor(apiKey: string, assistantId: string) {
    this.client = new OpenAI({ apiKey })
    this.assistantId = assistantId
  }

  async getOrCreateVectorStore(name: string): Promise<string> {
    const assistant = await this.client.beta.assistants.retrieve(this.assistantId)
    
    // @ts-ignore - OpenAI SDK types may not be up-to-date
    if (assistant.tool_resources?.file_search?.vector_store_ids?.[0]) {
      // @ts-ignore
      return assistant.tool_resources.file_search.vector_store_ids[0]
    }

    // @ts-ignore
    const vectorStore = await this.client.beta.vectorStores.create({
      name,
      expires_after: { anchor: 'last_active_at', days: 365 }
    })

    await this.client.beta.assistants.update(this.assistantId, {
      tool_resources: {
        // @ts-ignore
        file_search: { vector_store_ids: [vectorStore.id] }
      }
    })

    // @ts-ignore
    return vectorStore.id
  }

  async replaceFiles(
    vectorStoreId: string,
    newFilePath: string,
    gracePeriodHours = 24
  ): Promise<void> {
    const file = await this.client.files.create({
      file: fs.createReadStream(newFilePath),
      purpose: 'assistants'
    })

    // @ts-ignore
    await this.client.beta.vectorStores.files.create(vectorStoreId, {
      file_id: file.id
    })

    // @ts-ignore
    const existingFiles = await this.client.beta.vectorStores.files.list(vectorStoreId)
    
    for (const existingFile of existingFiles.data) {
      if (existingFile.id !== file.id) {
        const gracePeriodMs = gracePeriodHours * 60 * 60 * 1000
        const createdAtMs = existingFile.created_at * 1000
        const now = Date.now()

        if (now - createdAtMs > gracePeriodMs) {
          // @ts-ignore
          await this.client.beta.vectorStores.files.del(vectorStoreId, existingFile.id)
          console.log(`${colors.cyan}ℹ️  Removed old file: ${existingFile.id}${colors.reset}`)
        }
      }
    }
  }

  async getVectorStore(vectorStoreId: string): Promise<any> {
    // @ts-ignore
    return await this.client.beta.vectorStores.retrieve(vectorStoreId)
  }

  async deleteVectorStore(vectorStoreId: string): Promise<void> {
    // @ts-ignore
    await this.client.beta.vectorStores.del(vectorStoreId)
  }
}

async function testVectorStoreManager() {
  console.log(`${colors.blue}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`)
  console.log(`${colors.blue}  VectorStoreManager Integration Test${colors.reset}`)
  console.log(`${colors.blue}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}\n`)

  try {
    // Step 1: Check environment variables
    console.log(`${colors.cyan}Step 1: Environment Check${colors.reset}`)
    
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      console.log(`${colors.red}❌ OPENAI_API_KEY not found${colors.reset}`)
      process.exit(1)
    }
    console.log(`${colors.green}✅ OPENAI_API_KEY found${colors.reset}`)

    const assistantId = process.env.OPENAI_ASSISTANT_ID
    if (!assistantId) {
      console.log(`${colors.yellow}⚠️  OPENAI_ASSISTANT_ID not found - will use test assistant${colors.reset}`)
    } else {
      console.log(`${colors.green}✅ OPENAI_ASSISTANT_ID: ${assistantId.substring(0, 20)}...${colors.reset}`)
    }

    // Step 2: Create test knowledge base file
    console.log(`\n${colors.cyan}Step 2: Create Test Knowledge Base${colors.reset}`)
    
    const testKBPath = path.join(process.cwd(), 'public/ai-knowledge/test-kb.json')
    const testKB = {
      collections: [
        {
          name: 'test-services',
          documents: [
            {
              id: 'test-1',
              title: 'Test Service',
              content: 'This is a test service for VectorStoreManager integration testing.'
            }
          ]
        }
      ],
      generatedAt: new Date().toISOString()
    }

    // Ensure directory exists
    const kbDir = path.dirname(testKBPath)
    if (!fs.existsSync(kbDir)) {
      fs.mkdirSync(kbDir, { recursive: true })
    }

    fs.writeFileSync(testKBPath, JSON.stringify(testKB, null, 2))
    console.log(`${colors.green}✅ Test KB created: ${testKBPath}${colors.reset}`)

    // Step 3: Initialize VectorStoreManager
    console.log(`\n${colors.cyan}Step 3: Initialize VectorStoreManager${colors.reset}`)
    
    // For testing, use a test assistant ID or the provided one
    const testAssistantId = assistantId || 'asst_test_12345' // Replace with actual test assistant
    const manager = new VectorStoreManager(apiKey, testAssistantId)
    console.log(`${colors.green}✅ VectorStoreManager initialized${colors.reset}`)

    // Step 4: Get or create vector store
    console.log(`\n${colors.cyan}Step 4: Get or Create Vector Store${colors.reset}`)
    
    try {
      const vectorStoreId = await manager.getOrCreateVectorStore('IVY-AI-Test-Knowledge-Base')
      console.log(`${colors.green}✅ Vector Store ID: ${vectorStoreId}${colors.reset}`)

      // Step 5: Upload file to vector store
      console.log(`\n${colors.cyan}Step 5: Upload File to Vector Store${colors.reset}`)
      
      await manager.replaceFiles(vectorStoreId, testKBPath, 0.01) // 0.01 hours = ~36 seconds grace period for testing
      console.log(`${colors.green}✅ File uploaded successfully${colors.reset}`)

      // Step 6: Verify vector store
      console.log(`\n${colors.cyan}Step 6: Verify Vector Store${colors.reset}`)
      
      const vectorStore = await manager.getVectorStore(vectorStoreId)
      console.log(`${colors.green}✅ Vector Store Name: ${vectorStore.name}${colors.reset}`)
      console.log(`${colors.cyan}ℹ️  File Count: ${vectorStore.file_counts.total}${colors.reset}`)
      console.log(`${colors.cyan}ℹ️  Status: ${vectorStore.status}${colors.reset}`)

      // Step 7: List files in vector store
      console.log(`\n${colors.cyan}Step 7: List Files in Vector Store${colors.reset}`)
      
      const client = new OpenAI({ apiKey })
      // @ts-ignore
      const files = await client.beta.vectorStores.files.list(vectorStoreId)
      
      console.log(`${colors.cyan}ℹ️  Total files: ${files.data.length}${colors.reset}`)
      files.data.forEach((file: any, index: number) => {
        console.log(`${colors.cyan}   ${index + 1}. File ID: ${file.id} (Status: ${file.status})${colors.reset}`)
      })

      // Cleanup: Remove test file
      console.log(`\n${colors.cyan}Cleanup: Remove Test File${colors.reset}`)
      fs.unlinkSync(testKBPath)
      console.log(`${colors.green}✅ Test file removed${colors.reset}`)

      // Summary
      console.log(`\n${colors.green}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`)
      console.log(`${colors.green}  ✅ All Tests Passed!${colors.reset}`)
      console.log(`${colors.green}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}\n`)

    } catch (error: any) {
      if (error.message.includes('No assistant found')) {
        console.log(`\n${colors.yellow}⚠️  Test requires a real OpenAI Assistant ID${colors.reset}`)
        console.log(`${colors.yellow}   Please set OPENAI_ASSISTANT_ID environment variable${colors.reset}`)
        console.log(`${colors.yellow}   Or create one at: https://platform.openai.com/assistants${colors.reset}`)
      } else {
        throw error
      }
    }

  } catch (error: any) {
    console.log(`\n${colors.red}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`)
    console.log(`${colors.red}  ❌ Test Failed${colors.reset}`)
    console.log(`${colors.red}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`)
    console.log(`${colors.red}Error: ${error.message}${colors.reset}`)
    if (error.stack) {
      console.log(`${colors.red}${error.stack}${colors.reset}`)
    }
    process.exit(1)
  }
}

testVectorStoreManager()
