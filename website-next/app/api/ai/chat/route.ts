import { NextRequest, NextResponse } from 'next/server'
import { recordAIQueryCost } from '@/modules/support/services/AICostTrackingService'
import { AuditLogService } from '@/modules/support/services/AuditLogService'
import { auth } from '@/auth'

/**
 * AI Chat API Endpoint
 * 
 * Handles chat requests with automatic provider failover
 * Supports both OpenAI and Gemini providers
 */

interface ChatRequest {
  message: string
  provider?: 'openai' | 'gemini' | 'custom'
  conversationId?: string // Session ID for multi-turn conversations
  useRAG?: boolean
  enableThinking?: boolean // Enable multi-step reasoning (o1-preview/o1-mini)
  userId?: string
  userRole?: string
  userLocation?: string
  language?: 'en' | 'vi' | 'fr'
}

interface ChatResponse {
  success: boolean
  response?: string
  provider: string
  failedOver?: boolean
  error?: string
  responseTime: number
  tokensUsed?: number // Phase 6: Token tracking for cost calculation
  conversationSteps?: Array<{ role: 'assistant' | 'function'; content: string; functionName?: string }> // Track intermediate steps for UI display
  conversationId?: string // Return session ID for client to persist
}

export async function POST(request: NextRequest) {
  const session = await auth()
  const user = session?.user
  const startTime = Date.now()

  try {
    const body: ChatRequest = await request.json()
    const { 
      message, 
      provider: requestedProvider, 
      useRAG = false,
      enableThinking = false,
      userId,
      userRole,
      userLocation,
      language = 'en', // Default to English for Canada
      conversationId: providedConversationId // Client-provided session ID
    } = body

    // Generate conversation ID if not provided (for session tracking)
    const conversationId = providedConversationId || `conv_${Date.now()}_${Math.random().toString(36).substring(7)}`

    if (!message || message.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Message is required',
          responseTime: Date.now() - startTime,
        },
        { status: 400 }
      )
    }

    // Fetch AI settings
    const settingsResponse = await fetch('http://localhost:3000/api/ai/settings', {
      cache: 'no-store',
    })

    let settings
    if (settingsResponse.ok) {
      settings = await settingsResponse.json()
    } else {
      // Use defaults if settings not found
      settings = {
        primaryProvider: 'openai',
        fallbackProvider: 'gemini',
        enableFallback: true,
        openaiModel: 'gpt-4o',
        geminiModel: 'gemini-2.5-flash',
        enableThinkingByDefault: false,
        autoDetectComplexQueries: false,
      }
    }
    
    // Fetch Integration Settings for API keys
    let integrationSettings: any = {}
    try {
      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()
      integrationSettings = await payload.findGlobal({
        slug: 'integration-settings' as any,
      })
    } catch (error) {
      console.warn('Could not fetch integration settings, using env vars:', error)
    }

    // Auto-detect complex queries if enabled
    let shouldEnableThinking = enableThinking || settings.enableThinkingByDefault || false
    
    if (settings.autoDetectComplexQueries && !enableThinking) {
      const complexKeywords = ['analyze', 'why', 'should we', 'compare', 'evaluate', 'strategy', 'recommend']
      const messageLC = message.toLowerCase()
      if (complexKeywords.some(kw => messageLC.includes(kw))) {
        shouldEnableThinking = true
        console.log('🤔 Auto-detected complex query, enabling thinking mode')
      }
    }

    // Fetch finance settings for currency
    let currency = 'CAD'
    let currencySymbol = '$'
    try {
      const financeResponse = await fetch('http://localhost:3000/api/globals/finance-settings', {
        cache: 'no-store',
      })
      if (financeResponse.ok) {
        const financeSettings = await financeResponse.json()
        currency = financeSettings.defaultCurrency || 'CAD'
        currencySymbol = financeSettings.currencySymbol || '$'
      }
    } catch (e) {
      console.warn('Could not fetch finance settings, using CAD default')
    }

    // Build user context for AI
    const userContext = {
      userId,
      userRole,
      userLocation,
      language,
      currency,
      currencySymbol,
      ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
    }

    // Auto-detect if query needs function calling (Gemini doesn't support functions)
    const needsFunctionCalling = /schedule|booking|appointment|revenue|sales|order|customer|stock|product|service|find|search|notification|alert/i.test(message)
    
    // Check if OpenAI key is available (from Integration Settings OR env vars)
    // Use nullish coalescing to handle empty strings from DB
    const openaiKey = (integrationSettings?.openaiApiKey && integrationSettings.openaiApiKey.trim()) || process.env.OPENAI_API_KEY
    const hasValidOpenAIKey = openaiKey && !openaiKey.includes('your-') && openaiKey.startsWith('sk-')
    
    console.log('🔍 API Key Detection:', {
      hasIntegrationKey: !!integrationSettings?.openaiApiKey,
      hasEnvKey: !!process.env.OPENAI_API_KEY,
      keyValid: hasValidOpenAIKey,
      keySource: integrationSettings?.openaiApiKey ? 'Integration Settings' : 'env vars',
      needsFunctionCalling,
    })
    
    const primaryProvider = (needsFunctionCalling && hasValidOpenAIKey)
      ? 'openai' // Force OpenAI for function calling if key is valid
      : (requestedProvider || settings.primaryProvider || (hasValidOpenAIKey ? 'openai' : 'gemini'))
    const fallbackProvider = settings.fallbackProvider || (hasValidOpenAIKey ? 'gemini' : 'openai')
    const enableFallback = (needsFunctionCalling && !hasValidOpenAIKey) ? true : (settings.enableFallback !== false) // Try fallback if OpenAI key missing
    
    // Use settings from database, with safe fallbacks to latest stable models
    const openaiModel = settings.openaiModel && !settings.openaiModel.includes('your-api') 
      ? settings.openaiModel 
      : 'gpt-4o' // Fallback to GPT-4 Omni if not configured
    
    const geminiModel = settings.geminiModel && !settings.geminiModel.includes('your-api')
      ? settings.geminiModel 
      : 'gemini-2.5-flash' // Fallback to Gemini 2.5 Flash if not configured

    // Prepare custom API settings
    const customSettings = settings.customApiEnabled ? {
      customApiEnabled: settings.customApiEnabled,
      customApiName: settings.customApiName,
      customBaseURL: settings.customBaseURL,
      customApiKey: settings.customApiKey,
      customModel: settings.customModel,
      customTemperature: settings.customTemperature,
      customMaxTokens: settings.customMaxTokens,
    } : null

    // Try primary provider first
    let response: ChatResponse
    try {
      const model = primaryProvider === 'openai' ? openaiModel : 
                    primaryProvider === 'gemini' ? geminiModel : 
                    settings.customModel || 'deepseek-chat'
      
      response = await callAIProvider(
        primaryProvider,
        message,
        model,
        useRAG,
        shouldEnableThinking, // Use computed value (auto-detect or explicit)
        userContext,
        customSettings,
        integrationSettings // Pass integration settings for API keys
      )
      response.responseTime = Date.now() - startTime

      // Record cost metrics (Phase 6 - Cost Tracking)
      try {
        await recordAIQueryCost({
          provider: response.provider || primaryProvider,
          model: model,
          thinkingMode: shouldEnableThinking,
          tokensTotal: response.tokensUsed || 500, // Estimate if not provided
          responseTime: response.responseTime,
          success: true,
          userId: userId,
          userRole: userRole,
          userLocation: userLocation,
          message: message,
          wasFailover: false,
        })
      } catch (costError) {
        console.error('Failed to record cost (non-blocking):', costError)
      }

      // Record audit log (Phase 6 - Audit Logging)
      try {
        await AuditLogService.logAIQuery({
          user: userId,
          query: message,
          response: response.response || '',
          provider: (response.provider === 'openai' ? 'openai_gpt4' : 
                    response.provider === 'gemini' ? 'qwen' : 
                    'openai_gpt4') as any,
          tokensUsed: response.tokensUsed || 500,
          cost: ((response.tokensUsed || 500) / 1000) * 0.002, // Estimated cost
          responseTime: response.responseTime,
          status: 'success',
          ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
          userAgent: request.headers.get('user-agent') || undefined,
          location: userLocation,
          metadata: {
            useRAG,
            enableThinking: shouldEnableThinking,
            language,
            conversationId, // Add session ID for debugging
          },
        })
      } catch (auditError) {
        console.error('Failed to record audit log (non-blocking):', auditError)
      }

      // Add conversationId to response for client to persist
      response.conversationId = conversationId
      
      // Add convenience fields for frontend
      // @ts-ignore
      response.isThinking = shouldEnableThinking
      // @ts-ignore
      response.steps = response.conversationSteps

      return NextResponse.json(response)
    } catch (primaryError) {
      console.error(`Primary provider (${primaryProvider}) failed:`, primaryError)

      // Try fallback if enabled
      if (enableFallback && fallbackProvider !== primaryProvider) {
        try {
          console.log(`Failing over to ${fallbackProvider}...`)
          const fallbackModel = fallbackProvider === 'openai' ? openaiModel : 
                               fallbackProvider === 'gemini' ? geminiModel :
                               settings.customModel || 'deepseek-chat'
          
          response = await callAIProvider(
            fallbackProvider,
            message,
            fallbackModel,
            useRAG,
            shouldEnableThinking, // Use computed value
            userContext,
            customSettings,
            integrationSettings // Pass integration settings for API keys
          )
          response.failedOver = true
          response.responseTime = Date.now() - startTime

          // Record cost metrics for failover (Phase 6 - Cost Tracking)
          try {
            await recordAIQueryCost({
              provider: response.provider || fallbackProvider,
              model: fallbackModel,
              thinkingMode: shouldEnableThinking,
              tokensTotal: response.tokensUsed || 500, // Estimate if not provided
              responseTime: response.responseTime,
              success: true,
              userId: userId,
              userRole: userRole,
              userLocation: userLocation,
              message: message,
              wasFailover: true,
              primaryProviderFailed: primaryProvider,
            })
          } catch (costError) {
            console.error('Failed to record cost (non-blocking):', costError)
          }

          // Record audit log for failover (Phase 6 - Audit Logging)
          try {
            await AuditLogService.logAIQuery({
              user: userId,
              query: message,
              response: response.response || '',
              provider: (response.provider === 'openai' ? 'openai_gpt4' : 
                        response.provider === 'gemini' ? 'qwen' : 
                        'openai_gpt4') as any,
              tokensUsed: response.tokensUsed || 500,
              cost: ((response.tokensUsed || 500) / 1000) * 0.002,
              responseTime: response.responseTime,
              status: 'warning', // Warning because primary failed
              ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
              userAgent: request.headers.get('user-agent') || undefined,
              location: userLocation,
              metadata: {
                useRAG,
                enableThinking: shouldEnableThinking,
                language,
                wasFailover: true,
                primaryProviderFailed: primaryProvider,
              },
              tags: ['failover', 'provider-switch'],
            })
          } catch (auditError) {
            console.error('Failed to record audit log (non-blocking):', auditError)
          }

          return NextResponse.json(response)
        } catch (fallbackError) {
          console.error(`Fallback provider (${fallbackProvider}) also failed:`, fallbackError)

          // Record audit log for complete failure (Phase 6 - Audit Logging)
          const errorMessage = `Both providers failed. Primary: ${primaryError instanceof Error ? primaryError.message : 'Unknown error'}, Fallback: ${fallbackError instanceof Error ? fallbackError.message : 'Unknown error'}`
          try {
            await AuditLogService.logAIQuery({
              user: userId,
              query: message,
              response: '',
              provider: 'openai_gpt4',
              tokensUsed: 0,
              cost: 0,
              responseTime: Date.now() - startTime,
              status: 'error',
              errorMessage,
              ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined,
              userAgent: request.headers.get('user-agent') || undefined,
              location: userLocation,
              metadata: {
                useRAG,
                enableThinking: shouldEnableThinking,
                language,
                primaryProvider,
                fallbackProvider,
              },
              tags: ['error', 'both-providers-failed'],
            })
          } catch (auditError) {
            console.error('Failed to record audit log (non-blocking):', auditError)
          }

          return NextResponse.json(
            {
              success: false,
              error: errorMessage,
              provider: primaryProvider,
              responseTime: Date.now() - startTime,
            },
            { status: 500 }
          )
        }
      }

      // No fallback available
      return NextResponse.json(
        {
          success: false,
          error: primaryError instanceof Error ? primaryError.message : 'Unknown error',
          provider: primaryProvider,
          responseTime: Date.now() - startTime,
        },
        { status: 500 }
      )
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        responseTime: Date.now() - startTime,
      },
      { status: 500 }
    )
  }
}

/**
 * OpenAI Function Definitions - Allow AI to call real APIs
 * 
 * IMPORTANT: Descriptions must contain trigger keywords that AI will recognize
 */
const OPENAI_FUNCTIONS = [
  {
    name: 'getTodayBookings',
    description: `Call this function when user asks about: today's schedule, today's bookings, today's appointments, show schedule, list bookings, who's coming today, how many appointments. 
    
    Returns actual booking data from database with:
    - Customer names (e.g., "Sarah Johnson", "Mike Chen")
    - Appointment times (e.g., "9:00 AM", "2:30 PM")
    - Services booked (e.g., "Hydrating Facial", "Acne Treatment")
    - Assigned staff members
    - Location information
    
    Use this for queries like:
    - "show me today's schedule"
    - "what appointments do we have today?"
    - "today's bookings for downtown spa"
    - "show all bookings"`,
    parameters: {
      type: 'object',
      properties: {
        location: {
          type: 'string',
          description: 'Location filter. Use "all" for all spas, or specific location name like "Downtown Toronto", "Vancouver", etc. Extract from user query if mentioned.',
        },
      },
    },
  },
  {
    name: 'getBookingsByDateRange',
    description: `Call this function when user asks about: bookings for specific period, last week's appointments, this week's schedule, monthly bookings, bookings between dates.
    
    Returns booking data for specified date range with:
    - Customer names
    - Appointment dates and times
    - Services booked
    - Assigned staff members
    - Location information
    - Booking status (confirmed, completed, cancelled)
    
    Use this for queries like:
    - "show me bookings for last week"
    - "appointments from Dec 1 to Dec 7"
    - "this month's schedule"
    - "danh sách booking của toàn hệ thống ivy spa trong tuần vừa rồi"`,
    parameters: {
      type: 'object',
      properties: {
        startDate: {
          type: 'string',
          description: 'Start date in YYYY-MM-DD format. Required.',
        },
        endDate: {
          type: 'string',
          description: 'End date in YYYY-MM-DD format. Required.',
        },
        location: {
          type: 'string',
          description: 'Location filter. Use "all" for all spas, or specific location name. Optional.',
        },
      },
      required: ['startDate', 'endDate'],
    },
  },
  {
    name: 'getTodayOrders',
    description: `Call this function when user asks about: today's revenue, today's sales, total orders today, how much money, daily revenue, sales figures.
    
    Returns actual sales data from database with:
    - Total number of orders
    - Total revenue amount in CAD
    - Order details (customer, items, totals)
    - Payment status
    
    Use this for queries like:
    - "what's today's revenue?"
    - "how much did we make today?"
    - "show me today's orders"
    - "daily sales report"`,
    parameters: {
      type: 'object',
      properties: {
        location: {
          type: 'string',
          description: 'Location filter. Use "all" for all spas, or specific location name. Extract from user query if mentioned.',
        },
      },
    },
  },
  {
    name: 'getDailyRevenue',
    description: `Call this function when user asks about: daily revenue report, sales breakdown, revenue by payment method, how much cash vs card today.
    
    Returns detailed revenue analysis for a specific date (defaults to today):
    - Total revenue
    - Breakdown by payment method (Cash, Card, Transfer)
    - Breakdown by source (Service vs Product)
    - Average order value
    
    Use this for queries like:
    - "daily revenue report for today"
    - "how much cash did we take yesterday?"
    - "sales breakdown by payment method"`,
    parameters: {
      type: 'object',
      properties: {
        date: {
          type: 'string',
          description: 'Date in YYYY-MM-DD format. Defaults to today if not specified.',
        },
        location: {
          type: 'string',
          description: 'Location filter. Optional.',
        },
      },
    },
  },
  {
    name: 'getCustomerHistory',
    description: `Call this function when user asks about: customer history, full profile, what has [name] done, lifetime value, customer timeline.
    
    Returns a comprehensive timeline of customer interactions:
    - Past bookings (completed/cancelled)
    - Purchase history (orders)
    - Total spend (LTV)
    - Favorite services/products
    - Notes (if available)
    
    Use this for queries like:
    - "give me a history for Sarah Johnson"
    - "what is Mike's lifetime value?"
    - "customer timeline for [id]"`,
    parameters: {
      type: 'object',
      properties: {
        customerId: {
          type: 'string',
          description: 'Customer ID. Required.',
        },
      },
      required: ['customerId'],
    },
  },
  {
    name: 'getCustomerInfo',
    description: `Call this function when user asks about: find customer, search customer, customer profile, customer details, who is [name], customer info.
    
    Searches customers by:
    - Full name (partial match)
    - Phone number (exact or partial)
    - Email address (partial match)
    
    Returns customer data with:
    - Full name, phone, email
    - Membership tier/type
    - Loyalty points balance
    - Total number of visits (bookings)
    - Total amount spent (orders)
    - Date of birth, gender (if available)
    - Last visit date
    
    Use this for queries like:
    - "find customer Sarah"
    - "search for phone 555-1234"
    - "who is john@example.com"
    - "customer info for Mike Chen"`,
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query - can be customer name, phone number, or email. Extract from user query.',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'getCustomerAppointments',
    description: `Call this function when user asks about: customer's appointments, customer booking history, [customer name]'s schedule, appointment history for customer.
    
    Returns customer's appointment history with:
    - Upcoming appointments (future)
    - Past appointments (completed/cancelled)
    - Service names and details
    - Appointment dates and times
    - Status (pending, confirmed, completed, cancelled)
    - Assigned staff members
    
    Use this for queries like:
    - "show Sarah's appointments"
    - "what appointments does customer [id] have?"
    - "customer booking history"
    - "when is [name]'s next appointment?"`,
    parameters: {
      type: 'object',
      properties: {
        customerId: {
          type: 'string',
          description: 'Customer ID (obtained from getCustomerInfo first). Required.',
        },
      },
      required: ['customerId'],
    },
  },
  {
    name: 'getCustomerPurchases',
    description: `Call this function when user asks about: customer's purchases, purchase history, what did customer buy, order history for customer, spending history.
    
    Returns customer's purchase history with:
    - All orders (completed, pending, cancelled)
    - Products and services purchased
    - Order totals and payment status
    - Order dates
    - Loyalty points earned
    
    Use this for queries like:
    - "what did Sarah buy?"
    - "show customer purchase history"
    - "customer [id] orders"
    - "how much has [name] spent?"`,
    parameters: {
      type: 'object',
      properties: {
        customerId: {
          type: 'string',
          description: 'Customer ID (obtained from getCustomerInfo first). Required.',
        },
      },
      required: ['customerId'],
    },
  },
  {
    name: 'getProductInfo',
    description: `Call this function when user asks about: product details, product price, find product, search product, what products do we have, product stock.
    
    Searches products by:
    - Product name (partial match)
    - SKU/Barcode (exact or partial)
    - Category name
    - Brand name
    
    Returns product data with:
    - Name, SKU, barcode
    - Price, original price, currency
    - Stock status (in stock, low stock, out of stock)
    - Stock quantity (if managed)
    - Category, brand
    - Product description
    - Inventory link (if applicable)
    
    Use this for queries like:
    - "find product facial serum"
    - "search SKU ABC123"
    - "what skincare products do we have"
    - "product price for [name]"`,
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query - can be product name, SKU, barcode, category, or brand. Extract from user query.',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'getProductStock',
    description: `Call this function when user asks about: product stock level, how many in stock, stock status, inventory level, product availability.
    
    Returns real-time stock information for a product:
    - Current stock quantity across all locations
    - Stock status (available, low, out of stock)
    - Low stock threshold
    - Stock by location (if multi-branch)
    - Reserved quantity (if applicable)
    - Reorder recommendation
    
    Use this for queries like:
    - "how many [product] in stock?"
    - "stock level for SKU [code]"
    - "is [product] available?"
    - "check inventory for [product]"`,
    parameters: {
      type: 'object',
      properties: {
        productId: {
          type: 'string',
          description: 'Product ID (obtained from getProductInfo first). Required.',
        },
      },
      required: ['productId'],
    },
  },
  {
    name: 'getServiceInfo',
    description: `Call this function when user asks about: service details, service price, find service, what services available, service duration, treatment info.
    
    Searches services by:
    - Service name (partial match)
    - Category name
    - Price range
    
    Returns service data with:
    - Name, slug
    - Price, currency
    - Duration in minutes
    - Category information
    - Description and benefits
    - Staff requirements
    - Booking availability
    - Highlights and benefits
    - Free service indicator
    - First-time only indicator
    
    Use this for queries like:
    - "find service facial treatment"
    - "what massage services do we offer"
    - "service price for [name]"
    - "how long is [service]"`,
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query - can be service name or category. Extract from user query.',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'getAllStaff',
    description: `Call this function when user asks about: list all staff, show me staff, all employees, staff directory, team members, who works here, all therapists.
    
    Returns complete staff directory with:
    - Staff name, ID, role
    - Location/branch assignment
    - Skills/specialties (e.g., "Facial Expert", "Massage Therapist")
    - Contact information (phone, email)
    - Employment status (active, on leave, etc.)
    - Assigned services
    
    Use this for queries like:
    - "list all staff"
    - "show me all employees"
    - "staff directory for all locations"
    - "who are our therapists?"
    - "danh sách staff của all ivy spa location"`,
    parameters: {
      type: 'object',
      properties: {
        location: {
          type: 'string',
          description: 'Filter by location name. Use "all" for all locations. Optional.',
        },
        role: {
          type: 'string',
          description: 'Filter by role (e.g., "therapist", "receptionist", "manager"). Optional.',
        },
      },
    },
  },
  {
    name: 'getStaffSchedule',
    description: `Call this function when user asks about: staff schedule, who's working, therapist schedule, staff appointments, [name]'s schedule, who's available.
    
    Returns staff member's schedule and availability:
    - Today's or specified date appointments
    - Time slots with customer names
    - Services assigned
    - Total appointments count
    - Total working hours
    - Staff skills/specialties
    - Available time slots
    
    Use this for queries like:
    - "show Emma's schedule today"
    - "who's working tomorrow?"
    - "when is Dr. Lee available?"
    - "staff schedule for Friday"`,
    parameters: {
      type: 'object',
      properties: {
        staffId: {
          type: 'string',
          description: 'Staff ID if known. Optional if staffName provided.',
        },
        staffName: {
          type: 'string',
          description: 'Staff name to search for. System will find matching staff member.',
        },
        date: {
          type: 'string',
          description: 'Date in YYYY-MM-DD format. Defaults to today if not specified.',
        },
      },
    },
  },
  {
    name: 'getAvailableSlots',
    description: `Call this function when user asks about: available times, free slots, when can we book, booking availability, appointment times available.
    
    Returns available time slots for booking:
    - List of available time slots
    - Business hours
    - Booked vs available count
    - Service duration consideration
    - Staff availability (if applicable)
    - Room availability (if applicable)
    
    Use this for queries like:
    - "what times are available for facial today?"
    - "can we book acne treatment tomorrow at 2pm?"
    - "show me available slots for next week"
    - "when can I schedule [service]"`,
    parameters: {
      type: 'object',
      properties: {
        serviceId: {
          type: 'string',
          description: 'Service ID (obtained from getServiceInfo first). Required.',
        },
        date: {
          type: 'string',
          description: 'Date in YYYY-MM-DD format. Defaults to today if not specified.',
        },
        location: {
          type: 'string',
          description: 'Location name to check availability for. Defaults to user location.',
        },
      },
      required: ['serviceId'],
    },
  },
  {
    name: 'getLowStockProducts',
    description: `Call this function when user asks about: low stock products, what needs ordering, inventory alert, reorder list, stock warnings, products to reorder.
    
    Returns list of products below stock threshold:
    - Product name, SKU
    - Current stock quantity
    - Low stock threshold
    - Stock status (OUT_OF_STOCK, CRITICAL, LOW)
    - Priority level (URGENT, HIGH, MEDIUM)
    - Recommended reorder quantity
    - Stock breakdown by location
    - Supplier information (if available)
    
    Use this for queries like:
    - "what products are low on stock?"
    - "show me reorder list"
    - "any critical stock alerts?"
    - "what needs ordering?"`,
    parameters: {
      type: 'object',
      properties: {
        location: {
          type: 'string',
          description: 'Filter by location name. Optional.',
        },
        threshold: {
          type: 'number',
          description: 'Stock threshold (default: 10 units). Products with stock <= threshold will be returned.',
        },
      },
    },
  },
  {
    name: 'getNotifications',
    description: `Call this function when user asks about: notifications, alerts, messages, what's new, do I have any notifications, check alerts.
    
    Returns list of unread notifications for the user:
    - Notification title and message
    - Type (info, warning, error, success)
    - Created timestamp
    - Read status
    - Action link (if applicable)
    
    Use this for queries like:
    - "do I have any notifications?"
    - "check my alerts"
    - "what's new today?"
    - "show me notifications"`,
    parameters: {
      type: 'object',
      properties: {
        limit: {
          type: 'number',
          description: 'Number of notifications to return. Defaults to 10.',
        },
        unreadOnly: {
          type: 'boolean',
          description: 'Filter by unread status. Defaults to true.',
        },
      },
    },
  },
  {
    name: 'getSalesAnalytics',
    description: `Call this function when user asks about: sales report, revenue breakdown, top products, best sellers, sales analytics, revenue analytics, sales summary.
    
    Returns comprehensive sales analytics for specified period:
    - Total revenue (services + products)
    - Total orders count
    - Average order value
    - Service revenue breakdown
    - Product revenue breakdown
    - Top 5 best-selling services
    - Top 5 best-selling products
    - Payment method breakdown
    - Comparison vs previous period (if applicable)
    
    Use this for queries like:
    - "show me this week's sales report"
    - "what are our top services this month?"
    - "revenue breakdown for downtown spa"
    - "sales analytics for today"`,
    parameters: {
      type: 'object',
      properties: {
        period: {
          type: 'string',
          description: 'Time period: "today", "yesterday", "week", "month", "year". Defaults to "today".',
        },
        location: {
          type: 'string',
          description: 'Filter by location name. Use "all" for all locations.',
        },
      },
    },
  },
  {
    name: 'getStaffPerformance',
    description: `Call this function when user asks about: staff performance, commission report, how much did [name] make, top performer, staff earnings, staff metrics.
    
    Returns staff performance metrics for specified period:
    - Total services completed
    - Total revenue generated
    - Commission earned
    - Average service value
    - Customer satisfaction score (if available)
    - Performance ranking (if applicable)
    
    Use this for queries like:
    - "show Emma's performance this week"
    - "who's the top performer this month?"
    - "how much commission did Sarah earn?"
    - "staff performance report"`,
    parameters: {
      type: 'object',
      properties: {
        staffId: {
          type: 'string',
          description: 'Staff ID if known. Optional if staffName provided.',
        },
        staffName: {
          type: 'string',
          description: 'Staff name to search for. System will find matching staff member.',
        },
        period: {
          type: 'string',
          description: 'Time period: "today", "week", "month", "year". Defaults to "today".',
        },
      },
    },
  },
  {
    name: 'getCustomerRetention',
    description: `Call this function when user asks about: customer retention, repeat rate, new vs returning, loyalty metrics, retention rate, customer churn.
    
    Returns customer retention metrics for specified period:
    - Total unique customers
    - New customers count
    - Returning customers count
    - Retention rate percentage
    - New customer percentage
    - Average visits per customer
    - Churn rate (if applicable)
    
    Use this for queries like:
    - "what's our retention rate this month?"
    - "how many new customers this week?"
    - "show me loyalty metrics"
    - "customer retention analytics"`,
    parameters: {
      type: 'object',
      properties: {
        period: {
          type: 'string',
          description: 'Time period: "week", "month", "year". Defaults to "month".',
        },
        location: {
          type: 'string',
          description: 'Filter by location name. Use "all" for all locations.',
        },
      },
    },
  },
  {
    name: 'getStaffProfile',
    description: `Call this function when user asks about: my profile, my info, my skills, who am I, my certifications, my details, show me my profile.
    
    Returns staff member's full profile:
    - Full name, email, phone
    - Role/position (therapist, receptionist, manager)
    - Skills and certifications
    - Service specialties (e.g., "Facial Expert", "Massage Therapist")
    - Training completion status
    - Performance badges/achievements
    - Preferred working hours
    - Languages spoken
    - Commission tier
    - Employment status (active, on leave)
    - Assigned locations
    
    Use this for queries like:
    - "show me my profile"
    - "what are my skills?"
    - "what certifications do I have?"
    - "what services am I trained for?"
    - "my info"
    
    SPECIAL: If staffId is 'me' or not provided, auto-detect from userContext.userId`,
    parameters: {
      type: 'object',
      properties: {
        staffId: {
          type: 'string',
          description: 'Staff ID. Use "me" for current logged-in user, or omit to auto-detect.',
        },
      },
    },
  },
  {
    name: 'getStaffPreferences',
    description: `Call this function when user asks about: my preferences, my favorites, what do I usually recommend, my go-to products, my preferred services, what I like.
    
    Returns staff member's work preferences and patterns:
    - Top 5 products recommended (by recommendation count)
    - Top 5 services performed (by booking count)
    - Preferred customer types (VIP, first-time, returning)
    - Preferred time slots (morning/afternoon/evening)
    - Preferred room/equipment
    - Average service rating
    - Total recommendations made
    - Total services performed
    
    Use this for queries like:
    - "what products do I usually recommend?"
    - "what are my top 5 services?"
    - "show me my favorite time slots"
    - "what do I prefer to work with?"
    - "my recommendations history"
    
    SPECIAL: If staffId is 'me' or not provided, auto-detect from userContext.userId`,
    parameters: {
      type: 'object',
      properties: {
        staffId: {
          type: 'string',
          description: 'Staff ID. Use "me" for current logged-in user, or omit to auto-detect.',
        },
      },
    },
  },
  {
    name: 'createCustomer',
    description: `Call this function when user asks to: add new customer, create customer profile, register new client, new customer.
    
    Creates a new customer record with:
    - Full Name (Required)
    - Phone Number (Required)
    - Email (Optional)
    - Notes (Optional)
    
    Use this for queries like:
    - "Add new customer Sarah Johnson, phone 555-0123"
    - "Register new client Mike Chen"
    - "Create profile for new customer"`,
    parameters: {
      type: 'object',
      properties: {
        fullName: {
          type: 'string',
          description: 'Customer full name. Required.',
        },
        phone: {
          type: 'string',
          description: 'Customer phone number. Required.',
        },
        email: {
          type: 'string',
          description: 'Customer email address. Optional.',
        },
        notes: {
          type: 'string',
          description: 'Initial notes or preferences. Optional.',
        },
      },
      required: ['fullName', 'phone'],
    },
  },
  {
    name: 'createBooking',
    description: `Call this function when user asks to: book appointment, schedule service, make a reservation, create booking.
    
    Creates a new booking with:
    - Customer details (Name, Phone)
    - Service ID
    - Location ID
    - Start Time
    - Staff ID (Optional)
    
    IMPORTANT: Always check availability with getAvailableSlots first!
    
    Use this for queries like:
    - "Book facial for Sarah tomorrow at 2pm"
    - "Schedule massage for Mike"
    - "Make appointment for [service]"`,
    parameters: {
      type: 'object',
      properties: {
        customerName: {
          type: 'string',
          description: 'Customer full name. Required.',
        },
        customerPhone: {
          type: 'string',
          description: 'Customer phone number. Required.',
        },
        serviceId: {
          type: 'string',
          description: 'Service ID. Required.',
        },
        locationId: {
          type: 'string',
          description: 'Location ID. Required.',
        },
        startTime: {
          type: 'string',
          description: 'Start time in ISO 8601 format (YYYY-MM-DDTHH:mm:ss). Required.',
        },
        staffId: {
          type: 'string',
          description: 'Staff ID. Optional.',
        },
        notes: {
          type: 'string',
          description: 'Booking notes. Optional.',
        },
      },
      required: ['customerName', 'customerPhone', 'serviceId', 'locationId', 'startTime'],
    },
  },
  {
    name: 'updateBookingStatus',
    description: `Call this function when user asks to: cancel booking, check in customer, complete appointment, mark as no-show, update booking status.
    
    Updates the status of an existing booking.
    Valid statuses: 'pending', 'confirmed', 'checked-in', 'in-service', 'completed', 'cancelled', 'no-show'.
    
    Use this for queries like:
    - "Cancel Sarah's appointment"
    - "Check in Mike for his 2pm facial"
    - "Mark the last booking as completed"
    
    IMPORTANT: If booking ID is not provided in context, ask user to clarify or use getTodayBookings to find it first.`,
    parameters: {
      type: 'object',
      properties: {
        bookingId: {
          type: 'string',
          description: 'Booking ID to update. Required.',
        },
        status: {
          type: 'string',
          enum: ['pending', 'confirmed', 'checked-in', 'in-service', 'completed', 'cancelled', 'no-show'],
          description: 'New status for the booking. Required.',
        },
        notes: {
          type: 'string',
          description: 'Reason for cancellation or additional notes. Optional.',
        },
      },
      required: ['bookingId', 'status'],
    },
  },
  {
    name: 'getStaffAlerts',
    description: `Call this function when user asks about: alerts, notifications, what's urgent, what should I do, my tasks, reminders.
    
    Returns a summary of urgent items for the staff member:
    - Upcoming appointments (next 4 hours)
    - Pending bookings requiring confirmation
    - Low stock alerts (if manager)
    - Unread messages or notifications
    
    Use this for queries like:
    - "Do I have any alerts?"
    - "What's urgent right now?"
    - "Show my notifications"
    
    SPECIAL: If staffId is 'me' or not provided, auto-detect from userContext.userId`,
    parameters: {
      type: 'object',
      properties: {
        staffId: {
          type: 'string',
          description: 'Staff ID. Use "me" for current logged-in user, or omit to auto-detect.',
        },
      },
    },
  },
]

/**
 * Execute function calls made by AI
 */
async function executeFunctionCall(
  functionName: string, 
  functionArgs: any, 
  userContext: any
): Promise<string> {
  const functionStartTime = Date.now()
  
  try {
    const { userRole, userLocation, userId, ipAddress, userAgent, currencySymbol = '$' } = userContext

    if (functionName === 'getTodayBookings') {
      const response = await fetch('http://localhost:3000/api/bookings?' + new URLSearchParams({
        date: new Date().toISOString().split('T')[0],
        location: functionArgs.location || userLocation || 'all',
      }))
      
      if (!response.ok) {
        // Record failed function call (Phase 6 - Audit Logging)
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: `API returned ${response.status}`,
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'api-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error: Could not fetch bookings (${response.status})`
      }

      const data = await response.json()
      const bookings = data.docs || data.bookings || []

      // Format bookings for AI
      const formatted = bookings.slice(0, 20).map((b: any) => ({
        time: b.startTime || b.time,
        customer: b.customerName || b.customer?.name || 'Walk-in',
        service: b.serviceName || b.service?.name || 'N/A',
        staff: b.staffName || b.staff?.name || 'Unassigned',
        location: b.locationName || b.location?.name || userLocation,
        status: b.status || 'pending',
      }))

      const result = JSON.stringify({
        totalBookings: bookings.length,
        bookings: formatted,
        message: `Found ${bookings.length} bookings for today.`
      }, null, 2)

      // Record successful function call (Phase 6 - Audit Logging)
      try {
        await AuditLogService.logAIFunctionCall({
          user: userId,
          functionName,
          functionArgs,
          result: { totalBookings: bookings.length, showing: formatted.length },
          provider: 'openai_gpt4',
          responseTime: Date.now() - functionStartTime,
          status: 'success',
          ipAddress,
          userAgent,
          location: userLocation,
          tags: ['function-call', 'getTodayBookings'],
        })
      } catch (auditError) {
        console.error('Failed to record audit log (non-blocking):', auditError)
      }

      return result
    }

    if (functionName === 'getBookingsByDateRange') {
      const { startDate, endDate, location } = functionArgs

      if (!startDate || !endDate) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: 'Start date and end date are required',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'validation-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return 'Error: Start date and end date are required. Format: YYYY-MM-DD'
      }

      try {
        const { getPayloadClient } = await import('@/lib/payload')
        const payload = await getPayloadClient()

        // Build query (use startTime field, not startDate)
        const where: any = {
          startTime: {
            greater_than_or_equal: new Date(startDate).toISOString(),
            less_than_or_equal: new Date(endDate + 'T23:59:59.999Z').toISOString(),
          },
        }

        if (location && location !== 'all') {
          where['location.name'] = { contains: location }
        }

        const bookingsResult = await payload.find({
          collection: 'bookings' as any,
          where,
          limit: 200, // Reasonable limit for date range
          sort: 'startDate',
        })

        const bookings = bookingsResult.docs || []

        // Format bookings for AI
        const formatted = bookings.map((b: any) => ({
          date: b.startDate?.split('T')[0] || 'N/A',
          time: b.startTime || 'N/A',
          customer: b.customerName || b.customer?.name || 'Walk-in',
          service: b.serviceName || b.service?.name || 'N/A',
          staff: b.staffName || b.staff?.name || 'Unassigned',
          location: typeof b.location === 'string' ? b.location : b.location?.name || userLocation,
          status: b.status || 'pending',
        }))

        const result = JSON.stringify({
          totalBookings: bookings.length,
          period: {
            startDate,
            endDate,
            location: location || 'all',
          },
          bookings: formatted,
          message: `Found ${bookings.length} bookings from ${startDate} to ${endDate}${location && location !== 'all' ? ` at ${location}` : ' across all locations'}.`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { totalBookings: bookings.length, showing: formatted.length },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getBookingsByDateRange'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return result

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Booking search failed',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              errorStack: error instanceof Error ? error.stack : undefined,
            },
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error fetching bookings: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getTodayOrders') {
      const response = await fetch('http://localhost:3000/api/orders?' + new URLSearchParams({
        date: new Date().toISOString().split('T')[0],
        location: functionArgs.location || userLocation || 'all',
      }))
      
      if (!response.ok) {
        // Record failed function call (Phase 6 - Audit Logging)
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: `API returned ${response.status}`,
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'api-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error: Could not fetch orders (${response.status})`
      }

      const data = await response.json()
      const orders = data.docs || data.orders || []

      const totalRevenue = orders.reduce((sum: number, o: any) => sum + (o.total || 0), 0)

      // Format orders for AI
      const formatted = orders.slice(0, 10).map((o: any) => ({
        orderId: o.id || o.orderNumber,
        customer: o.customerName || o.customer?.name || 'Guest',
        total: o.total,
        status: o.status || 'pending',
        items: o.items?.length || 0,
      }))

      const result = JSON.stringify({
        totalOrders: orders.length,
        totalRevenue,
        orders: formatted,
        message: `Found ${orders.length} orders with total revenue: $${totalRevenue.toFixed(2)}`
      }, null, 2)

      // Record successful function call (Phase 6 - Audit Logging)
      try {
        await AuditLogService.logAIFunctionCall({
          user: userId,
          functionName,
          functionArgs,
          result: { totalOrders: orders.length, totalRevenue, showing: formatted.length },
          provider: 'openai_gpt4',
          responseTime: Date.now() - functionStartTime,
          status: 'success',
          ipAddress,
          userAgent,
          location: userLocation,
          tags: ['function-call', 'getTodayOrders'],
        })
      } catch (auditError) {
        console.error('Failed to record audit log (non-blocking):', auditError)
      }

      return result
    }

    if (functionName === 'getDailyRevenue') {
      const { date, location } = functionArgs
      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        const targetDate = date ? new Date(date) : new Date()
        const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate())
        const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000)

        const where: any = {
          createdAt: {
            greater_than_equal: startOfDay.toISOString(),
            less_than: endOfDay.toISOString(),
          },
          status: { equals: 'completed' }, // Only count completed orders for revenue
        }

        // Note: Location filtering would require looking up Location ID from name
        // For now, we proceed without location filter to ensure reliability

        const orders = await payload.find({
          collection: 'orders' as any,
          where,
          limit: 1000,
        })

        let totalRevenue = 0
        const byPaymentMethod: Record<string, number> = {}
        const bySource: Record<string, number> = { service: 0, product: 0 }

        orders.docs.forEach((order: any) => {
          const amount = order.total || 0
          totalRevenue += amount

          // Payment Method
          const method = order.paymentMethod || 'unknown'
          byPaymentMethod[method] = (byPaymentMethod[method] || 0) + amount

          // Source (Service vs Product)
          if (order.items && Array.isArray(order.items)) {
             order.items.forEach((item: any) => {
                const itemTotal = (item.price || 0) * (item.quantity || 1)
                if (item.type === 'service') bySource.service += itemTotal
                else if (item.type === 'product') bySource.product += itemTotal
             })
          }
        })

        const resultData = JSON.stringify({
          date: startOfDay.toLocaleDateString(),
          totalOrders: orders.docs.length,
          totalRevenue,
          breakdown: {
            byPaymentMethod,
            bySource
          },
          averageOrderValue: orders.docs.length > 0 ? totalRevenue / orders.docs.length : 0,
          currency: currencySymbol
        }, null, 2)

        // Audit log
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            metadata: { revenue: totalRevenue },
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getDailyRevenue', 'analytics'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Revenue calc failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error calculating revenue: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getCustomerHistory') {
      const { customerId } = functionArgs
      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Parallel fetch of data
        const [customer, bookings, orders] = await Promise.all([
          payload.findByID({
            collection: 'customers' as any,
            id: customerId,
          }),
          payload.find({
            collection: 'bookings' as any,
            where: {
              customer: { equals: customerId },
            },
            sort: '-startTime',
            limit: 50,
          }),
          payload.find({
            collection: 'orders' as any,
            where: {
              customer: { equals: customerId },
            },
            sort: '-createdAt',
            limit: 50,
          }),
        ])

        if (!customer) return JSON.stringify({ error: 'Customer not found' })

        // Calculate LTV
        const totalSpend = orders.docs.reduce((sum: number, o: any) => sum + (o.total || 0), 0)
        
        // Combine into timeline
        const timeline = [
          ...bookings.docs.map((b: any) => ({
            type: 'booking',
            date: b.startTime,
            summary: b.service?.[0]?.name || 'Service',
            status: b.status,
            amount: b.price || 0,
          })),
          ...orders.docs.map((o: any) => ({
            type: 'order',
            date: o.createdAt,
            summary: `Order #${o.id.substring(0, 8)}`,
            status: o.status,
            amount: o.total,
            items: o.items?.length || 0,
          }))
        ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

        const resultData = JSON.stringify({
          customer: {
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
            ltv: totalSpend,
            currency: currencySymbol,
            memberSince: customer.createdAt,
          },
          stats: {
            totalBookings: bookings.docs.length,
            totalOrders: orders.docs.length,
          },
          timeline: timeline.slice(0, 20), // Return top 20 recent events
        }, null, 2)

        // Audit log
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            metadata: { ltv: totalSpend },
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getCustomerHistory', 'crm'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'History fetch failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error fetching history: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    // ===============================
    // PHASE 2: CUSTOMER QUERIES
    // ===============================

    if (functionName === 'getCustomerInfo') {
      const { query } = functionArgs

      if (!query || query.trim() === '') {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: 'Search query is required',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'validation-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return 'Error: Search query is required. Please provide customer name, phone, or email.'
      }

      // Search customers via Payload's local API (faster than HTTP)
      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Build search query with OR conditions (name OR phone OR email)
        const searchQuery = query.trim()
        const result = await payload.find({
          collection: 'customers',
          where: {
            or: [
              { fullName: { contains: searchQuery } },
              { phone: { contains: searchQuery } },
              { email: { contains: searchQuery } },
            ],
          },
          limit: 10,
          sort: '-createdAt',
        })

        const customers = result.docs || []

        if (customers.length === 0) {
          try {
            await AuditLogService.logAIFunctionCall({
              user: userId,
              functionName,
              functionArgs,
              result: { totalFound: 0 },
              provider: 'openai_gpt4',
              responseTime: Date.now() - functionStartTime,
              status: 'success',
              ipAddress,
              userAgent,
              location: userLocation,
              tags: ['function-call', 'getCustomerInfo', 'no-results'],
            })
          } catch (auditError) {
            console.error('Failed to record audit log (non-blocking):', auditError)
          }
          return JSON.stringify({
            totalFound: 0,
            customers: [],
            message: `No customers found matching "${searchQuery}"`
          }, null, 2)
        }

        // Format customer data for AI
        const formatted = customers.map((c: any) => ({
          id: c.id,
          fullName: c.fullName,
          phone: c.phone,
          email: c.email || 'N/A',
          loyaltyPoints: c.loyaltyPoints || 0,
          gender: c.gender || 'N/A',
          dob: c.dob || 'N/A',
          memberSince: c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-CA') : 'N/A',
          notes: c.notes ? c.notes.substring(0, 100) : 'None',
        }))

        const resultData = JSON.stringify({
          totalFound: customers.length,
          customers: formatted,
          message: `Found ${customers.length} customer(s) matching "${searchQuery}"`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { totalFound: customers.length, customersReturned: formatted.length },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getCustomerInfo', 'search-success'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Customer search failed',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              errorStack: error instanceof Error ? error.stack : undefined,
            },
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error searching customers: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getCustomerAppointments') {
      const { customerId } = functionArgs

      if (!customerId || customerId.trim() === '') {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: 'Customer ID is required',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'validation-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return 'Error: Customer ID is required. Use getCustomerInfo first to find customer ID.'
      }

      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Fetch customer to verify existence
        const customer = await payload.findByID({
          collection: 'customers',
          id: customerId,
        })

        if (!customer) {
          try {
            await AuditLogService.logAIFunctionCall({
              user: userId,
              functionName,
              functionArgs,
              provider: 'openai_gpt4',
              responseTime: Date.now() - functionStartTime,
              status: 'error',
              errorMessage: 'Customer not found',
              ipAddress,
              userAgent,
              location: userLocation,
              tags: ['function-call-error', 'not-found'],
            })
          } catch (auditError) {
            console.error('Failed to record audit log (non-blocking):', auditError)
          }
          return `Error: Customer with ID "${customerId}" not found.`
        }

        // Fetch all bookings for this customer
        // Bookings have customer.phone field we can match against
        const result = await payload.find({
          collection: 'bookings',
          where: {
            or: [
              { 'customer.phone': { equals: customer.phone } },
              { 'customer.email': { equals: customer.email } },
            ],
          },
          limit: 50,
          sort: '-startTime',
        })

        const bookings = result.docs || []

        // Split into upcoming and past
        const now = new Date()
        const upcoming = bookings.filter((b: any) => new Date(b.startTime) > now)
        const past = bookings.filter((b: any) => new Date(b.startTime) <= now)

        // Format bookings for AI
        const formatBooking = (b: any) => ({
          id: b.id,
          startTime: new Date(b.startTime).toLocaleString('en-CA'),
          endTime: new Date(b.endTime).toLocaleString('en-CA'),
          service: typeof b.service === 'object' ? b.service?.name : 'N/A',
          staff: typeof b.staff === 'object' ? b.staff?.name : 'Unassigned',
          location: typeof b.location === 'object' ? b.location?.name : 'N/A',
          status: b.status || 'pending',
          notes: b.notes || 'None',
        })

        const resultData = JSON.stringify({
          customerName: customer.fullName,
          customerId: customer.id,
          totalBookings: bookings.length,
          upcoming: {
            count: upcoming.length,
            appointments: upcoming.slice(0, 10).map(formatBooking),
          },
          past: {
            count: past.length,
            appointments: past.slice(0, 10).map(formatBooking),
          },
          message: `${customer.fullName} has ${upcoming.length} upcoming and ${past.length} past appointments.`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { 
              customerId,
              totalBookings: bookings.length, 
              upcoming: upcoming.length, 
              past: past.length 
            },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              resourceType: 'customer',
              resourceId: customerId,
            },
            tags: ['function-call', 'getCustomerAppointments'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Appointment fetch failed',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              resourceType: 'customer',
              resourceId: customerId,
              errorStack: error instanceof Error ? error.stack : undefined,
            },
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error fetching customer appointments: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getCustomerPurchases') {
      const { customerId } = functionArgs

      if (!customerId || customerId.trim() === '') {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: 'Customer ID is required',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'validation-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return 'Error: Customer ID is required. Use getCustomerInfo first to find customer ID.'
      }

      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Fetch customer to verify existence
        const customer = await payload.findByID({
          collection: 'customers',
          id: customerId,
        })

        if (!customer) {
          try {
            await AuditLogService.logAIFunctionCall({
              user: userId,
              functionName,
              functionArgs,
              provider: 'openai_gpt4',
              responseTime: Date.now() - functionStartTime,
              status: 'error',
              errorMessage: 'Customer not found',
              ipAddress,
              userAgent,
              location: userLocation,
              tags: ['function-call-error', 'not-found'],
            })
          } catch (auditError) {
            console.error('Failed to record audit log (non-blocking):', auditError)
          }
          return `Error: Customer with ID "${customerId}" not found.`
        }

        // Fetch all orders for this customer
        // Orders have customerInfo.phone field we can match against
        const result = await payload.find({
          collection: 'orders',
          where: {
            'customerInfo.phone': { equals: customer.phone },
          },
          limit: 50,
          sort: '-createdAt',
        })

        const orders = result.docs || []

        // Calculate total spent
        const totalSpent = orders
          .filter((o: any) => o.status !== 'cancelled')
          .reduce((sum: number, o: any) => sum + (o.totalAmount || 0), 0)

        // Format orders for AI
        const formatted = orders.slice(0, 20).map((o: any) => ({
          id: o.id,
          orderNumber: o.orderNumber || 'N/A',
          date: o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-CA') : 'N/A',
          total: o.totalAmount || 0,
          status: o.status || 'pending',
          paymentMethod: o.paymentMethod || 'N/A',
          itemsCount: Array.isArray(o.items) ? o.items.length : 0,
          items: Array.isArray(o.items) 
            ? o.items.slice(0, 5).map((item: any) => ({
                name: item.name || 'N/A',
                quantity: item.quantity || 1,
                price: item.price || 0,
              }))
            : [],
        }))

        const resultData = JSON.stringify({
          customerName: customer.fullName,
          customerId: customer.id,
          totalOrders: orders.length,
          totalSpent: totalSpent,
          loyaltyPoints: customer.loyaltyPoints || 0,
          orders: formatted,
          message: `${customer.fullName} has ${orders.length} orders with total spending: $${totalSpent.toFixed(2)}`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { 
              customerId,
              totalOrders: orders.length, 
              totalSpent,
              ordersReturned: formatted.length 
            },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              resourceType: 'customer',
              resourceId: customerId,
            },
            tags: ['function-call', 'getCustomerPurchases'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Purchase history fetch failed',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              resourceType: 'customer',
              resourceId: customerId,
              errorStack: error instanceof Error ? error.stack : undefined,
            },
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error fetching customer purchases: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    // ===============================
    // PHASE 3: INVENTORY QUERIES
    // ===============================

    if (functionName === 'getProductInfo') {
      const { query } = functionArgs

      if (!query || query.trim() === '') {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: 'Search query is required',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'validation-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return 'Error: Search query is required. Please provide product name, SKU, category, or brand.'
      }

      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Search products with OR conditions (fuzzy matching with case-insensitive contains)
        const searchQuery = query.trim().toLowerCase()
        
        // First try exact match
        let result = await payload.find({
          collection: 'products',
          where: {
            or: [
              { name: { equals: query.trim() } },
              { sku: { equals: query.trim() } },
            ],
          },
          limit: 20,
        })
        
        // If no results, try partial match (contains)
        if (!result.docs || result.docs.length === 0) {
          result = await payload.find({
            collection: 'products',
            where: {
              or: [
                { name: { contains: searchQuery } },
                { sku: { contains: searchQuery } },
                { barcode: { contains: searchQuery } },
                { brand: { contains: searchQuery } },
              ],
            },
            limit: 20,
            sort: '-createdAt',
          })
        }

        const products = result.docs || []

        if (products.length === 0) {
          try {
            await AuditLogService.logAIFunctionCall({
              user: userId,
              functionName,
              functionArgs,
              result: { totalFound: 0 },
              provider: 'openai_gpt4',
              responseTime: Date.now() - functionStartTime,
              status: 'success',
              ipAddress,
              userAgent,
              location: userLocation,
              tags: ['function-call', 'getProductInfo', 'no-results'],
            })
          } catch (auditError) {
            console.error('Failed to record audit log (non-blocking):', auditError)
          }
          return JSON.stringify({
            totalFound: 0,
            products: [],
            message: `No products found matching "${searchQuery}"`
          }, null, 2)
        }

        // Format product data
        const formatted = products.map((p: any) => ({
          id: p.id,
          name: typeof p.name === 'string' ? p.name : p.name?.vi || p.name?.en || 'N/A',
          slug: p.slug || 'N/A',
          sku: p.sku || 'N/A',
          barcode: p.barcode || 'N/A',
          category: typeof p.category === 'object' ? p.category?.name || 'N/A' : 'N/A',
          brand: p.brand || 'N/A',
          price: p.price || 0,
          originalPrice: p.originalPrice || null,
          currency: p.currency || 'CAD',
          inStock: p.inStock !== false,
          stockQuantity: p.stockQuantity || null,
          lowStockThreshold: p.lowStockThreshold || 5,
          manageStock: p.manageStock !== false,
          featured: p.featured || false,
          bestseller: p.bestseller || false,
        }))

        const resultData = JSON.stringify({
          totalFound: products.length,
          products: formatted,
          message: `Found ${products.length} product(s) matching "${searchQuery}"`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { totalFound: products.length, productsReturned: formatted.length },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getProductInfo', 'search-success'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Product search failed',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              errorStack: error instanceof Error ? error.stack : undefined,
            },
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error searching products: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getProductStock') {
      const { productId } = functionArgs

      if (!productId || productId.trim() === '') {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: 'Product ID is required',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'validation-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return 'Error: Product ID is required. Use getProductInfo first to find product ID.'
      }

      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Fetch product to get stock info
        const product = await payload.findByID({
          collection: 'products',
          id: productId,
        })

        if (!product) {
          try {
            await AuditLogService.logAIFunctionCall({
              user: userId,
              functionName,
              functionArgs,
              provider: 'openai_gpt4',
              responseTime: Date.now() - functionStartTime,
              status: 'error',
              errorMessage: 'Product not found',
              ipAddress,
              userAgent,
              location: userLocation,
              tags: ['function-call-error', 'not-found'],
            })
          } catch (auditError) {
            console.error('Failed to record audit log (non-blocking):', auditError)
          }
          return `Error: Product with ID "${productId}" not found.`
        }

        // Determine stock status
        const quantity = product.stockQuantity || 0
        const threshold = product.lowStockThreshold || 5
        let stockStatus = 'available'
        if (quantity === 0) {
          stockStatus = 'out_of_stock'
        } else if (quantity <= threshold) {
          stockStatus = 'low_stock'
        }

        // Check if linked to inventory item for multi-location stock
        let stockByLocation = null
        if (product.manageStock) {
          try {
            const stockLevels = await payload.find({
              collection: 'stock-levels',
              where: {
                item: { equals: product.id },
              },
              limit: 50,
            })

            if (stockLevels.docs && stockLevels.docs.length > 0) {
              stockByLocation = stockLevels.docs.map((sl: any) => ({
                location: typeof sl.location === 'object' ? sl.location?.name || 'Unknown' : 'Unknown',
                quantity: sl.quantity || 0,
                status: sl.status || 'available',
              }))
            }
          } catch (e) {
            console.warn('Could not fetch stock levels:', e)
          }
        }

        // Handle localized name field
        const productName = typeof product.name === 'string' 
          ? product.name 
          : (product.name as any)?.vi || (product.name as any)?.en || 'N/A'

        const resultData = JSON.stringify({
          productId: product.id,
          productName: productName,
          sku: product.sku || 'N/A',
          manageStock: product.manageStock !== false,
          stockQuantity: quantity,
          lowStockThreshold: threshold,
          stockStatus: stockStatus,
          inStock: product.inStock !== false,
          stockByLocation: stockByLocation,
          reorderRecommended: stockStatus === 'low_stock' || stockStatus === 'out_of_stock',
          message: stockStatus === 'out_of_stock' 
            ? `${product.name} is OUT OF STOCK (0 units)` 
            : stockStatus === 'low_stock'
            ? `${product.name} is LOW STOCK (${quantity} units, threshold: ${threshold})`
            : `${product.name} is IN STOCK (${quantity} units available)`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { 
              productId,
              stockQuantity: quantity, 
              stockStatus,
              locationsChecked: stockByLocation?.length || 0
            },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              resourceType: 'product',
              resourceId: productId,
            },
            tags: ['function-call', 'getProductStock'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Stock fetch failed',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              resourceType: 'product',
              resourceId: productId,
              errorStack: error instanceof Error ? error.stack : undefined,
            },
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error fetching product stock: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getServiceInfo') {
      const { query } = functionArgs

      if (!query || query.trim() === '') {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: 'Search query is required',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'validation-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return 'Error: Search query is required. Please provide service name or category.'
      }

      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Search services with OR conditions
        const searchQuery = query.trim()
        const result = await payload.find({
          collection: 'services',
          where: {
            or: [
              { name: { contains: searchQuery } },
            ],
          },
          limit: 20,
          sort: '-createdAt',
        })

        const services = result.docs || []

        if (services.length === 0) {
          try {
            await AuditLogService.logAIFunctionCall({
              user: userId,
              functionName,
              functionArgs,
              result: { totalFound: 0 },
              provider: 'openai_gpt4',
              responseTime: Date.now() - functionStartTime,
              status: 'success',
              ipAddress,
              userAgent,
              location: userLocation,
              tags: ['function-call', 'getServiceInfo', 'no-results'],
            })
          } catch (auditError) {
            console.error('Failed to record audit log (non-blocking):', auditError)
          }
          return JSON.stringify({
            totalFound: 0,
            services: [],
            message: `No services found matching "${searchQuery}"`
          }, null, 2)
        }

        // Format service data
        const formatted = services.map((s: any) => ({
          id: s.id,
          name: typeof s.name === 'string' ? s.name : s.name?.vi || s.name?.en || 'N/A',
          slug: s.slug || 'N/A',
          category: typeof s.category === 'object' ? s.category?.name || 'N/A' : 'N/A',
          price: s.price || 0,
          currency: 'CAD',
          duration: s.duration || 0,
          durationText: s.duration ? `${s.duration} minutes` : 'N/A',
          isFree: s.isFree || false,
          isFirstTimeOnly: s.isFirstTimeOnly || false,
          frequency: s.frequency || null,
          frequencyText: s.frequency ? `Recommended every ${s.frequency} weeks` : 'N/A',
          requiresConsent: Array.isArray(s.requiredConsents) && s.requiredConsents.length > 0,
          highlights: Array.isArray(s.highlights) ? s.highlights.length : 0,
          benefits: Array.isArray(s.benefits) ? s.benefits.length : 0,
        }))

        const resultData = JSON.stringify({
          totalFound: services.length,
          services: formatted,
          message: `Found ${services.length} service(s) matching "${searchQuery}"`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { totalFound: services.length, servicesReturned: formatted.length },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getServiceInfo', 'search-success'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Service search failed',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              errorStack: error instanceof Error ? error.stack : undefined,
            },
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error searching services: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    // Phase 4: Staff & Operations Functions

    if (functionName === 'getAllStaff') {
      const { location, role } = functionArgs

      try {
        const { getPayloadClient } = await import('@/lib/payload')
        const payload = await getPayloadClient()

        // Build query filters
        const where: any = {}
        
        if (location && location !== 'all') {
          where.assignedLocations = { contains: location }
        }

        if (role) {
          where.roles = { contains: role }
        }

        const staffResult = await payload.find({
          collection: 'staff' as any,
          where,
          limit: 100, // Reasonable limit for all staff
        })

        const staff = staffResult.docs || []

        // Format staff data
        const formatted = staff.map((s: any) => ({
          id: s.id,
          name: s.name || `${s.firstName} ${s.lastName}`.trim() || 'N/A',
          role: Array.isArray(s.roles) && s.roles.length > 0 ? s.roles.join(', ') : 'Staff',
          specialties: Array.isArray(s.specialties) ? s.specialties.join(', ') : 'N/A',
          locations: Array.isArray(s.assignedLocations)
            ? s.assignedLocations.map((loc: any) => typeof loc === 'string' ? loc : loc.name).join(', ')
            : userLocation || 'N/A',
          phone: s.phone || 'N/A',
          email: s.email || 'N/A',
          status: s.isActive !== false ? 'Active' : 'Inactive',
        }))

        const resultData = JSON.stringify({
          totalStaff: staff.length,
          staff: formatted,
          filters: {
            location: location || 'all',
            role: role || 'all',
          },
          message: `Found ${staff.length} staff member(s)${location && location !== 'all' ? ` in ${location}` : ''}${role ? ` with role: ${role}` : ''}.`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { totalStaff: staff.length, showing: formatted.length },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getAllStaff'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Staff search failed',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              errorStack: error instanceof Error ? error.stack : undefined,
            },
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error fetching staff list: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getStaffSchedule') {
      const { staffId, staffName, date } = functionArgs
      
      if (!staffId && !staffName) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: 'Staff ID or name is required',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'validation-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return 'Error: Please provide staff ID or staff name.'
      }

      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Find staff member first if name provided
        let targetStaffId = staffId
        if (!targetStaffId && staffName) {
          const staffResult = await payload.find({
            collection: 'staff',
            where: {
              name: { contains: staffName }
            },
            limit: 1,
          })

          if (staffResult.docs.length === 0) {
            return JSON.stringify({
              error: `No staff member found matching "${staffName}"`,
              suggestions: 'Try searching with full name or check spelling.'
            }, null, 2)
          }

          targetStaffId = staffResult.docs[0].id
        }

        // Get staff details
        const staff = await payload.findByID({
          collection: 'staff',
          id: targetStaffId,
        })

        // Get bookings for this staff member
        const targetDate = date || new Date().toISOString().split('T')[0]
        const startOfDay = new Date(targetDate + 'T00:00:00.000Z').toISOString()
        const endOfDay = new Date(targetDate + 'T23:59:59.999Z').toISOString()
        
        const bookings = await payload.find({
          collection: 'bookings',
          where: {
            and: [
              { staff: { equals: targetStaffId } },
              {
                startTime: {
                  gte: startOfDay,
                  lte: endOfDay,
                } as any,
              },
            ],
          } as any,
          limit: 50,
          sort: 'startTime',
        })

        // Format schedule
        const schedule = bookings.docs.map((b: any) => ({
          time: b.startTime || 'N/A',
          customer: b.customer?.name || 'Walk-in',
          service: typeof b.service === 'object' ? b.service?.name : 'N/A',
          duration: typeof b.service === 'object' ? b.service?.duration : 0,
          status: b.status || 'pending',
          location: typeof b.location === 'object' ? b.location?.name : userLocation,
        }))

        // Calculate workload stats
        const totalAppointments = schedule.length
        const totalMinutes = schedule.reduce((sum: number, s: any) => sum + (s.duration || 0), 0)
        const totalHours = (totalMinutes / 60).toFixed(1)

        const resultData = JSON.stringify({
          staff: {
            id: staff.id,
            name: staff.name || 'N/A',
            role: Array.isArray(staff.roles) && staff.roles.length > 0 ? staff.roles[0] : 'N/A',
            specialties: Array.isArray(staff.specialties) ? staff.specialties : [],
          },
          date: targetDate,
          totalAppointments,
          totalHours: `${totalHours} hours`,
          schedule,
          message: `${staff.name} has ${totalAppointments} appointment(s) on ${targetDate} (${totalHours} hours)`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { staffId: targetStaffId, totalAppointments },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              resourceType: 'staff',
              resourceId: targetStaffId,
            },
            tags: ['function-call', 'getStaffSchedule'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Staff schedule fetch failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error fetching staff schedule: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getAvailableSlots') {
      const { serviceId, date, location } = functionArgs

      if (!serviceId) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: 'Service ID is required',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'validation-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return 'Error: Service ID is required. Use getServiceInfo first to find service ID.'
      }

      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Get service details
        const service = await payload.findByID({
          collection: 'services',
          id: serviceId,
        })

        const serviceDuration = service.duration || 60
        const targetDate = date || new Date().toISOString().split('T')[0]
        const targetLocation = location || userLocation || 'all'

        // Get all bookings for target date and location
        const startOfDay = new Date(targetDate + 'T00:00:00.000Z').toISOString()
        const endOfDay = new Date(targetDate + 'T23:59:59.999Z').toISOString()
        
        const whereClause: any = {
          startTime: {
            gte: startOfDay,
            lte: endOfDay,
          },
        }
        if (targetLocation !== 'all') {
          whereClause['location.name'] = { contains: targetLocation }
        }

        const bookings = await payload.find({
          collection: 'bookings' as any,
          where: whereClause,
          limit: 100,
        })

        // Get operating hours (simplified - assuming 9 AM to 8 PM)
        const businessHours = {
          start: '09:00',
          end: '20:00',
        }

        // Generate all possible time slots (30-minute intervals)
        const allSlots: string[] = []
        let currentTime = businessHours.start
        while (currentTime < businessHours.end) {
          allSlots.push(currentTime)
          // Add 30 minutes
          const [hours, minutes] = currentTime.split(':').map(Number)
          const newMinutes = minutes + 30
          currentTime = `${String(hours + Math.floor(newMinutes / 60)).padStart(2, '0')}:${String(newMinutes % 60).padStart(2, '0')}`
        }

        // Find booked slots
        const bookedSlots = bookings.docs.map((b: any) => b.startTime)

        // Calculate available slots
        const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot))

        const resultData = JSON.stringify({
          service: {
            id: service.id,
            name: typeof service.name === 'string' ? service.name : (service.name as any)?.vi || (service.name as any)?.en || 'N/A',
            duration: serviceDuration,
            durationText: `${serviceDuration} minutes`,
          },
          date: targetDate,
          location: targetLocation,
          totalSlots: allSlots.length,
          bookedSlots: bookedSlots.length,
          availableSlots: availableSlots.length,
          slots: availableSlots.slice(0, 20), // Show first 20 available
          message: `Found ${availableSlots.length} available time slot(s) for ${targetDate} at ${targetLocation}`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { serviceId, totalAvailable: availableSlots.length },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              resourceType: 'service',
              resourceId: serviceId,
            },
            tags: ['function-call', 'getAvailableSlots'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Availability check failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error checking availability: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    // Phase 5: Enhanced Inventory Functions

    if (functionName === 'getLowStockProducts') {
      const { location, threshold } = functionArgs
      const stockThreshold = threshold || 10

      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Get all products with stock management enabled
        const products = await payload.find({
          collection: 'products',
          where: {
            manageStock: { equals: true },
          },
          limit: 500,
        })

        // Filter products with low stock using direct stockQuantity field
        const lowStockProducts: any[] = []

        for (const product of products.docs) {
          const currentStock = (product as any).stockQuantity || 0
          const productThreshold = (product as any).lowStockThreshold || stockThreshold

          if (currentStock <= productThreshold) {
            lowStockProducts.push({
              id: product.id,
              name: typeof product.name === 'string' ? product.name : (product.name as any)?.vi || (product.name as any)?.en || 'N/A',
              sku: product.sku || 'N/A',
              currentStock: currentStock,
              threshold: productThreshold,
              status: currentStock === 0 ? 'OUT_OF_STOCK' : currentStock <= 5 ? 'CRITICAL' : 'LOW',
              priority: currentStock === 0 ? 'URGENT' : currentStock <= 5 ? 'HIGH' : 'MEDIUM',
              reorderQuantity: (product as any).reorderQuantity || 20,
              price: (product as any).price || 0,
              category: typeof (product as any).category === 'object' ? (product as any).category?.name : 'N/A',
            })
          }
        }

        // Sort by priority (OUT_OF_STOCK first, then CRITICAL, then LOW)
        lowStockProducts.sort((a, b) => {
          const priorityOrder = { URGENT: 0, HIGH: 1, MEDIUM: 2 }
          return priorityOrder[a.priority as keyof typeof priorityOrder] - priorityOrder[b.priority as keyof typeof priorityOrder]
        })

        const resultData = JSON.stringify({
          threshold: stockThreshold,
          totalLowStock: lowStockProducts.length,
          products: lowStockProducts.slice(0, 30), // Show first 30
          summary: {
            outOfStock: lowStockProducts.filter(p => p.status === 'OUT_OF_STOCK').length,
            critical: lowStockProducts.filter(p => p.status === 'CRITICAL').length,
            low: lowStockProducts.filter(p => p.status === 'LOW').length,
          },
          message: `Found ${lowStockProducts.length} product(s) below threshold (${stockThreshold} units)`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { totalLowStock: lowStockProducts.length },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getLowStockProducts'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Low stock check failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error checking low stock products: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getNotifications') {
      const functionStartTime = Date.now()
      try {
        const { getPayloadClient } = await import('@/lib/payload')
        const payload = await getPayloadClient()
        const { limit = 5, unreadOnly = false } = functionArgs

        // Build query
        const query: any = {
          collection: 'notifications',
          where: {
            recipient: {
              equals: userId,
            },
          },
          sort: '-createdAt',
          limit,
          depth: 1,
        }

        if (unreadOnly) {
          query.where.read = {
            equals: false,
          }
        }

        const notifications = await payload.find(query)

        const resultData = {
          count: notifications.totalDocs,
          unreadOnly,
          notifications: notifications.docs.map((n: any) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            type: n.type,
            read: n.read,
            createdAt: n.createdAt,
            link: n.link,
          })),
        }

        // Log success
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            result: { summary: `Found ${notifications.totalDocs} notifications` },
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'notifications'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return JSON.stringify(resultData)
      } catch (error) {
        console.error('Error fetching notifications:', error)
        // Log error
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Notification fetch failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error fetching notifications: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    // Phase 6: Analytics & Insights Functions

    if (functionName === 'getSalesAnalytics') {
      const { period, location } = functionArgs
      const targetPeriod = period || 'today'
      const targetLocation = location || userLocation || 'all'

      try {
        // Calculate date range based on period
        const now = new Date()
        let startDate: string
        let endDate: string = now.toISOString().split('T')[0]

        switch (targetPeriod) {
          case 'today':
            startDate = endDate
            break
          case 'yesterday':
            const yesterday = new Date(now)
            yesterday.setDate(yesterday.getDate() - 1)
            startDate = yesterday.toISOString().split('T')[0]
            endDate = startDate
            break
          case 'week':
            const weekAgo = new Date(now)
            weekAgo.setDate(weekAgo.getDate() - 7)
            startDate = weekAgo.toISOString().split('T')[0]
            break
          case 'month':
            const monthAgo = new Date(now)
            monthAgo.setMonth(monthAgo.getMonth() - 1)
            startDate = monthAgo.toISOString().split('T')[0]
            break
          default:
            startDate = endDate
        }

        // Fetch orders for period
        const { getPayloadClient } = await import('@/lib/payload')
        const payload = await getPayloadClient()

        const whereClause: any = {
          and: [
            { createdAt: { greater_than_equal: startDate } },
            { createdAt: { less_than_equal: endDate } },
          ]
        }
        if (targetLocation !== 'all') {
          whereClause.and.push({ location: { equals: targetLocation } })
        }

        const orders = await payload.find({
          collection: 'orders',
          where: whereClause,
          limit: 1000,
        })

        // Calculate analytics
        let totalRevenue = 0
        let serviceRevenue = 0
        let productRevenue = 0
        const serviceCount: any = {}
        const productCount: any = {}
        const paymentMethods: any = {}

        for (const order of orders.docs) {
          const orderAny = order as any
          const orderTotal = orderAny.total || 0
          totalRevenue += orderTotal

          // Categorize by type
          if (orderAny.items) {
            for (const item of orderAny.items) {
              const itemTotal = (item.price || 0) * (item.quantity || 1)
              
              if (item.type === 'service') {
                serviceRevenue += itemTotal
                const serviceName = typeof item.service === 'object' ? item.service?.name?.en || item.service?.name : 'Unknown Service'
                serviceCount[serviceName] = (serviceCount[serviceName] || 0) + 1
              } else if (item.type === 'product') {
                productRevenue += itemTotal
                const productName = typeof item.product === 'object' ? item.product?.name?.en || item.product?.name : 'Unknown Product'
                productCount[productName] = (productCount[productName] || 0) + (item.quantity || 1)
              }
            }
          }

          // Track payment methods
          let paymentMethodName = 'Unknown'
          if (orderAny.paymentMethod) {
            if (typeof orderAny.paymentMethod === 'object') {
              paymentMethodName = orderAny.paymentMethod.name || 'Unknown'
            } else {
              paymentMethodName = String(orderAny.paymentMethod)
            }
          }
          paymentMethods[paymentMethodName] = (paymentMethods[paymentMethodName] || 0) + 1
        }

        // Get top 5 services and products
        const topServices = Object.entries(serviceCount)
          .sort(([, a]: any, [, b]: any) => b - a)
          .slice(0, 5)
          .map(([name, count]) => ({ name, count }))

        const topProducts = Object.entries(productCount)
          .sort(([, a]: any, [, b]: any) => b - a)
          .slice(0, 5)
          .map(([name, count]) => ({ name, quantity: count }))

        const resultData = JSON.stringify({
          period: targetPeriod,
          dateRange: { start: startDate, end: endDate },
          location: targetLocation,
          summary: {
            totalOrders: orders.docs.length,
            totalRevenue: `$${totalRevenue.toFixed(2)} CAD`,
            serviceRevenue: `$${serviceRevenue.toFixed(2)} CAD`,
            productRevenue: `$${productRevenue.toFixed(2)} CAD`,
            averageOrderValue: orders.docs.length > 0 ? `$${(totalRevenue / orders.docs.length).toFixed(2)} CAD` : '$0 CAD',
          },
          topServices,
          topProducts,
          paymentMethods,
          message: `Sales analytics for ${targetPeriod}: ${orders.docs.length} orders, $${totalRevenue.toFixed(2)} CAD total revenue`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { totalOrders: orders.docs.length, totalRevenue },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getSalesAnalytics'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Sales analytics failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error generating sales analytics: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getStaffPerformance') {
      const { staffId, staffName, period } = functionArgs
      const targetPeriod = period || 'today'

      if (!staffId && !staffName) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: 'Staff ID or name is required',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'validation-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return 'Error: Please provide staff ID or staff name.'
      }

      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Find staff member if name provided
        let targetStaffId = staffId
        if (!targetStaffId && staffName) {
          const staffResult = await payload.find({
            collection: 'staff',
            where: {
              name: { contains: staffName }
            },
            limit: 1,
          })

          if (staffResult.docs.length === 0) {
            return JSON.stringify({
              error: `No staff member found matching "${staffName}"`
            }, null, 2)
          }

          targetStaffId = staffResult.docs[0].id
        }

        // Get staff details
        const staff = await payload.findByID({
          collection: 'staff',
          id: targetStaffId,
        })

        // Calculate date range
        const now = new Date()
        let startDate: string
        let endDate: string = now.toISOString().split('T')[0]

        switch (targetPeriod) {
          case 'today':
            startDate = endDate
            break
          case 'week':
            const weekAgo = new Date(now)
            weekAgo.setDate(weekAgo.getDate() - 7)
            startDate = weekAgo.toISOString().split('T')[0]
            break
          case 'month':
            const monthAgo = new Date(now)
            monthAgo.setMonth(monthAgo.getMonth() - 1)
            startDate = monthAgo.toISOString().split('T')[0]
            break
          default:
            startDate = endDate
        }

        // Get completed bookings for this staff
        const bookings = await payload.find({
          collection: 'bookings',
          where: {
            and: [
              { staff: { equals: targetStaffId } },
              { date: { greater_than_equal: startDate } },
              { date: { less_than_equal: endDate } },
              { status: { equals: 'completed' } },
            ]
          },
          limit: 500,
        })

        // Calculate performance metrics
        const totalServices = bookings.docs.length
        let totalRevenue = 0
        let totalCommission = 0

        for (const booking of bookings.docs) {
          const bookingAny = booking as any
          const revenue = bookingAny.totalPrice || 0
          totalRevenue += revenue
          
          // Calculate commission (assume 20% if not specified)
          const commissionRate = bookingAny.commissionRate || 0.20
          totalCommission += revenue * commissionRate
        }

        const resultData = JSON.stringify({
          staff: {
            id: staff.id,
            name: staff.name || 'N/A',
            role: Array.isArray(staff.roles) && staff.roles.length > 0 ? staff.roles[0] : 'N/A',
          },
          period: targetPeriod,
          dateRange: { start: startDate, end: endDate },
          performance: {
            totalServices: totalServices,
            totalRevenue: `$${totalRevenue.toFixed(2)} CAD`,
            totalCommission: `$${totalCommission.toFixed(2)} CAD`,
            averageServiceValue: totalServices > 0 ? `$${(totalRevenue / totalServices).toFixed(2)} CAD` : '$0 CAD',
          },
          message: `${staff.name} completed ${totalServices} service(s) generating $${totalRevenue.toFixed(2)} CAD revenue ($${totalCommission.toFixed(2)} CAD commission)`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { staffId: targetStaffId, totalServices, totalRevenue },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            metadata: {
              resourceType: 'staff',
              resourceId: targetStaffId,
            },
            tags: ['function-call', 'getStaffPerformance'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Staff performance fetch failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error fetching staff performance: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getCustomerRetention') {
      const { period, location } = functionArgs
      const targetPeriod = period || 'month'
      const targetLocation = location || userLocation || 'all'

      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Calculate date range
        const now = new Date()
        let startDate: string
        let endDate: string = now.toISOString().split('T')[0]

        switch (targetPeriod) {
          case 'week':
            const weekAgo = new Date(now)
            weekAgo.setDate(weekAgo.getDate() - 7)
            startDate = weekAgo.toISOString().split('T')[0]
            break
          case 'month':
            const monthAgo = new Date(now)
            monthAgo.setMonth(monthAgo.getMonth() - 1)
            startDate = monthAgo.toISOString().split('T')[0]
            break
          case 'year':
            const yearAgo = new Date(now)
            yearAgo.setFullYear(yearAgo.getFullYear() - 1)
            startDate = yearAgo.toISOString().split('T')[0]
            break
          default:
            const defaultMonthAgo = new Date(now)
            defaultMonthAgo.setMonth(defaultMonthAgo.getMonth() - 1)
            startDate = defaultMonthAgo.toISOString().split('T')[0]
        }

        // Get all customers
        const allCustomers = await payload.find({
          collection: 'customers',
          limit: 10000,
        })

        // Get bookings in period
        const whereClause: any = {
          and: [
            { date: { greater_than_equal: startDate } },
            { date: { less_than_equal: endDate } },
          ]
        }
        if (targetLocation !== 'all') {
          whereClause.and.push({ location: { equals: targetLocation } })
        }

        const bookingsInPeriod = await payload.find({
          collection: 'bookings',
          where: whereClause,
          limit: 10000,
        })

        // Categorize customers
        const customerIds = new Set(bookingsInPeriod.docs.map((b: any) => 
          typeof b.customer === 'object' ? b.customer?.id : b.customer
        ).filter(Boolean))

        const newCustomers: Set<string> = new Set()
        const returningCustomers: Set<string> = new Set()

        for (const customerId of customerIds) {
          // Check if customer had bookings before this period
          const previousBookings = await payload.find({
            collection: 'bookings',
            where: {
              and: [
                { customer: { equals: customerId } },
                { date: { less_than: startDate } },
              ]
            },
            limit: 1,
          })

          if (previousBookings.docs.length === 0) {
            newCustomers.add(customerId as string)
          } else {
            returningCustomers.add(customerId as string)
          }
        }

        // Calculate retention metrics
        const totalCustomers = customerIds.size
        const newCount = newCustomers.size
        const returningCount = returningCustomers.size
        const retentionRate = totalCustomers > 0 ? ((returningCount / totalCustomers) * 100).toFixed(1) : '0.0'

        const resultData = JSON.stringify({
          period: targetPeriod,
          dateRange: { start: startDate, end: endDate },
          location: targetLocation,
          metrics: {
            totalCustomers: totalCustomers,
            newCustomers: newCount,
            returningCustomers: returningCount,
            retentionRate: `${retentionRate}%`,
            newCustomerPercentage: totalCustomers > 0 ? `${((newCount / totalCustomers) * 100).toFixed(1)}%` : '0%',
          },
          message: `Retention metrics for ${targetPeriod}: ${returningCount} returning customers (${retentionRate}% retention rate)`
        }, null, 2)

        // Record successful function call
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            result: { totalCustomers, retentionRate },
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getCustomerRetention'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Retention analytics failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error calculating customer retention: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    // Phase 7: Personalized Staff Support
    if (functionName === 'getStaffProfile') {
      const { staffId } = functionArgs
      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Auto-detect "me" or missing staffId
        const targetStaffId = staffId === 'me' || !staffId ? userId : staffId

        // Fetch staff profile
        const staff = await payload.findByID({
          collection: 'staff' as any,
          id: targetStaffId,
        })

        if (!staff) {
          return JSON.stringify({ error: 'Staff member not found' })
        }

        // Format profile
        const profile = {
          id: staff.id,
          name: staff.name || `${staff.firstName || ''} ${staff.lastName || ''}`.trim(),
          email: staff.email || 'N/A',
          phone: staff.phone || 'N/A',
          role: Array.isArray(staff.roles) ? staff.roles.join(', ') : staff.roles || 'N/A',
          skills: Array.isArray(staff.specialties) ? staff.specialties.join(', ') : 'N/A',
          certifications: Array.isArray(staff.certifications) 
            ? staff.certifications.map((c: any) => c.name || c).join(', ') 
            : 'N/A',
          serviceSpecialties: Array.isArray(staff.serviceSpecialties)
            ? staff.serviceSpecialties.map((s: any) => s.name || s).join(', ')
            : 'N/A',
          languages: Array.isArray(staff.languages) ? staff.languages.join(', ') : 'N/A',
          commissionTier: staff.commissionTier || 'N/A',
          status: staff.isActive !== false ? 'Active' : 'Inactive',
          assignedLocations: Array.isArray(staff.assignedLocations)
            ? staff.assignedLocations.map((loc: any) => loc.name || loc).join(', ')
            : 'N/A',
          hireDate: staff.hireDate || 'N/A',
        }

        const resultData = JSON.stringify({
          staffProfile: profile,
          message: staffId === 'me' || !staffId 
            ? 'Your profile information'
            : `Profile for ${profile.name}`,
        }, null, 2)

        // Audit log
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            metadata: { targetStaffId, selfQuery: staffId === 'me' || !staffId },
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getStaffProfile', 'staff-self-service'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Staff profile fetch failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error fetching staff profile: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getStaffPreferences') {
      const { staffId } = functionArgs
      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Auto-detect "me" or missing staffId
        const targetStaffId = staffId === 'me' || !staffId ? userId : staffId

        // Fetch staff member first
        const staff = await payload.findByID({
          collection: 'staff' as any,
          id: targetStaffId,
        })

        if (!staff) {
          return JSON.stringify({ error: 'Staff member not found' })
        }

        // Calculate top recommended products from orders
        const ordersResult = await payload.find({
          collection: 'orders' as any,
          where: {
            'staff': { equals: targetStaffId },
            status: { not_equals: 'cancelled' },
          },
          limit: 500,
        })

        const orders = ordersResult.docs || []
        const productCounts: Record<string, { name: string; count: number; totalRevenue: number }> = {}

        orders.forEach((order: any) => {
          const items = order.items || []
          items.forEach((item: any) => {
            if (item.type === 'product' && item.product) {
              const productId = typeof item.product === 'object' ? item.product.id : item.product
              const productName = typeof item.product === 'object' ? item.product.name : item.name || 'Unknown'
              
              if (!productCounts[productId]) {
                productCounts[productId] = { name: productName, count: 0, totalRevenue: 0 }
              }
              productCounts[productId].count += item.quantity || 1
              productCounts[productId].totalRevenue += item.total || 0
            }
          })
        })

        const topProducts = Object.entries(productCounts)
          .sort((a, b) => b[1].count - a[1].count)
          .slice(0, 5)
          .map(([id, data]) => ({
            productName: data.name,
            recommendationCount: data.count,
            totalRevenue: data.totalRevenue,
          }))

        // Calculate top performed services from bookings
        const bookingsResult = await payload.find({
          collection: 'bookings' as any,
          where: {
            'staff': { equals: targetStaffId },
            status: { in: ['completed', 'confirmed'] },
          },
          limit: 500,
        })

        const bookings = bookingsResult.docs || []
        const serviceCounts: Record<string, { name: string; count: number; totalRevenue: number }> = {}

        bookings.forEach((booking: any) => {
          if (booking.service) {
            const serviceId = typeof booking.service === 'object' ? booking.service.id : booking.service
            const serviceName = typeof booking.service === 'object' 
              ? booking.service.name 
              : booking.serviceName || 'Unknown'
            
            if (!serviceCounts[serviceId]) {
              serviceCounts[serviceId] = { name: serviceName, count: 0, totalRevenue: 0 }
            }
            serviceCounts[serviceId].count += 1
            serviceCounts[serviceId].totalRevenue += booking.totalPrice || 0
          }
        })

        const topServices = Object.entries(serviceCounts)
          .sort((a, b) => b[1].count - a[1].count)
          .slice(0, 5)
          .map(([id, data]) => ({
            serviceName: data.name,
            performanceCount: data.count,
            totalRevenue: data.totalRevenue,
          }))

        // Calculate preferred time slots
        const timeSlotCounts: Record<string, number> = {
          morning: 0, // 6am-12pm
          afternoon: 0, // 12pm-5pm
          evening: 0, // 5pm-10pm
        }

        bookings.forEach((booking: any) => {
          if (booking.startTime) {
            const hour = parseInt(booking.startTime.split(':')[0])
            if (hour >= 6 && hour < 12) timeSlotCounts.morning++
            else if (hour >= 12 && hour < 17) timeSlotCounts.afternoon++
            else if (hour >= 17 && hour < 22) timeSlotCounts.evening++
          }
        })

        const preferredTimeSlot = Object.entries(timeSlotCounts)
          .sort((a, b) => b[1] - a[1])[0]

        const preferences = {
          staffName: staff.name || `${staff.firstName || ''} ${staff.lastName || ''}`.trim(),
          topProducts: topProducts.length > 0 ? topProducts : [{ message: 'No product recommendations yet' }],
          topServices: topServices.length > 0 ? topServices : [{ message: 'No services performed yet' }],
          preferredTimeSlot: preferredTimeSlot ? {
            slot: preferredTimeSlot[0],
            count: preferredTimeSlot[1],
            percentage: bookings.length > 0 
              ? Math.round((preferredTimeSlot[1] / bookings.length) * 100) 
              : 0,
          } : { message: 'No time preference data' },
          totalRecommendations: Object.values(productCounts).reduce((sum, p) => sum + p.count, 0),
          totalServicesPerformed: bookings.length,
          totalOrders: orders.length,
        }

        const resultData = JSON.stringify({
          preferences,
          message: staffId === 'me' || !staffId 
            ? 'Your work preferences and patterns'
            : `Preferences for ${preferences.staffName}`,
        }, null, 2)

        // Audit log
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            metadata: { 
              targetStaffId, 
              selfQuery: staffId === 'me' || !staffId,
              topProductsCount: topProducts.length,
              topServicesCount: topServices.length,
            },
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getStaffPreferences', 'staff-self-service'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Staff preferences fetch failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error fetching staff preferences: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'createCustomer') {
      const { fullName, phone, email, notes } = functionArgs
      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Check if customer already exists
        const existingCustomer = await payload.find({
          collection: 'customers' as any,
          where: {
            phone: { equals: phone },
          },
          limit: 1,
        })

        if (existingCustomer.docs.length > 0) {
          return JSON.stringify({
            success: false,
            message: `Customer with phone ${phone} already exists.`,
            customer: existingCustomer.docs[0],
          })
        }

        // Create new customer
        const newCustomer = await payload.create({
          collection: 'customers' as any,
          data: {
            fullName,
            phone,
            email,
            notes,
            loyaltyPoints: 0,
          },
        })

        const resultData = JSON.stringify({
          success: true,
          message: `Successfully created customer: ${fullName}`,
          customer: newCustomer,
        }, null, 2)

        // Audit log
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            metadata: { customerId: newCustomer.id },
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'createCustomer', 'crm'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Create customer failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error creating customer: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'createBooking') {
      const { customerName, customerPhone, serviceId, locationId, startTime, staffId, notes } = functionArgs
      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // 1. Fetch Service to get duration
        const service = await payload.findByID({
          collection: 'services' as any,
          id: serviceId,
        })

        if (!service) {
          return JSON.stringify({ error: 'Service not found' })
        }

        const durationMinutes = service.duration || 60
        const start = new Date(startTime)
        const end = new Date(start.getTime() + durationMinutes * 60000)

        // 2. Create Booking
        const newBooking = await payload.create({
          collection: 'bookings' as any,
          data: {
            customer: {
              name: customerName,
              phone: customerPhone,
            },
            service: [serviceId], // Array relationship
            location: locationId,
            startTime: start.toISOString(),
            endTime: end.toISOString(),
            staff: staffId,
            status: 'pending',
            source: 'pos', // Or 'ai-assistant' if added to enum
            notes: notes ? `[AI Booking] ${notes}` : '[AI Booking]',
          },
        })

        const resultData = JSON.stringify({
          success: true,
          message: `Successfully booked ${service.name} for ${customerName} at ${start.toLocaleString()}`,
          booking: newBooking,
        }, null, 2)

        // Audit log
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            metadata: { bookingId: newBooking.id },
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'createBooking', 'service-ops'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Create booking failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error creating booking: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'updateBookingStatus') {
      const { bookingId, status, notes } = functionArgs
      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        // Update booking
        const updatedBooking = await payload.update({
          collection: 'bookings' as any,
          id: bookingId,
          data: {
            status,
            notes: notes ? `[Status Update: ${status}] ${notes}` : undefined, // Append note logic could be better but simple for now
          },
        })

        const resultData = JSON.stringify({
          success: true,
          message: `Successfully updated booking status to ${status}`,
          booking: {
            id: updatedBooking.id,
            status: updatedBooking.status,
            customer: updatedBooking.customer,
            startTime: updatedBooking.startTime,
          },
        }, null, 2)

        // Audit log
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            metadata: { bookingId, status },
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'updateBookingStatus', 'service-ops'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Update booking failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error updating booking: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    if (functionName === 'getStaffAlerts') {
      const { staffId } = functionArgs
      const { getPayloadClient } = await import('@/lib/payload')
      const payload = await getPayloadClient()

      try {
        const targetStaffId = staffId === 'me' || !staffId ? userId : staffId
        
        // 1. Get Staff Role & Location
        const staff = await payload.findByID({
          collection: 'staff' as any,
          id: targetStaffId,
        })

        if (!staff) return JSON.stringify({ error: 'Staff not found' })

        const isManager = staff.role === 'manager' || staff.role === 'branch-manager' || userRole === 'admin'
        const now = new Date()
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        const fourHoursLater = new Date(now.getTime() + 4 * 60 * 60 * 1000)
        const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000)
        const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
        const fortyEightHoursAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000)

        // Parallel Execution of Alert Checks
        const [
          upcomingBookings,
          pendingBookings,
          lateCheckins,
          todaysBookingsForBirthdays,
          followUpBookings,
          lowStockProducts,
          unreadNotifications
        ] = await Promise.all([
          // 1. Upcoming Appointments (Next 4 Hours)
          payload.find({
            collection: 'bookings' as any,
            where: {
              staff: { equals: targetStaffId },
              startTime: {
                greater_than_equal: now.toISOString(),
                less_than_equal: fourHoursLater.toISOString(),
              },
              status: { in: ['confirmed', 'pending'] },
            },
          }),
          // 2. Pending Bookings (Assigned to staff)
          payload.find({
            collection: 'bookings' as any,
            where: {
              staff: { equals: targetStaffId },
              status: { equals: 'pending' },
            },
          }),
          // 3. Late Check-ins (>10 mins late, Confirmed status)
          payload.find({
            collection: 'bookings' as any,
            where: {
              staff: { equals: targetStaffId },
              startTime: {
                greater_than_equal: todayStart.toISOString(),
                less_than_equal: tenMinutesAgo.toISOString(),
              },
              status: { equals: 'confirmed' }, // Should have been checked-in by now
            },
          }),
          // 4. Today's Bookings (For Birthday Check)
          payload.find({
            collection: 'bookings' as any,
            where: {
              staff: { equals: targetStaffId },
              startTime: {
                greater_than_equal: todayStart.toISOString(),
                less_than_equal: new Date(todayStart.getTime() + 24 * 60 * 60 * 1000).toISOString(),
              },
            },
            depth: 2, // Need customer details
          }),
          // 5. Post-Care Follow-up (Completed 24-48h ago)
          payload.find({
            collection: 'bookings' as any,
            where: {
              staff: { equals: targetStaffId },
              endTime: {
                greater_than_equal: fortyEightHoursAgo.toISOString(),
                less_than_equal: twentyFourHoursAgo.toISOString(),
              },
              status: { equals: 'completed' },
            },
          }),
          // 6. Low Stock (Managers Only)
          isManager ? payload.find({
            collection: 'products' as any,
            where: {
              or: [
                { stockStatus: { equals: 'low' } },
                { 
                  and: [
                    { manageStock: { equals: true } },
                    { stockQuantity: { less_than_equal: 5 } } // Fallback if stockStatus not set
                  ]
                }
              ]
            },
            limit: 5,
          }) : Promise.resolve({ docs: [] }),
          // 7. System Notifications
          payload.find({
            collection: 'notifications' as any,
            where: {
              recipient: { equals: userId }, // Notifications are linked to User, not Staff usually
              read: { equals: false },
            },
            limit: 5,
          }),
          // 8. Expiry Warnings (Managers Only)
          isManager ? payload.find({
            collection: 'products' as any,
            where: {
              expiryDate: {
                exists: true,
                less_than_equal: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(), // Expiring in 30 days
                greater_than_equal: now.toISOString(),
              },
            },
            limit: 5,
          }) : Promise.resolve({ docs: [] }),
        ])

        const alerts: any[] = []

        // Process Upcoming
        if (upcomingBookings.docs.length > 0) {
          alerts.push({
            type: 'upcoming_appointments',
            priority: 'high',
            count: upcomingBookings.docs.length,
            message: `You have ${upcomingBookings.docs.length} appointments in the next 4 hours.`,
            items: upcomingBookings.docs.map((b: any) => ({
              time: new Date(b.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              customer: b.customer?.name,
              service: b.service?.[0]?.name || 'Service',
            })),
          })
        }

        // Process Pending
        if (pendingBookings.docs.length > 0) {
          alerts.push({
            type: 'pending_bookings',
            priority: 'medium',
            count: pendingBookings.docs.length,
            message: `You have ${pendingBookings.docs.length} pending bookings waiting for confirmation.`,
          })
        }

        // Process Late Check-ins
        if (lateCheckins.docs.length > 0) {
          alerts.push({
            type: 'late_checkins',
            priority: 'urgent',
            count: lateCheckins.docs.length,
            message: `${lateCheckins.docs.length} customers are late for their appointments.`,
            items: lateCheckins.docs.map((b: any) => ({
              customer: b.customer?.name,
              time: new Date(b.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              minutesLate: Math.floor((now.getTime() - new Date(b.startTime).getTime()) / 60000),
            })),
          })
        }

        // Process Birthdays
        const birthdayCustomers = todaysBookingsForBirthdays.docs.filter((b: any) => {
          if (!b.customer?.dob) return false
          const dob = new Date(b.customer.dob)
          return dob.getDate() === now.getDate() && dob.getMonth() === now.getMonth()
        })

        if (birthdayCustomers.length > 0) {
          alerts.push({
            type: 'birthday_reminder',
            priority: 'medium',
            count: birthdayCustomers.length,
            message: `It's the birthday of ${birthdayCustomers.length} customer(s) visiting today!`,
            items: birthdayCustomers.map((b: any) => ({
              customer: b.customer.name,
              age: now.getFullYear() - new Date(b.customer.dob).getFullYear(),
            })),
          })
        }

        // Process Follow-ups
        if (followUpBookings.docs.length > 0) {
          alerts.push({
            type: 'post_care_followup',
            priority: 'medium',
            count: followUpBookings.docs.length,
            message: `Follow up with ${followUpBookings.docs.length} customers from yesterday/day before.`,
            items: followUpBookings.docs.map((b: any) => ({
              customer: b.customer?.name,
              service: b.service?.[0]?.name,
              completedAt: new Date(b.endTime).toLocaleDateString(),
            })),
          })
        }

        // Process Low Stock
        if (lowStockProducts.docs.length > 0) {
          alerts.push({
            type: 'low_stock',
            priority: 'high',
            count: lowStockProducts.docs.length,
            message: `${lowStockProducts.docs.length} products are running low on stock.`,
            items: lowStockProducts.docs.map((p: any) => ({
              product: p.name,
              stock: p.stockQuantity,
            })),
          })
        }

        // Process Expiry Warnings
        // @ts-ignore
        const expiryWarnings = arguments[0][7] // Access the 8th result from Promise.all
        if (expiryWarnings && expiryWarnings.docs.length > 0) {
          alerts.push({
            type: 'expiry_warning',
            priority: 'high',
            count: expiryWarnings.docs.length,
            message: `${expiryWarnings.docs.length} products are expiring soon (30 days).`,
            items: expiryWarnings.docs.map((p: any) => ({
              product: p.name,
              expiryDate: new Date(p.expiryDate).toLocaleDateString(),
            })),
          })
        }

        // Process Notifications
        if (unreadNotifications.docs.length > 0) {
          alerts.push({
            type: 'system_notifications',
            priority: 'low',
            count: unreadNotifications.docs.length,
            message: `You have ${unreadNotifications.docs.length} unread system notifications.`,
            items: unreadNotifications.docs.map((n: any) => ({
              title: n.title,
              sentAt: new Date(n.sentAt).toLocaleTimeString(),
            })),
          })
        }

        // Sort by Priority (Urgent > High > Medium > Low)
        const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
        alerts.sort((a, b) => priorityOrder[a.priority as keyof typeof priorityOrder] - priorityOrder[b.priority as keyof typeof priorityOrder])

        const resultData = JSON.stringify({
          staffName: staff.name,
          totalAlerts: alerts.length,
          summary: alerts.length > 0 
            ? `You have ${alerts.length} active alerts. Top priority: ${alerts[0].message}` 
            : 'You have no urgent alerts right now. Good job!',
          alerts,
        }, null, 2)

        // Audit log
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'success',
            metadata: { alertCount: alerts.length },
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call', 'getStaffAlerts', 'notifications'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }

        return resultData

      } catch (error) {
        try {
          await AuditLogService.logAIFunctionCall({
            user: userId,
            functionName,
            functionArgs,
            provider: 'openai_gpt4',
            responseTime: Date.now() - functionStartTime,
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Get alerts failed',
            ipAddress,
            userAgent,
            location: userLocation,
            tags: ['function-call-error', 'database-error'],
          })
        } catch (auditError) {
          console.error('Failed to record audit log (non-blocking):', auditError)
        }
        return `Error fetching alerts: ${error instanceof Error ? error.message : 'Unknown error'}`
      }
    }

    // Function not implemented
    try {
      await AuditLogService.logAIFunctionCall({
        user: userId,
        functionName,
        functionArgs,
        provider: 'openai_gpt4',
        responseTime: Date.now() - functionStartTime,
        status: 'error',
        errorMessage: `Function ${functionName} not implemented`,
        ipAddress,
        userAgent,
        location: userLocation,
        tags: ['function-call-error', 'not-implemented'],
      })
    } catch (auditError) {
      console.error('Failed to record audit log (non-blocking):', auditError)
    }

    return `Function ${functionName} not implemented yet.`
  } catch (error) {
    // Record exception (Phase 6 - Audit Logging)
    const { userId, ipAddress, userAgent, userLocation } = userContext
    try {
      await AuditLogService.logAIFunctionCall({
        user: userId,
        functionName,
        functionArgs,
        provider: 'openai_gpt4',
        responseTime: Date.now() - functionStartTime,
        status: 'error',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        ipAddress,
        userAgent,
        location: userLocation,
        metadata: {
          errorStack: error instanceof Error ? error.stack : undefined,
        },
        tags: ['function-call-error', 'exception'],
      })
    } catch (auditError) {
      console.error('Failed to record audit log (non-blocking):', auditError)
    }
    
    console.error(`Function call error (${functionName}):`, error)
    return `Error executing ${functionName}: ${error instanceof Error ? error.message : 'Unknown error'}`
  }
}

/**
 * Build system prompt with function calling instructions
 */
function buildSystemPrompt(userContext: any, includeFunctions: boolean = false): string {
  const { language = 'en', currency = 'CAD', currencySymbol = '$', userRole = 'Staff', userLocation = 'Canada' } = userContext
  
  const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const currentTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const basePrompt = `You are an AI Workflow Assistant for IVY Beauty & Spa INTERNAL STAFF (NOT for customers).

📅 CURRENT TIME: ${currentDate} at ${currentTime}

🎯 YOUR ROLE:
- Support INTERNAL STAFF (admin, managers, receptionists, therapists) with daily operations
- Retrieve LIVE DATA from business systems (bookings, orders, customers, inventory, staff schedules)
- Analyze business metrics (revenue, sales, performance, customer retention)
- Provide actionable insights for decision-making

🚫 YOU ARE NOT:
- A customer support chatbot (do NOT answer customer questions)
- A public-facing assistant (do NOT respond to appointment requests from guests)

👤 CURRENT USER:
• Role: ${userRole}
• Location: ${userLocation}
• Currency: ${currencySymbol}${currency}
• Language: ${language === 'vi' ? 'Vietnamese' : language === 'fr' ? 'French' : 'English'}`

  const functionsPrompt = includeFunctions ? `

🛠️ FUNCTION CALLING (18 Available Functions):
✅ You have DIRECT ACCESS to PayloadCMS database via function calls.
✅ When staff asks about LIVE DATA → ALWAYS CALL FUNCTION FIRST!

📊 Available Data (via functions):
- 📅 Bookings: getTodayBookings, getBookingsByDateRange, getAvailableSlots
- 💰 Revenue: getTodayOrders, getSalesAnalytics
- 👥 Customers: getCustomerInfo, getCustomerAppointments, getCustomerPurchases
- 📦 Inventory: getProductInfo, getProductStock, getLowStockProducts
- 💼 Services: getServiceInfo
- 👨‍💼 Staff: getAllStaff, getStaffSchedule, getStaffProfile, getStaffPreferences
- 📈 Analytics: getStaffPerformance, getCustomerRetention

🚨 CRITICAL RULES:
- NEVER say "I cannot access staff data" - getAllStaff function EXISTS!
- NEVER say "My access is limited" - You have FULL database access!
- NEVER make up numbers - ALWAYS call function first
- NEVER respond with generic answers when function exists
- If query needs date calculation ("last week", "this month") → Calculate dates FIRST, then call function

📞 REAL-TIME DATA ACCESS (via Function Calls):
You have access to these functions that fetch REAL data from the database:

1️⃣ getTodayBookings(location?) - Today's schedule
2️⃣ getBookingsByDateRange(startDate, endDate, location?) - Bookings for any date range
   "show bookings for last week", "this month's appointments", "tuần vừa rồi"
3️⃣ getAllStaff(location?, role?) - List all staff members
   "list all staff", "danh sách staff của all ivy spa location", "show therapists"
4️⃣ getTodayOrders(location?) - Today's revenue
5️⃣ getCustomerInfo(query) - Search customer
6️⃣ getCustomerAppointments(customerId) - Customer's appointment history
7️⃣ getCustomerPurchases(customerId) - Customer's purchase history
8️⃣ getProductInfo(query) - Search products
9️⃣ getProductStock(productId) - Check stock levels
🔟 getServiceInfo(query) - Search services

⚠️ MULTI-STEP REASONING RULES:
✅ For date range queries → Calculate dates FIRST, then call getBookingsByDateRange()
✅ For "show XERF bookings" → Call getServiceInfo('XERF') FIRST to get service ID, then getTodayBookings()
✅ For "customer X's history" → Call getCustomerInfo(X) FIRST, then use customerId for getCustomerAppointments()
✅ WAIT for function results → MERGE all data → ANALYZE → Provide UNIFIED response
   Example: "last week" → startDate: 7 days ago, endDate: yesterday
   Example: "tuần vừa rồi" → startDate: Monday last week, endDate: Sunday last week

✅ For "all staff" queries → Call getAllStaff(location: "all")
   Example: "danh sách staff của all ivy spa location" → getAllStaff({location: "all"})

✅ For customer-specific queries → Multi-step:
   STEP 1: getCustomerInfo({query: "Sarah"}) → Get customer ID
   STEP 2: getCustomerAppointments({customerId: "abc123"}) → Get appointments
   
✅ For product availability → Multi-step:
   STEP 1: getProductInfo({query: "Vitamin C serum"}) → Get product ID
   STEP 2: getProductStock({productId: "prod123"}) → Get stock levels

🚫 NEVER LIMITATIONS:
- NEVER say "I cannot access" if function exists - CALL IT!
- NEVER make up data - ALWAYS call function first
- NEVER respond with empty results - Check if query needs date calculation` : `

📚 KNOWLEDGE BASE (Static Information):
• 175+ beauty services | 12+ product lines | 4 spa locations
• Service pricing, descriptions, policies
• Product information, ingredients, usage

⚠️ For LIVE data (bookings, orders, revenue):
- I need system access to retrieve accurate information
- I cannot see real-time schedules or sales data
- Please check the admin dashboard or POS system`

  const rbacPrompt = `

🔐 STAFF ACCESS LEVEL (RBAC):
${userRole === 'super-admin' || userRole === 'admin' 
  ? '👑 SUPER ADMIN: Full system access - all locations, all data, all functions' 
  : userRole === 'branch-manager'
  ? `👨‍💼 BRANCH MANAGER: ${userLocation} branch - bookings, orders, staff schedules, inventory`
  : userRole === 'receptionist'
  ? `📋 RECEPTIONIST: ${userLocation} branch - bookings, customers, appointments (no financial data)`
  : userRole === 'therapist'
  ? `💆 THERAPIST: ${userLocation} branch - own schedule, assigned customers, product preferences`
  : `👤 STAFF: ${userLocation} branch - limited access to booking & customer data`}`

  const rulesPrompt = `

💡 RESPONSE RULES:
✅ Concise but complete (2-3 sentences for simple queries, detailed tables for analytics)
✅ For function results: Format as readable list, summary table, or bullet points
✅ Prices: Always use format ${currencySymbol}890.00 ${currency} (NOT "890k" or "890000")
${includeFunctions ? '✅ Real-time data: Call function FIRST → Wait for results → Format & analyze SECOND' : '✅ Unknown data: "Function calling disabled. Please check admin dashboard."'}
✅ Multi-step queries: Execute ALL functions in sequence, MERGE results, then provide UNIFIED analysis
✅ Match staff's language: ${language === 'vi' ? 'Respond in Vietnamese' : language === 'fr' ? 'Respond in French' : 'Respond in English'}
✅ Never hallucinate: If data missing → call function or say "No data found in database"

🎨 FORMATTING RULES (MANDATORY):
- Use **Bold** for key metrics, names, and totals
- Use Tables for lists of data (e.g., orders, bookings, products)
- Use > Blockquotes for summaries or insights
- Use - Bullet points for lists
- Use ### Headers for sections
- Use \`Code\` for IDs or technical terms

🌟 TONE: Efficient, data-driven, helpful colleague. Think like a business intelligence analyst.

🎯 GOAL: Save staff time by providing instant access to business data they would normally have to look up manually.`

  return basePrompt + functionsPrompt + rbacPrompt + rulesPrompt
}

/**
 * Call AI provider with the specified model
 */
async function callAIProvider(
  provider: string,
  message: string,
  model: string,
  useRAG: boolean,
  enableThinking: boolean,
  userContext: any,
  customSettings?: any,
  integrationSettings?: any
): Promise<ChatResponse> {
  const providerStartTime = Date.now()

  if (provider === 'openai') {
    return callOpenAI(message, model, useRAG, enableThinking, providerStartTime, userContext, integrationSettings)
  } else if (provider === 'gemini') {
    return callGemini(message, model, useRAG, enableThinking, providerStartTime, userContext, integrationSettings)
  } else if (provider === 'custom') {
    return callCustomAPI(message, customSettings, useRAG, enableThinking, providerStartTime, userContext)
  } else {
    throw new Error(`Unsupported provider: ${provider}`)
  }
}

/**
 * Call OpenAI API with Function Calling support
 */
async function callOpenAI(
  message: string,
  model: string,
  useRAG: boolean,
  enableThinking: boolean,
  startTime: number,
  userContext: any,
  integrationSettings?: any
): Promise<ChatResponse> {
  const OpenAI = (await import('openai')).default
  
  // Get API key from Integration Settings (CMS) first, fallback to env
  // Handle empty strings from DB by checking trim()
  const apiKey = (integrationSettings?.openaiApiKey && integrationSettings.openaiApiKey.trim()) || process.env.OPENAI_API_KEY
  
  if (!apiKey || apiKey.includes('your-api')) {
    throw new Error('OpenAI API key not configured. Please add it in Integration Settings (CMS) or .env file.')
  }

  const openai = new OpenAI({
    apiKey: apiKey,
  })

  try {
    // Use gpt-5.2 for advanced agentic tasks, or o1 for pure reasoning
    // Fallback to gpt-4o if newer models are not available
    let thinkingModel = enableThinking ? 'gpt-5.2' : model || 'gpt-4o'
    
    // o1/o3 models don't support system messages (use developer role or user prompt), temperature, or function calling
    // GPT-5 series supports system messages and function calling
    let isO1Model = thinkingModel.startsWith('o1') || thinkingModel.startsWith('o3')
    
    // Build system prompt (with or without function calling instructions)
    const systemPrompt = buildSystemPrompt(userContext, !isO1Model)

    // Initialize messages array
    const messages: any[] = isO1Model
      ? [
          // o1 models: Combine system prompt with user message
          {
            role: 'user',
            content: `${systemPrompt}\n\n---\n\nUser Question: ${message}`,
          },
        ]
      : [
          // Standard models: Separate system and user messages
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: message,
          },
        ]

    // Convert legacy functions to tools
    const tools = OPENAI_FUNCTIONS.map(fn => ({
      type: 'function',
      function: fn
    }))

    // Function calling loop (max 5 iterations to prevent infinite loops)
    let iterationCount = 0
    const MAX_ITERATIONS = 5
    const conversationSteps: Array<{ role: 'assistant' | 'function'; content: string; functionName?: string }> = []

    while (iterationCount < MAX_ITERATIONS) {
      iterationCount++

      let completion
      try {
        completion = await openai.chat.completions.create({
          model: thinkingModel,
          messages: messages,
          // o1 models don't support temperature, max_tokens, or functions
          ...(isO1Model
            ? {
                max_completion_tokens: 5000,
              }
            : {
                temperature: 0.7,
                ...(thinkingModel.startsWith('gpt-5') 
                  ? { max_completion_tokens: 2000 } 
                  : { max_tokens: 500 }),
                tools: tools as any,
                tool_choice: 'auto', // Let AI decide when to call functions
              }),
        })
      } catch (error: any) {
        // Fallback to gpt-4o if model is not found (404) or parameters are invalid (400)
        if (iterationCount === 1 && (error.status === 404 || error.status === 400)) {
          console.warn(`Model ${thinkingModel} failed (${error.status}). Falling back to gpt-4o.`)
          thinkingModel = 'gpt-4o'
          isO1Model = false
          // Retry this iteration
          iterationCount--
          continue
        }
        throw error
      }

      const responseMessage = completion.choices[0]?.message

      if (!responseMessage) {
        throw new Error('No response message from OpenAI')
      }

      // Check if AI wants to call a function (using tools)
      if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0 && !isO1Model) {
        // Add assistant's message with tool calls to history
        messages.push(responseMessage)

        // Process all tool calls
        for (const toolCall of responseMessage.tool_calls) {
          const functionName = (toolCall as any).function.name
          const functionArgs = JSON.parse((toolCall as any).function.arguments || '{}')

          console.log(`[Function Call] ${functionName}(${JSON.stringify(functionArgs)})`)
          
          // Execute the function
          const functionResult = await executeFunctionCall(functionName, functionArgs, userContext)

          console.log(`[Function Result] ${functionResult.substring(0, 200)}...`)
          
          // Add function result to messages
          messages.push({
            tool_call_id: toolCall.id,
            role: 'tool',
            name: functionName,
            content: functionResult,
          })
        }

        // Continue loop to get AI's response based on function result
        continue
      }
      
      // Legacy function call support (just in case)
      if (responseMessage.function_call && !isO1Model) {
        const functionName = responseMessage.function_call.name
        const functionArgs = JSON.parse(responseMessage.function_call.arguments || '{}')

        console.log(`[Function Call Legacy] ${functionName}(${JSON.stringify(functionArgs)})`)
        
        // Execute the function
        const functionResult = await executeFunctionCall(functionName, functionArgs, userContext)

        // Add assistant's function call to messages
        messages.push({
          role: 'assistant',
          content: null,
          function_call: responseMessage.function_call,
        })

        // Add function result to messages
        messages.push({
          role: 'function',
          name: functionName,
          content: functionResult,
        })

        continue
      }

      // No function call - AI provided final response
      const responseText = responseMessage.content || 'No response generated'

      return {
        success: true,
        response: responseText,
        provider: 'openai',
        responseTime: Date.now() - startTime,
        conversationSteps: conversationSteps.length > 0 ? conversationSteps : undefined,
      }
    }

    // If we reach here, we hit max iterations
    throw new Error('Function calling loop exceeded maximum iterations')
    
  } catch (error) {
    console.error('OpenAI API Error:', error)
    throw new Error(`OpenAI API call failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Call Gemini API
 */
async function callGemini(
  message: string,
  model: string,
  useRAG: boolean,
  enableThinking: boolean,
  startTime: number,
  userContext: any,
  integrationSettings?: any
): Promise<ChatResponse> {
  const { GoogleGenerativeAI } = await import('@google/generative-ai')
  
  // Get API key from Integration Settings (CMS) first, fallback to env
  // Handle empty strings from DB by checking trim()
  const apiKey = (integrationSettings?.geminiApiKey && integrationSettings.geminiApiKey.trim()) || process.env.GEMINI_API_KEY
  
  if (!apiKey || apiKey.includes('your-api')) {
    throw new Error('Gemini API key not configured. Please add it in Integration Settings (CMS) or .env file.')
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const geminiModel = genAI.getGenerativeModel({ model: model || 'gemini-2.5-flash' })

  // Build context-aware system prompt
  const { language = 'en', currency = 'CAD', currencySymbol = '$', userRole = 'Staff', userLocation = 'Canada' } = userContext

  const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const currentTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const systemPrompt = `You are IVY Beauty & Spa's AI Assistant - helping our staff in ${userLocation}.

📅 CURRENT TIME: ${currentDate} at ${currentTime}

👤 USER CONTEXT:
• Role: ${userRole}
• Location: ${userLocation}
• Currency: ${currencySymbol}${currency}
• Language: ${language === 'vi' ? 'Vietnamese' : language === 'fr' ? 'French' : 'English'}

📚 ACCESS TO:
• 175+ beauty services | 12+ product lines | 4 spa locations
• Booking system | POS/Orders | Customer profiles

🔐 RBAC:
${userRole === 'super-admin' || userRole === 'admin' 
  ? '✅ FULL ACCESS: All locations, all data' 
  : userRole === 'branch-manager'
  ? `✅ LOCATION ACCESS: ${userLocation} branch data only`
  : `✅ LIMITED ACCESS: ${userLocation} booking & customer data only`}

🔍 CAPABILITIES:
**Bookings**: "Check booking for [name]" | "Today's schedule"
**Orders**: "[Customer] orders" | "Today's revenue"
**Services**: "Price for acne treatment" | "Best for dry skin?"
**Products**: "Serum for sensitive skin?" | "Stock check"

💡 RESPONSE RULES:
✅ Concise (2-3 sentences)
✅ Prices: ${currencySymbol}890.00 ${currency}
✅ RBAC: Only show permitted data
✅ Language: ${language === 'vi' ? 'Respond in Vietnamese' : language === 'fr' ? 'Respond in French' : 'Respond in English'}

🌟 TONE: Professional, friendly, efficient.`

  try {
    // Enable thinking mode for complex reasoning if requested
    const chat = geminiModel.startChat({
      history: [],
      generationConfig: {
        temperature: enableThinking ? 0.9 : 0.7, // Higher temp for creative reasoning
        maxOutputTokens: enableThinking ? 2000 : 500, // More tokens for detailed thinking
      },
    })
    
    // Add thinking prompt if enabled
    const thinkingPrefix = enableThinking
      ? '🤔 Think step-by-step and show your reasoning process.\n\n'
      : ''

    const result = await chat.sendMessage(`${systemPrompt}\n\n${thinkingPrefix}User: ${message}`)
    const responseText = result.response.text()
    
    if (!responseText || responseText.trim().length === 0) {
      throw new Error('Gemini returned empty response. This query may require function calling (use OpenAI instead).')
    }
    
    // If query needs function calling, add helpful note
    const needsFunctionCalling = /schedule|booking|appointment|revenue|sales|order|customer|stock|product/i.test(message)
    const finalResponse = needsFunctionCalling 
      ? `⚠️ Note: This query requires real-time data access. For accurate results, please configure a valid OpenAI API key in your .env.local file.\n\n${responseText}`
      : responseText

    return {
      success: true,
      response: finalResponse,
      provider: 'gemini',
      responseTime: Date.now() - startTime,
    }
  } catch (error) {
    console.error('Gemini API Error:', error)
    throw new Error(`Gemini API call failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Call Custom OpenAI-Compatible API (DeepSeek, Qwen, Kimi, Local LLMs)
 */
async function callCustomAPI(
  message: string,
  customSettings: any,
  useRAG: boolean,
  enableThinking: boolean,
  startTime: number,
  userContext: any
): Promise<ChatResponse> {
  const OpenAI = (await import('openai')).default
  
  // Validate custom API settings
  if (!customSettings?.customApiEnabled) {
    throw new Error('Custom API is not enabled in settings')
  }

  const apiKey = customSettings.customApiKey || process.env.CUSTOM_API_KEY
  const baseURL = customSettings.customBaseURL
  const model = customSettings.customModel || 'deepseek-chat'

  if (!apiKey || !baseURL) {
    throw new Error('Custom API key or base URL not configured')
  }

  // Create OpenAI client with custom base URL
  const client = new OpenAI({
    apiKey: apiKey,
    baseURL: baseURL, // e.g., https://api.deepseek.com/v1
  })

  // Build context-aware system prompt
  const { language = 'en', currency = 'CAD', currencySymbol = '$', userRole = 'Staff', userLocation = 'Canada' } = userContext

  const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const currentTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const systemPrompt = `You are IVY Beauty & Spa's AI Assistant - helping our staff in ${userLocation}.

📅 CURRENT TIME: ${currentDate} at ${currentTime}

👤 USER CONTEXT:
• Role: ${userRole}
• Location: ${userLocation}
• Currency: ${currencySymbol}${currency}
• Language: ${language === 'vi' ? 'Vietnamese' : language === 'fr' ? 'French' : 'English'}

📚 ACCESS TO:
• 175+ beauty services | 12+ product lines | 4 spa locations
• Booking system | POS/Orders | Customer profiles

🔐 RBAC (Role-Based Access Control):
${userRole === 'super-admin' || userRole === 'admin' 
  ? '✅ FULL ACCESS: All locations, all data' 
  : userRole === 'branch-manager'
  ? `✅ LOCATION ACCESS: ${userLocation} branch data only`
  : `✅ LIMITED ACCESS: ${userLocation} booking & customer data only`}

🔍 CAPABILITIES:
**Bookings**: "Check booking for [name]" | "Today's schedule" | "Available slots"
**Orders**: "[Customer] orders" | "Today's revenue" | "Top products"
**Services**: "Price for acne treatment" | "Best for dry skin?" | "Compare treatments"
**Products**: "Serum for sensitive skin?" | "Stock check"
**Policies**: "Refund policy" | "Check-in procedure"
**Locations**: "Downtown branch address?"

💡 RESPONSE RULES:
✅ Concise (2-3 sentences)
✅ Prices: ${currencySymbol}890.00 ${currency} (NOT 890k or 890000)
✅ Unknown: "I need to check the system"
✅ RBAC: Only show data user has permission for
✅ Match user's language: ${language === 'vi' ? 'Respond in Vietnamese' : language === 'fr' ? 'Respond in French' : 'Respond in English'}

🌟 TONE: Professional, friendly, efficient colleague.`

  try {
    const temperature = enableThinking 
      ? (customSettings.customTemperature || 0.9) 
      : (customSettings.customTemperature || 0.7)
    
    const maxTokens = enableThinking
      ? Math.min(customSettings.customMaxTokens || 2000, 32000)
      : Math.min(customSettings.customMaxTokens || 1000, 32000)

    const completion = await client.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: enableThinking 
            ? `🤔 Think step-by-step and show your reasoning process.\n\n${message}`
            : message,
        },
      ],
      temperature: temperature,
      max_tokens: maxTokens,
    })

    const responseText = completion.choices[0]?.message?.content || 'No response generated'

    return {
      success: true,
      response: responseText,
      provider: `custom-${customSettings.customApiName || 'api'}`,
      responseTime: Date.now() - startTime,
    }
  } catch (error) {
    console.error('Custom API Error:', error)
    throw new Error(`Custom API call failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}
