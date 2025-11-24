'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { format } from 'date-fns';
import { Calendar, DollarSign, ShoppingBag, Users, Download, BarChart2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { cn } from '@/lib/utils';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const COLORS = ['#0ABAB5', '#FF8042', '#FFBB28', '#0088FE'];

export default function DailyReportView() {
    const [date, setDate] = useState<Date>(new Date());

    const { data, isLoading, error } = useSWR(
        `/api/reports/daily?date=${format(date, 'yyyy-MM-dd')}`,
        fetcher
    );

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.value) {
            setDate(new Date(e.target.value));
        }
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
    };

    const handleExport = () => {
        if (!data) return;
        
        // Simple CSV Export
        const headers = ['Metric', 'Value'];
        const rows = [
            ['Date', format(date, 'yyyy-MM-dd')],
            ['Total Revenue', data.summary.totalRevenue],
            ['Total Orders', data.summary.totalOrders],
            ['Total Bookings', data.summary.totalBookings],
            ['Items Sold', data.summary.itemsSold],
            ['', ''],
            ['Staff Name', 'Bookings', 'Revenue'],
            ...data.staffPerformance.map((s: any) => [s.name, s.bookings, s.revenue])
        ];

        const csvContent = "data:text/csv;charset=utf-8," 
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `daily_report_${format(date, 'yyyy-MM-dd')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (isLoading) return <div className="p-8 text-center">Loading report...</div>;
    if (error) return <div className="p-8 text-center text-red-500">Failed to load report</div>;

    const paymentData = Object.entries(data.revenueByMethod).map(([name, value]) => ({ name, value }));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input 
                            type="date" 
                            className="pl-10 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-ivy-primary"
                            value={format(date, 'yyyy-MM-dd')}
                            onChange={handleDateChange}
                        />
                    </div>
                </div>
                <Button onClick={handleExport} variant="outline" className="gap-2">
                    <Download className="w-4 h-4" />
                    Export CSV
                </Button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-ivy-primary">{formatCurrency(data.summary.totalRevenue)}</div>
                        <p className="text-xs text-muted-foreground">For {format(date, 'dd/MM/yyyy')}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                        <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data.summary.totalOrders}</div>
                        <p className="text-xs text-muted-foreground">{data.summary.itemsSold} items sold</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Bookings</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data.summary.totalBookings}</div>
                        <p className="text-xs text-muted-foreground">Services performed</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg. Order Value</CardTitle>
                        <BarChart2 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {data.summary.totalOrders > 0 
                                ? formatCurrency(data.summary.totalRevenue / data.summary.totalOrders) 
                                : formatCurrency(0)}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Staff Performance Chart */}
                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>Staff Performance (Revenue)</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.staffPerformance}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip formatter={(value) => formatCurrency(value as number)} />
                                <Bar dataKey="revenue" fill="#0ABAB5" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Payment Methods Chart */}
                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>Revenue by Payment Method</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={paymentData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }: { name?: string, percent?: number }) => `${name || ''} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {paymentData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => formatCurrency(value as number)} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Staff Details Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Staff Details</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3">Staff Name</th>
                                    <th className="px-6 py-3">Bookings</th>
                                    <th className="px-6 py-3">Revenue Generated</th>
                                    <th className="px-6 py-3">Services Performed</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.staffPerformance.map((staff: any, index: number) => (
                                    <tr key={index} className="bg-white border-b hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-900">{staff.name}</td>
                                        <td className="px-6 py-4">{staff.bookings}</td>
                                        <td className="px-6 py-4 text-ivy-primary font-medium">{formatCurrency(staff.revenue)}</td>
                                        <td className="px-6 py-4 text-gray-500 max-w-xs truncate">
                                            {staff.services.join(', ')}
                                        </td>
                                    </tr>
                                ))}
                                {data.staffPerformance.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                                            No staff activity recorded for this date.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
