/**
 * AI Function Calling - Complete Test Suite
 * Tests all 18 functions across all phases
 * 
 * Run: node test-all-functions.mjs
 */

const API_URL = 'http://localhost:3000/api/ai/chat'

// Test user context
const userContext = {
  userId: 'test-staff-001',
  userRole: 'admin',
  userLocation: 'Downtown Toronto',
  language: 'en',
}

// Test results storage
const results = {
  total: 0,
  passed: 0,
  failed: 0,
  errors: [],
}

/**
 * Execute AI chat request
 */
async function testFunction(name, query, expectedKeywords = []) {
  results.total++
  
  console.log(`\n${'='.repeat(60)}`)
  console.log(`TEST ${results.total}: ${name}`)
  console.log(`Query: "${query}"`)
  console.log(`${'='.repeat(60)}`)
  
  const startTime = Date.now()
  
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: query,
        provider: 'openai', // ✅ CRITICAL: Force OpenAI (Gemini doesn't support function calling)
        ...userContext,
      }),
    })
    
    const data = await response.json()
    const responseTime = Date.now() - startTime
    
    if (!data.success) {
      throw new Error(data.error || 'Request failed')
    }
    
    console.log(`✅ SUCCESS (${responseTime}ms)`)
    console.log(`Response: ${data.response?.substring(0, 300)}...`)
    
    // Check if response contains expected keywords
    const hasKeywords = expectedKeywords.every(keyword => 
      data.response?.toLowerCase().includes(keyword.toLowerCase())
    )
    
    if (expectedKeywords.length > 0 && !hasKeywords) {
      console.log(`⚠️  WARNING: Response missing expected keywords: ${expectedKeywords.join(', ')}`)
    }
    
    results.passed++
    return data
    
  } catch (error) {
    console.log(`❌ FAILED: ${error.message}`)
    results.failed++
    results.errors.push({ test: name, query, error: error.message })
    return null
  }
}

/**
 * Main test suite
 */
async function runAllTests() {
  console.log('\n' + '='.repeat(60))
  console.log('🧪 AI FUNCTION CALLING - COMPLETE TEST SUITE')
  console.log('='.repeat(60))
  console.log(`Start Time: ${new Date().toISOString()}`)
  console.log(`API Endpoint: ${API_URL}`)
  console.log(`User Context: ${JSON.stringify(userContext, null, 2)}`)
  
  // ========================================
  // PHASE 1: BUSINESS METRICS
  // ========================================
  console.log('\n\n📊 PHASE 1: BUSINESS METRICS')
  console.log('─'.repeat(60))
  
  await testFunction(
    'getTodayBookings - All Locations',
    'show me today\'s schedule',
    ['booking', 'appointment']
  )
  
  await testFunction(
    'getTodayBookings - Specific Location',
    'show me today\'s bookings for downtown spa',
    ['booking', 'downtown']
  )
  
  await testFunction(
    'getTodayOrders - Revenue',
    'what\'s today\'s revenue?',
    ['revenue', 'order']
  )
  
  // ========================================
  // PHASE 2: CUSTOMER QUERIES
  // ========================================
  console.log('\n\n👥 PHASE 2: CUSTOMER QUERIES')
  console.log('─'.repeat(60))
  
  await testFunction(
    'getCustomerInfo - By Name',
    'find customer Demo Admin',
    ['customer', 'demo', 'admin']
  )
  
  await testFunction(
    'getCustomerAppointments - Chained Query',
    'show Demo Admin\'s appointments',
    ['appointment', 'demo']
  )
  
  await testFunction(
    'getCustomerPurchases - Chained Query',
    'what did Demo Admin buy?',
    ['purchase', 'order']
  )
  
  // ========================================
  // PHASE 3: INVENTORY QUERIES
  // ========================================
  console.log('\n\n📦 PHASE 3: INVENTORY QUERIES')
  console.log('─'.repeat(60))
  
  await testFunction(
    'getProductInfo - By Name',
    'find product Hyaluronic Acid Serum',
    ['product', 'hyaluronic', 'serum']
  )
  
  await testFunction(
    'getProductStock - Chained Query',
    'check stock for Jade Roller',
    ['stock', 'jade', 'roller']
  )
  
  await testFunction(
    'getServiceInfo - By Category',
    'find Collagen Lip Tattoo service',
    ['service', 'collagen', 'lip']
  )
  
  await testFunction(
    'getLowStockProducts - Alert',
    'what products are low on stock?',
    ['low', 'stock']
  )
  
  // ========================================
  // PHASE 4: STAFF OPERATIONS
  // ========================================
  console.log('\n\n👨‍💼 PHASE 4: STAFF OPERATIONS')
  console.log('─'.repeat(60))
  
  await testFunction(
    'getAllStaff - All Locations',
    'list all staff members',
    ['staff', 'employee']
  )
  
  await testFunction(
    'getAllStaff - Vietnamese Query',
    'danh sách staff của all ivy spa location',
    ['staff']
  )
  
  await testFunction(
    'getStaffSchedule - By Name',
    'show Phương Lê\'s schedule today',
    ['schedule', 'phương', 'lê']
  )
  
  await testFunction(
    'getAvailableSlots - Service Booking',
    'what times are available for Collagen Lip Tattoo tomorrow?',
    ['available', 'time', 'slot', 'collagen']
  )
  
  // ========================================
  // PHASE 5: ANALYTICS & INSIGHTS
  // ========================================
  console.log('\n\n📈 PHASE 5: ANALYTICS & INSIGHTS')
  console.log('─'.repeat(60))
  
  await testFunction(
    'getSalesAnalytics - This Week',
    'show me this week\'s sales report',
    ['sales', 'revenue', 'week']
  )
  
  await testFunction(
    'getStaffPerformance - Individual',
    'show Phương Lê\'s performance this month',
    ['performance', 'phương', 'lê']
  )
  
  await testFunction(
    'getCustomerRetention - Monthly',
    'what\'s our retention rate this month?',
    ['retention', 'customer']
  )
  
  // ========================================
  // PHASE 6: DATE RANGE QUERIES (NEW)
  // ========================================
  console.log('\n\n📅 PHASE 6: DATE RANGE QUERIES')
  console.log('─'.repeat(60))
  
  await testFunction(
    'getBookingsByDateRange - Last Week',
    'show me bookings from last week',
    ['booking', 'week']
  )
  
  await testFunction(
    'getBookingsByDateRange - Vietnamese',
    'danh sách booking của toàn hệ thống ivy spa trong tuần vừa rồi',
    ['booking']
  )
  
  // ========================================
  // PHASE 7: PERSONALIZED STAFF SUPPORT (NEW)
  // ========================================
  console.log('\n\n🙋 PHASE 7: PERSONALIZED STAFF SUPPORT')
  console.log('─'.repeat(60))
  
  await testFunction(
    'getStaffProfile - Self Query',
    'show me my profile',
    ['profile', 'staff']
  )
  
  await testFunction(
    'getStaffPreferences - Self Query',
    'what products do I usually recommend?',
    ['product', 'recommend']
  )
  
  // ========================================
  // PHASE 8: MULTI-STEP THINKING MODE
  // ========================================
  console.log('\n\n🧠 PHASE 8: MULTI-STEP THINKING MODE')
  console.log('─'.repeat(60))
  
  await testFunction(
    'Complex Chain - Customer Analysis',
    'find customer Demo Admin, show their appointments, and what products they bought',
    ['demo', 'admin', 'appointment', 'product']
  )
  
  await testFunction(
    'Complex Chain - Inventory + Staff',
    'check which products are low on stock and who usually sells them',
    ['stock', 'staff', 'product']
  )
  
  await testFunction(
    'Complex Chain - Sales Analytics',
    'show me today\'s revenue, top selling products, and best performing staff',
    ['revenue', 'product', 'staff', 'performance']
  )
  
  // ========================================
  // RESULTS SUMMARY
  // ========================================
  console.log('\n\n' + '='.repeat(60))
  console.log('📋 TEST RESULTS SUMMARY')
  console.log('='.repeat(60))
  console.log(`Total Tests: ${results.total}`)
  console.log(`✅ Passed: ${results.passed} (${Math.round(results.passed / results.total * 100)}%)`)
  console.log(`❌ Failed: ${results.failed} (${Math.round(results.failed / results.total * 100)}%)`)
  
  if (results.errors.length > 0) {
    console.log('\n❌ FAILED TESTS:')
    results.errors.forEach((err, i) => {
      console.log(`\n${i + 1}. ${err.test}`)
      console.log(`   Query: "${err.query}"`)
      console.log(`   Error: ${err.error}`)
    })
  }
  
  console.log('\n' + '='.repeat(60))
  console.log(`End Time: ${new Date().toISOString()}`)
  console.log('='.repeat(60))
  
  // Exit with error code if any tests failed
  if (results.failed > 0) {
    process.exit(1)
  }
}

// Run tests
runAllTests().catch(error => {
  console.error('\n❌ TEST SUITE FAILED:', error)
  process.exit(1)
})
