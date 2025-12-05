#!/usr/bin/env node

/**
 * Test AI Chat API with Real OpenAI/Gemini Integration
 * Usage: node scripts/test-ai-chat.mjs
 */

const API_URL = 'http://localhost:3000/api/ai/chat';

const testMessages = [
  {
    name: 'Vietnamese Greeting',
    message: 'Xin chào',
    provider: 'openai'
  },
  {
    name: 'Service Price Query',
    message: 'Giá dịch vụ HydraFacial bao nhiêu?',
    provider: 'openai'
  },
  {
    name: 'Policy Question',
    message: 'Chính sách hủy lịch hẹn như thế nào?',
    provider: 'openai'
  },
  {
    name: 'Gemini Fallback Test',
    message: 'Tell me about IVY Spa',
    provider: 'gemini'
  }
];

async function testAIChat(test) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Test: ${test.name}`);
  console.log(`Message: "${test.message}"`);
  console.log(`Provider: ${test.provider}`);
  console.log('-'.repeat(60));

  const startTime = Date.now();

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: test.message,
        provider: test.provider,
        useRAG: false, // Basic test without RAG
      }),
    });

    const elapsed = Date.now() - startTime;
    const data = await response.json();

    if (!response.ok) {
      console.log(`❌ HTTP Error: ${response.status}`);
      console.log(`Error: ${data.error || 'Unknown error'}`);
      return false;
    }

    if (!data.success) {
      console.log(`❌ API Error: ${data.error}`);
      return false;
    }

    // Check if response is mock or real
    const isMock = data.response.includes('[OpenAI') || data.response.includes('[Gemini') || data.response.includes('Mock response');

    console.log(`✅ Success!`);
    console.log(`Provider: ${data.provider}`);
    console.log(`Response Time: ${data.responseTime}ms (Total: ${elapsed}ms)`);
    console.log(`Failover: ${data.failedOver ? 'Yes' : 'No'}`);
    console.log(`Type: ${isMock ? '⚠️  MOCK' : '🎉 REAL AI'}`);
    console.log(`\nResponse:\n"${data.response}"\n`);

    if (isMock) {
      console.log(`⚠️  WARNING: Still receiving mock responses!`);
      console.log(`   Check: API keys in .env.local`);
      console.log(`   Check: OpenAI/Gemini SDK initialization`);
      return false;
    }

    return true;

  } catch (error) {
    console.log(`❌ Request Failed: ${error.message}`);
    return false;
  }
}

async function runTests() {
  console.log('\n🤖 AI Chat API Integration Test');
  console.log('═'.repeat(60));

  let passed = 0;
  let failed = 0;

  for (const test of testMessages) {
    const result = await testAIChat(test);
    if (result) {
      passed++;
    } else {
      failed++;
    }
    // Wait 1 second between tests to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log('\n' + '═'.repeat(60));
  console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed\n`);

  if (failed === 0) {
    console.log('🎉 All tests passed! AI Chat is working with real providers.\n');
  } else {
    console.log('⚠️  Some tests failed. Check logs above for details.\n');
  }
}

// Run tests
runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
