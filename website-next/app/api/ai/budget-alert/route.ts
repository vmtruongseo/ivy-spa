import { NextRequest, NextResponse } from 'next/server'
import { checkBudgetAlert } from '@/modules/support/services/AICostTrackingService'

/**
 * GET /api/ai/budget-alert
 * 
 * Check if monthly AI budget is exceeded
 * 
 * Query Params:
 * - budget: Monthly budget in USD (required)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    const budgetStr = searchParams.get('budget')
    if (!budgetStr) {
      return NextResponse.json(
        {
          success: false,
          error: 'Budget parameter is required',
        },
        { status: 400 }
      )
    }

    const monthlyBudget = parseFloat(budgetStr)
    if (isNaN(monthlyBudget) || monthlyBudget <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Budget must be a positive number',
        },
        { status: 400 }
      )
    }

    const alert = await checkBudgetAlert(monthlyBudget)

    return NextResponse.json({
      success: true,
      alert,
    })
  } catch (error) {
    console.error('Budget alert API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to check budget alert',
      },
      { status: 500 }
    )
  }
}
