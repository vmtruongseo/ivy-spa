'use server'

import { getPayloadClient } from '@/lib/payload'
import { startOfDay, endOfDay, parseISO, isWithinInterval } from 'date-fns'

interface FinancialReportParams {
  startDate: string
  endDate: string
  locationId?: string
}

interface FinancialReportData {
  grossRevenue: number
  netRevenue: number
  totalExpenses: number
  netProfit: number
  grossMargin: number
  expenseBreakdown: Record<string, number>
  revenueBreakdown: {
    services: number
    products: number
    packages: number
  }
  accountingMode: 'cash' | 'accrual'
}

export async function getFinancialReport({
  startDate,
  endDate,
  locationId,
}: FinancialReportParams): Promise<FinancialReportData> {
  const payload = await getPayloadClient()

  // 1. Get Accounting Mode
  const financeSettings = await payload.findGlobal({
    slug: 'finance-settings',
  })
  const accountingMode = (financeSettings as any).accountingMode || 'cash'

  // 2. Define Date Range
  const start = startOfDay(parseISO(startDate))
  const end = endOfDay(parseISO(endDate))

  // 3. Fetch Orders (Revenue)
  // In a real accrual system, we'd look at invoice date vs payment date.
  // For now, we assume 'completed' orders are realized revenue.
  const ordersQuery: any = {
    and: [
      {
        createdAt: {
          greater_than_equal: start.toISOString(),
        },
      },
      {
        createdAt: {
          less_than_equal: end.toISOString(),
        },
      },
      {
        status: {
          equals: 'completed',
        },
      },
    ],
  }

  if (locationId) {
    ordersQuery.and.push({
      location: {
        equals: locationId,
      },
    })
  }

  const orders = await payload.find({
    collection: 'orders',
    where: ordersQuery,
    limit: 10000, // Pagination might be needed for large datasets
    depth: 1,
  })

  // 4. Fetch Expenses (Costs)
  const expensesQuery: any = {
    and: [
      {
        date: {
          greater_than_equal: start.toISOString(),
        },
      },
      {
        date: {
          less_than_equal: end.toISOString(),
        },
      },
    ],
  }

  if (locationId) {
    expensesQuery.and.push({
      location: {
        equals: locationId,
      },
    })
  }

  // Filter based on Accounting Mode
  if (accountingMode === 'cash') {
    // Cash Basis: Only count PAID expenses
    expensesQuery.and.push({
      status: {
        equals: 'paid',
      },
    })
  } else {
    // Accrual Basis: Count all incurred expenses (Approved/Paid/Pending)
    // We exclude 'rejected'
    expensesQuery.and.push({
      status: {
        not_equals: 'rejected',
      },
    })
  }

  const expenses = await payload.find({
    collection: 'expenses',
    where: expensesQuery,
    limit: 10000,
  })

  // 5. Calculate Metrics
  let grossRevenue = 0
  let totalDiscount = 0
  let revenueBreakdown = {
    services: 0,
    products: 0,
    packages: 0,
  }

  orders.docs.forEach((order: any) => {
    grossRevenue += order.total + (order.discount || 0) // Reconstruct gross from total (net) + discount
    totalDiscount += order.discount || 0

    // Breakdown
    if (order.items) {
      order.items.forEach((item: any) => {
        const itemTotal = item.price * item.quantity
        if (item.type === 'service') revenueBreakdown.services += itemTotal
        if (item.type === 'product') revenueBreakdown.products += itemTotal
        if (item.type === 'package') revenueBreakdown.packages += itemTotal
      })
    }
  })

  const netRevenue = grossRevenue - totalDiscount

  let totalExpenses = 0
  const expenseBreakdown: Record<string, number> = {}

  expenses.docs.forEach((expense: any) => {
    totalExpenses += expense.amount
    const category = expense.category || 'uncategorized'
    expenseBreakdown[category] = (expenseBreakdown[category] || 0) + expense.amount
  })

  const netProfit = netRevenue - totalExpenses
  const grossMargin = netRevenue > 0 ? ((netRevenue - totalExpenses) / netRevenue) * 100 : 0

  return {
    grossRevenue,
    netRevenue,
    totalExpenses,
    netProfit,
    grossMargin,
    expenseBreakdown,
    revenueBreakdown,
    accountingMode,
  }
}
