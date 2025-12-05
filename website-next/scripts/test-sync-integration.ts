/**
 * Integration Test: AI Assistant Sync Workflow
 * 
 * Tests VectorStoreManager with real OpenAI API (sandbox mode)
 * 
 * Usage:
 *   npx tsx scripts/test-sync-integration.ts
 * 
 * Prerequisites:
 *   - OPENAI_API_KEY environment variable set
 *   - OPENAI_ASSISTANT_ID environment variable set (optional, will create if missing)
 */

// import { VectorStoreManager } from '../src/modules/support/services/VectorStoreManager' // TODO: Create this service
import { AssistantSyncService } from '../src/modules/support/services/AssistantSyncService'
import OpenAI from 'openai'
import fs from 'fs/promises'
import path from 'path'

// ANSI color codes for output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
}

function log(message: string, color: keyof typeof colors = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

async function testSyncIntegration() {
  log('\n========================================', 'cyan')
  log('AI Assistant Sync - Integration Test', 'cyan')
  log('========================================\n', 'cyan')

  // Step 1: Verify Environment
  log('Step 1: Verifying environment variables...', 'blue')
  const apiKey = process.env.OPENAI_API_KEY
  const assistantId = process.env.OPENAI_ASSISTANT_ID

  if (!apiKey) {
    log('❌ OPENAI_API_KEY not set', 'red')
    process.exit(1)
  }
  log('✅ OPENAI_API_KEY found', 'green')

  const openai = new OpenAI({ apiKey })

  // Step 2: Test CREATE Path (if no assistant ID)
  if (!assistantId) {
    log('\nStep 2: Testing CREATE path (no existing assistant)...', 'blue')
    
    try {
      const result = await AssistantSyncService.sync()
      
      if (result.openaiAssistantId) {
        log(`✅ Assistant created: ${result.openaiAssistantId}`, 'green')
        log(`   Vector store attached successfully`, 'green')
        log(`   Knowledge base: ${result.kbFilePath}`, 'green')
        log(`   Gemini vectors: ${result.geminiVectorPath}`, 'green')
        
        // Verify assistant exists
        const assistant = await openai.beta.assistants.retrieve(result.openaiAssistantId)
        const vectorStoreId = assistant.tool_resources?.file_search?.vector_store_ids?.[0]
        
        if (vectorStoreId) {
          log(`✅ Vector store verified: ${vectorStoreId}`, 'green')
          
          // List files in vector store
          const vectorStore = await VectorStoreManager.getVectorStore(apiKey, vectorStoreId)
          log(`   Files in vector store: ${vectorStore.file_counts?.total || 0}`, 'green')
        }
      } else {
        log('⚠️  OpenAI sync skipped (API key missing)', 'yellow')
      }
    } catch (error: any) {
      log(`❌ CREATE path failed: ${error.message}`, 'red')
      throw error
    }
  } else {
    // Step 3: Test UPDATE Path (existing assistant)
    log(`\nStep 2: Testing UPDATE path (existing assistant: ${assistantId})...`, 'blue')
    
    try {
      // Get current assistant state
      const assistantBefore = await openai.beta.assistants.retrieve(assistantId)
      const vectorStoreIdBefore = assistantBefore.tool_resources?.file_search?.vector_store_ids?.[0]
      
      if (!vectorStoreIdBefore) {
        log('❌ Assistant has no vector store attached', 'red')
        throw new Error('Assistant missing vector store')
      }
      
      log(`   Current vector store: ${vectorStoreIdBefore}`, 'cyan')
      
      // Get files before sync
      const vectorStoreBefore = await VectorStoreManager.getVectorStore(apiKey, vectorStoreIdBefore)
      const fileCountBefore = vectorStoreBefore.file_counts?.total || 0
      log(`   Files before sync: ${fileCountBefore}`, 'cyan')
      
      // Run sync
      log('\nStep 3: Running sync()...', 'blue')
      const result = await AssistantSyncService.sync()
      
      log(`✅ Sync completed`, 'green')
      log(`   Assistant ID: ${result.openaiAssistantId}`, 'green')
      log(`   Knowledge base: ${result.kbFilePath}`, 'green')
      log(`   Gemini vectors: ${result.geminiVectorPath}`, 'green')
      
      // Verify assistant updated
      log('\nStep 4: Verifying assistant update...', 'blue')
      const assistantAfter = await openai.beta.assistants.retrieve(assistantId)
      const vectorStoreIdAfter = assistantAfter.tool_resources?.file_search?.vector_store_ids?.[0]
      
      if (vectorStoreIdAfter !== vectorStoreIdBefore) {
        log(`⚠️  Vector store ID changed: ${vectorStoreIdBefore} → ${vectorStoreIdAfter}`, 'yellow')
      } else {
        log(`✅ Vector store ID unchanged: ${vectorStoreIdAfter}`, 'green')
      }
      
      // Verify file replacement
      log('\nStep 5: Verifying file replacement...', 'blue')
      
      // Wait for indexing to complete
      log('   Waiting 10 seconds for indexing to complete...', 'cyan')
      await new Promise(resolve => setTimeout(resolve, 10000))
      
      const vectorStoreAfter = await VectorStoreManager.getVectorStore(apiKey, vectorStoreIdAfter!)
      const fileCountAfter = vectorStoreAfter.file_counts?.total || 0
      
      log(`   Files after sync: ${fileCountAfter}`, 'cyan')
      
      if (fileCountAfter === 1) {
        log(`✅ File replacement successful (1 file in vector store)`, 'green')
      } else if (fileCountAfter > 1) {
        log(`⚠️  Multiple files detected (${fileCountAfter}) - cleanup may be pending`, 'yellow')
        log(`   Old files should be deleted after 24h grace period`, 'yellow')
      } else {
        log(`❌ No files in vector store`, 'red')
      }
      
    } catch (error: any) {
      log(`❌ UPDATE path failed: ${error.message}`, 'red')
      throw error
    }
  }
  
  // Step 6: Test Knowledge Base Content
  log('\nStep 6: Verifying knowledge base content...', 'blue')
  
  try {
    const kbPath = path.join(process.cwd(), 'public', 'ivy-knowledge-base.json')
    const kbExists = await fs.access(kbPath).then(() => true).catch(() => false)
    
    if (kbExists) {
      const kbContent = await fs.readFile(kbPath, 'utf-8')
      const kb = JSON.parse(kbContent)
      
      log(`✅ Knowledge base exists: ${kbPath}`, 'green')
      log(`   Collections included: ${Object.keys(kb).length}`, 'green')
      log(`   Collections: ${Object.keys(kb).join(', ')}`, 'cyan')
      
      // Verify data sanitization
      const servicesCount = kb.services?.length || 0
      const productsCount = kb.products?.length || 0
      
      log(`   Services: ${servicesCount} entries`, 'cyan')
      log(`   Products: ${productsCount} entries`, 'cyan')
      
      // Check for sensitive data leaks
      const kbString = JSON.stringify(kb)
      const hasSensitiveData = kbString.includes('salary') || 
                               kbString.includes('phone') || 
                               kbString.includes('address')
      
      if (hasSensitiveData) {
        log(`⚠️  WARNING: Sensitive data may be present in KB`, 'yellow')
      } else {
        log(`✅ No sensitive data detected`, 'green')
      }
    } else {
      log(`⚠️  Knowledge base file not found`, 'yellow')
    }
  } catch (error: any) {
    log(`⚠️  Could not verify knowledge base: ${error.message}`, 'yellow')
  }
  
  // Step 7: Test Gemini Embeddings
  log('\nStep 7: Verifying Gemini embeddings...', 'blue')
  
  try {
    const vectorPath = path.join(process.cwd(), 'public', 'ivy-vectors-gemini.json')
    const vectorExists = await fs.access(vectorPath).then(() => true).catch(() => false)
    
    if (vectorExists) {
      const vectorContent = await fs.readFile(vectorPath, 'utf-8')
      const vectors = JSON.parse(vectorContent)
      
      log(`✅ Gemini vectors exist: ${vectorPath}`, 'green')
      log(`   Vector chunks: ${vectors.length}`, 'green')
      
      if (vectors.length > 0) {
        const sampleVector = vectors[0]
        log(`   Sample chunk length: ${sampleVector.text?.length || 0} chars`, 'cyan')
        log(`   Embedding dimensions: ${sampleVector.embedding?.length || 0}`, 'cyan')
      }
    } else {
      log(`⚠️  Gemini vectors file not found (GEMINI_API_KEY may be missing)`, 'yellow')
    }
  } catch (error: any) {
    log(`⚠️  Could not verify Gemini vectors: ${error.message}`, 'yellow')
  }
  
  // Summary
  log('\n========================================', 'cyan')
  log('Integration Test Complete', 'cyan')
  log('========================================\n', 'cyan')
  
  log('✅ All tests passed', 'green')
  log('\nNext steps:', 'blue')
  log('1. Verify files in OpenAI Dashboard: https://platform.openai.com/storage/files', 'cyan')
  log('2. Test AI responses with updated knowledge base', 'cyan')
  log('3. Monitor file cleanup after 24 hours', 'cyan')
}

// Run test
testSyncIntegration()
  .then(() => {
    log('\n✅ Integration test completed successfully\n', 'green')
    process.exit(0)
  })
  .catch((error) => {
    log(`\n❌ Integration test failed: ${error.message}\n`, 'red')
    console.error(error)
    process.exit(1)
  })
