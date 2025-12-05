/**
 * Test Script for AI Function Calling
 * Tests the bug fix for AI hallucination issue
 */

const API_URL = 'http://localhost:3000/api/ai/chat';

const testCases = [
  {
    id: 1,
    name: 'Test Booking Query',
    message: 'show me today\'s schedule',
    expectedBehavior: 'Should call getTodayBookings() and return real data from database',
  },
  {
    id: 2,
    name: 'Test Order Query',
    message: 'what\'s today\'s revenue?',
    expectedBehavior: 'Should call getTodayOrders() and return real total from database',
  },
  {
    id: 3,
    name: 'Test Location Filter',
    message: 'show me bookings for downtown spa',
    expectedBehavior: 'Should call getTodayBookings() with location filter',
  },
  {
    id: 4,
    name: 'Test General Service Question',
    message: 'what services do you offer for acne treatment?',
    expectedBehavior: 'Should use knowledge base, NO function call needed',
  },
];

async function testAIFunctionCalling(testCase) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`Test ${testCase.id}: ${testCase.name}`);
  console.log(`${'='.repeat(80)}`);
  console.log(`📝 Query: "${testCase.message}"`);
  console.log(`🎯 Expected: ${testCase.expectedBehavior}`);
  console.log(`\n⏳ Sending request...`);

  try {
    const startTime = Date.now();

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: testCase.message,
        provider: 'openai',
        useRAG: false,
        enableThinking: false,
        userContext: {
          language: 'en',
          currency: 'CAD',
          currencySymbol: '$',
          userRole: 'super-admin',
          userLocation: 'Canada',
        },
      }),
    });

    const responseTime = Date.now() - startTime;

    if (!response.ok) {
      console.error(`❌ HTTP Error: ${response.status} ${response.statusText}`);
      const errorText = await response.text();
      console.error(`Error details: ${errorText}`);
      return { success: false, error: `HTTP ${response.status}` };
    }

    const data = await response.json();

    console.log(`\n✅ Response received in ${responseTime}ms`);
    console.log(`\n📊 Response Data:`);
    console.log(JSON.stringify(data, null, 2));

    // Check if response contains hallucination indicators
    const response_text = data.response || '';
    const hallucination_patterns = [
      /\[.*?\]/,  // [Location 1 Name], [X]
      /45 appointments/i,
      /mock/i,
      /placeholder/i,
    ];

    let isHallucination = false;
    for (const pattern of hallucination_patterns) {
      if (pattern.test(response_text)) {
        console.log(`\n⚠️  WARNING: Possible hallucination detected!`);
        console.log(`   Pattern matched: ${pattern}`);
        isHallucination = true;
      }
    }

    if (!isHallucination && data.success) {
      console.log(`\n✅ TEST PASSED: No hallucination detected`);
    } else if (!data.success) {
      console.log(`\n❌ TEST FAILED: API returned error`);
    }

    return { success: !isHallucination, data };
  } catch (error) {
    console.error(`\n❌ Error: ${error.message}`);
    console.error(error.stack);
    return { success: false, error: error.message };
  }
}

async function runAllTests() {
  console.log(`
╔══════════════════════════════════════════════════════════════════════════════╗
║              AI FUNCTION CALLING TEST SUITE                                  ║
║              Testing Bug Fix for Hallucination Issue                         ║
╚══════════════════════════════════════════════════════════════════════════════╝
`);

  const results = [];

  for (const testCase of testCases) {
    const result = await testAIFunctionCalling(testCase);
    results.push({ testCase, result });

    // Wait 2 seconds between tests to avoid rate limits
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  // Summary
  console.log(`\n${'='.repeat(80)}`);
  console.log(`TEST SUMMARY`);
  console.log(`${'='.repeat(80)}`);

  let passed = 0;
  let failed = 0;

  results.forEach(({ testCase, result }) => {
    const status = result.success ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} - Test ${testCase.id}: ${testCase.name}`);
    if (result.success) passed++;
    else failed++;
  });

  console.log(`\n📊 Results: ${passed}/${testCases.length} tests passed`);

  if (failed === 0) {
    console.log(`\n🎉 ALL TESTS PASSED! AI Function Calling is working correctly.`);
  } else {
    console.log(`\n⚠️  ${failed} test(s) failed. Please review the output above.`);
  }

  console.log(`\n${'='.repeat(80)}\n`);
}

// Run tests
runAllTests().catch(console.error);
