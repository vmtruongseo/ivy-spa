import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, TrendingUp, TrendingDown, Download, Filter, Calendar } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FinanceActions from "@/components/admin/FinanceActions";
import FinanceToolbar from "@/components/admin/FinanceToolbar";
import { FinanceChart } from "@/components/admin/FinanceChart";
import { getDateRange } from "@/lib/date-utils";
import { formatCurrency } from "@/lib/utils";

export const metadata = {
  title: 'Finance & Reports | IVY Admin',
};

export default async function FinancePage({
  searchParams,
}: {
  searchParams: Promise<{
    query?: string;
    page?: string;
    range?: string;
    sort?: string;
    startDate?: string;
    endDate?: string;
  }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query || '';
  const range = resolvedParams?.range || 'this-month';
  const sortParam = resolvedParams?.sort || 'newest';
  const { start: startDate, end: endDate } = getDateRange(range, 'all');

  // Determine sort order
  let orderSort = '-createdAt';
  let expenseSort = '-date';

  switch (sortParam) {
    case 'newest':
      orderSort = '-createdAt';
      expenseSort = '-date';
      break;
    case 'oldest':
      orderSort = 'createdAt';
      expenseSort = 'date';
      break;
    case 'amount-desc':
      orderSort = '-total';
      expenseSort = '-amount';
      break;
    case 'amount-asc':
      orderSort = 'total';
      expenseSort = 'amount';
      break;
  }

  const payload = await getPayloadClient();
  const financeSettings = await payload.findGlobal({
    slug: "finance-settings",
  });
  const currency = financeSettings.currency?.code || 'VND';
  
  const orderWhere: any = {
    createdAt: {
      greater_than_equal: startDate,
      less_than_equal: endDate,
    },
    status: { equals: 'completed' }
  };
  
  const expenseWhere: any = {
    date: {
      greater_than_equal: startDate,
      less_than_equal: endDate,
    }
  };

  if (query) {
    orderWhere['or'] = [
      { id: { like: query } },
      // { 'customer.name': { like: query } } // Complex relation search might need adjustment
    ];
    expenseWhere['title'] = { like: query };
  }

  // Fetch recent orders for revenue
  const { docs: orders } = await payload.find({
    collection: 'orders',
    where: orderWhere,
    limit: 1000, // Increase limit for accurate totals in range
    sort: orderSort,
    depth: 1,
  });

  // Fetch expenses
  const { docs: expenses } = await payload.find({
    collection: 'expenses',
    where: expenseWhere,
    limit: 1000,
    sort: expenseSort,
    depth: 1,
  });

  // Fetch bookings for Recent Bookings tab and Projected Revenue
  const { docs: bookings } = await payload.find({
    collection: 'bookings',
    where: {
      startTime: {
        greater_than_equal: startDate,
        less_than_equal: endDate,
      },
    },
    limit: 1000,
    depth: 1,
  });

  // Calculate totals
  const totalRevenue = orders.reduce((acc, order: any) => acc + (order.total || 0), 0);
  const totalExpenses = expenses.reduce((acc, expense: any) => acc + (expense.amount || 0), 0);
  
  // Calculate projected revenue from bookings (only pending/confirmed/checked-in)
  const projectedRevenue = bookings
    .filter((b: any) => ['pending', 'confirmed', 'checked-in'].includes(b.status))
    .reduce((acc, booking: any) => {
    let bookingValue = 0;
    if (Array.isArray(booking.service)) {
        booking.service.forEach((s: any) => {
            if (typeof s === 'object' && s.price) {
                bookingValue += s.price;
            }
        });
    }
    return acc + bookingValue;
  }, 0);

  const netProfit = totalRevenue - totalExpenses;

  // Prepare Chart Data
  const chartDataMap = new Map<string, { date: string, revenue: number, expenses: number, projected: number }>();

  const initDate = (dateStr: string) => {
    if (!chartDataMap.has(dateStr)) {
      chartDataMap.set(dateStr, { date: dateStr, revenue: 0, expenses: 0, projected: 0 });
    }
  };

  orders.forEach((order: any) => {
    const dateStr = new Date(order.createdAt).toISOString().split('T')[0];
    initDate(dateStr);
    chartDataMap.get(dateStr)!.revenue += (order.total || 0);
  });

  expenses.forEach((expense: any) => {
    const dateStr = new Date(expense.date).toISOString().split('T')[0];
    initDate(dateStr);
    chartDataMap.get(dateStr)!.expenses += (expense.amount || 0);
  });

  bookings.forEach((booking: any) => {
    // Only include active bookings in projected revenue chart
    if (['pending', 'confirmed', 'checked-in'].includes(booking.status)) {
        const dateStr = new Date(booking.startTime).toISOString().split('T')[0];
        initDate(dateStr);
        let bookingValue = 0;
        if (Array.isArray(booking.service)) {
            booking.service.forEach((s: any) => {
                if (typeof s === 'object' && s.price) {
                    bookingValue += s.price;
                }
            });
        }
        chartDataMap.get(dateStr)!.projected += bookingValue;
    }
  });

  const chartData = Array.from(chartDataMap.values()).sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-playfair font-bold text-gray-800 dark:text-gray-100">Finance</h2>
          <p className="text-gray-500 dark:text-gray-400">Financial overview and reports</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
            <FinanceActions />
        </div>
      </div>

      <FinanceToolbar />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-white border-none shadow-sm">
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                        <TrendingUp size={20} />
                    </div>
                    <Badge variant="outline" className="text-green-600 bg-green-50 border-green-100">Actual</Badge>
                </div>
                <p className="text-sm text-gray-500 font-medium">Total Revenue</p>
                <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(totalRevenue, currency)}</h3>
            </CardContent>
        </Card>
        <Card className="bg-white border-none shadow-sm">
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                        <Calendar size={20} />
                    </div>
                    <Badge variant="outline" className="text-blue-600 bg-blue-50 border-blue-100">Projected</Badge>
                </div>
                <p className="text-sm text-gray-500 font-medium">Projected Revenue</p>
                <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(projectedRevenue, currency)}</h3>
                <p className="text-xs text-gray-400 mt-1">From pending bookings</p>
            </CardContent>
        </Card>
        <Card className="bg-white border-none shadow-sm">
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                        <TrendingDown size={20} />
                    </div>
                </div>
                <p className="text-sm text-gray-500 font-medium">Total Expenses</p>
                <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(totalExpenses, currency)}</h3>
            </CardContent>
        </Card>
        <Card className="bg-white border-none shadow-sm">
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                        <DollarSign size={20} />
                    </div>
                </div>
                <p className="text-sm text-gray-500 font-medium">Net Profit</p>
                <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(netProfit, currency)}</h3>
            </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader>
            <CardTitle>Revenue vs Expenses</CardTitle>
        </CardHeader>
        <CardContent>
            <FinanceChart data={chartData} />
        </CardContent>
      </Card>

      <Tabs defaultValue="orders" className="w-full">
        <TabsList className="bg-white border border-gray-100 p-1">
            <TabsTrigger value="orders">Recent Orders</TabsTrigger>
            <TabsTrigger value="bookings">Recent Bookings</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
        </TabsList>
        
        <TabsContent value="orders" className="mt-4">
            <Card className="border-none shadow-sm">
                <CardContent className="p-0">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Order ID</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Customer</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Date</th>
                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Amount</th>
                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Status</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                    {orders.map((order: any) => (
                        <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">#{order.id.slice(-6).toUpperCase()}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">{order.customer?.fullName || 'Guest'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-sm">
                            {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-gray-900">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: currency }).format(order.total)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                {order.status || 'Completed'}
                            </Badge>
                        </td>
                        </tr>
                    ))}
                    {orders.length === 0 && (
                        <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No orders found</td>
                        </tr>
                    )}
                    </tbody>
                </table>
                </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="bookings" className="mt-4">
            <Card className="border-none shadow-sm">
                <CardContent className="p-0">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Booking ID</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Customer</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Service</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Date & Time</th>
                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Est. Value</th>
                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Status</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                    {bookings.map((booking: any) => {
                        let bookingValue = 0;
                        if (Array.isArray(booking.service)) {
                            booking.service.forEach((s: any) => {
                                if (typeof s === 'object' && s.price) {
                                    bookingValue += s.price;
                                }
                            });
                        }
                        
                        return (
                            <tr key={booking.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">#{booking.id.slice(-6).toUpperCase()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-600">{booking.customer?.name || 'Guest'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                                    {Array.isArray(booking.service) 
                                        ? booking.service.map((s: any) => s.name).join(', ') 
                                        : 'Service'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-sm">
                                    {new Date(booking.startTime).toLocaleDateString('vi-VN')} {new Date(booking.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-gray-900">
                                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: currency }).format(bookingValue)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                    <Badge variant="outline" className={`
                                        ${booking.status === 'confirmed' ? 'bg-blue-50 text-blue-700 border-blue-200' : ''}
                                        ${booking.status === 'pending' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : ''}
                                        ${booking.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                                        ${booking.status === 'cancelled' ? 'bg-red-50 text-red-700 border-red-200' : ''}
                                    `}>
                                        {booking.status}
                                    </Badge>
                                </td>
                            </tr>
                        );
                    })}
                    {bookings.length === 0 && (
                        <tr>
                            <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No bookings found</td>
                        </tr>
                    )}
                    </tbody>
                </table>
                </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="expenses" className="mt-4">
            <Card className="border-none shadow-sm">
                <CardContent className="p-0">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Description</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Category</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Date</th>
                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Amount</th>
                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider font-montserrat">Approved By</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                    {expenses.map((expense: any) => (
                        <tr key={expense.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{expense.description}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                            <Badge variant="secondary">{expense.category}</Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-sm">
                            {new Date(expense.date).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right font-medium text-red-600">
                            -{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: currency }).format(expense.amount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500">
                            {expense.approvedBy?.name || '-'}
                        </td>
                        </tr>
                    ))}
                    {expenses.length === 0 && (
                        <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No expenses found</td>
                        </tr>
                    )}
                    </tbody>
                </table>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
