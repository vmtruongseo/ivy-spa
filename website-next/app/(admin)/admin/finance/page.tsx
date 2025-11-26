import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, TrendingUp, TrendingDown, FileText, Download } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata = {
  title: 'Finance & Reports | IVY Admin',
};

export default async function FinancePage() {
  const payload = await getPayloadClient();
  
  // Fetch recent orders for revenue
  const { docs: orders } = await payload.find({
    collection: 'orders',
    limit: 50,
    sort: '-createdAt',
    depth: 1,
  });

  // Fetch expenses
  const { docs: expenses } = await payload.find({
    collection: 'expenses',
    limit: 50,
    sort: '-date',
    depth: 1,
  });

  // Calculate totals (mock calculation for demo)
  const totalRevenue = orders.reduce((acc, order: any) => acc + (order.total || 0), 0);
  const totalExpenses = expenses.reduce((acc, expense: any) => acc + (expense.amount || 0), 0);
  const netProfit = totalRevenue - totalExpenses;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-playfair font-bold text-gray-800">Finance</h2>
          <p className="text-gray-500">Financial overview and reports</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
                <Download size={18} />
                Export Report
            </Button>
            <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2">
                <DollarSign size={18} />
                Record Expense
            </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white border-none shadow-sm">
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                        <TrendingUp size={20} />
                    </div>
                    <Badge variant="outline" className="text-green-600 bg-green-50 border-green-100">+12.5%</Badge>
                </div>
                <p className="text-sm text-gray-500 font-medium">Total Revenue</p>
                <h3 className="text-2xl font-bold text-gray-900">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalRevenue)}</h3>
            </CardContent>
        </Card>
        <Card className="bg-white border-none shadow-sm">
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                        <TrendingDown size={20} />
                    </div>
                    <Badge variant="outline" className="text-red-600 bg-red-50 border-red-100">+4.2%</Badge>
                </div>
                <p className="text-sm text-gray-500 font-medium">Total Expenses</p>
                <h3 className="text-2xl font-bold text-gray-900">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalExpenses)}</h3>
            </CardContent>
        </Card>
        <Card className="bg-white border-none shadow-sm">
            <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                        <DollarSign size={20} />
                    </div>
                </div>
                <p className="text-sm text-gray-500 font-medium">Net Profit</p>
                <h3 className="text-2xl font-bold text-gray-900">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(netProfit)}</h3>
            </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="orders" className="w-full">
        <TabsList className="bg-white border border-gray-100 p-1">
            <TabsTrigger value="orders">Recent Orders</TabsTrigger>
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
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                {order.status || 'Completed'}
                            </Badge>
                        </td>
                        </tr>
                    ))}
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
                            -{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(expense.amount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500">
                            {expense.approvedBy?.name || '-'}
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
