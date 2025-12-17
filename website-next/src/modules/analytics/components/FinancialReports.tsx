'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { getFinancialReport } from '../actions/financial-reports'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Loader2, TrendingUp, TrendingDown, DollarSign, CreditCard } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns'
import { toast } from 'sonner'

// Simple currency formatter for display
const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount)
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d']

export default function FinancialReports() {
  const [startDate, setStartDate] = useState<Date | undefined>(startOfMonth(new Date()))
  const [endDate, setEndDate] = useState<Date | undefined>(endOfMonth(new Date()))
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any>(null)

  const fetchData = useCallback(async () => {
    if (!startDate || !endDate) {
      toast.error('Please select a date range')
      return
    }

    setLoading(true)
    try {
      const result = await getFinancialReport({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      })
      setData(result)
    } catch (error) {
      console.error('Failed to fetch financial report:', error)
      toast.error('Failed to load financial data')
    } finally {
      setLoading(false)
    }
  }, [startDate, endDate])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const expenseData = data?.expenseBreakdown
    ? Object.entries(data.expenseBreakdown).map(([name, value]) => ({ name, value }))
    : []

  const revenueData = data?.revenueBreakdown
    ? Object.entries(data.revenueBreakdown).map(([name, value]) => ({ name, value }))
    : []

  const comparisonData = data
    ? [
        {
          name: 'Revenue vs Expenses',
          Revenue: data.netRevenue,
          Expenses: data.totalExpenses,
          Profit: data.netProfit,
        },
      ]
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Financial Reports</h2>
          <p className="text-muted-foreground">
            P&L Statement and Cash Flow Analysis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DatePicker date={startDate} setDate={setStartDate} placeholder="Start Date" />
          <span className="text-muted-foreground">-</span>
          <DatePicker date={endDate} setDate={setEndDate} placeholder="End Date" />
          <Button onClick={fetchData} disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Refresh'}
          </Button>
        </div>
      </div>

      {data && (
        <>
          <div className="flex items-center gap-2 mb-4">
            <Badge variant={data.accountingMode === 'accrual' ? 'default' : 'secondary'}>
              {data.accountingMode === 'accrual' ? 'Accrual Basis' : 'Cash Basis'}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {data.accountingMode === 'accrual' 
                ? 'Revenue recognized when earned, expenses when incurred.' 
                : 'Revenue recognized when received, expenses when paid.'}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Gross Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatMoney(data.grossRevenue)}</div>
                <p className="text-xs text-muted-foreground">Total sales before discounts</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Net Revenue</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatMoney(data.netRevenue)}</div>
                <p className="text-xs text-muted-foreground">After discounts & refunds</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                <CreditCard className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatMoney(data.totalExpenses)}</div>
                <p className="text-xs text-muted-foreground">Operating costs</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
                <TrendingUp className={`h-4 w-4 ${data.netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${data.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatMoney(data.netProfit)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Margin: {data.grossMargin.toFixed(1)}%
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Revenue vs Expenses</CardTitle>
              </CardHeader>
              <CardContent className="pl-2">
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparisonData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value: number) => formatMoney(value)} />
                      <Legend />
                      <Bar dataKey="Revenue" fill="#0ABAB5" />
                      <Bar dataKey="Expenses" fill="#ef4444" />
                      <Bar dataKey="Profit" fill="#22c55e" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Expense Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expenseData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {expenseData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => formatMoney(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
          
           <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Revenue Sources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={revenueData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#82ca9d"
                        dataKey="value"
                      >
                        {revenueData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => formatMoney(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
        </>
      )}
    </div>
  )
}
