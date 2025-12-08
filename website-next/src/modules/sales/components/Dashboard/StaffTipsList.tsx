'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { format } from 'date-fns';
import { DollarSign, User, Calendar, MoreHorizontal, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function StaffTipsList() {
    const [selectedStaff, setSelectedStaff] = useState<string>('all');
    
    // Fetch staff list for filter
    const { data: staffData } = useSWR('/api/staff?limit=100', fetcher);
    const staffList = staffData?.docs || (Array.isArray(staffData) ? staffData : []) || [];

    // Fetch orders with tips
    const { data: ordersData } = useSWR('/api/orders?limit=100&sort=-createdAt', fetcher);
    const orders = ordersData?.docs || [];

    const tips = orders.flatMap((order: any) => {
        if (!order.tips || !Array.isArray(order.tips)) return [];
        return order.tips.map((tip: any) => ({
            id: `${order.id}-${tip.staff.id || tip.staff}`,
            date: order.createdAt,
            customer: order.customerInfo?.fullName || 'Walk-in',
            staffId: typeof tip.staff === 'string' ? tip.staff : tip.staff.id,
            staffName: typeof tip.staff === 'string' ? 'Unknown' : tip.staff.name,
            amount: tip.amount,
            orderId: order.id
        }));
    });

    const filteredTips = selectedStaff === 'all' 
        ? tips 
        : tips.filter((t: any) => t.staffId === selectedStaff);

    const totalTips = filteredTips.reduce((sum: number, t: any) => sum + t.amount, 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <Card className="w-full md:w-1/3 bg-[#0ABAB5]/10 border-[#0ABAB5]/20 shadow-none">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-[#0ABAB5] flex items-center gap-2">
                            <DollarSign className="w-4 h-4" />
                            Total Tips Collected
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-[#0ABAB5] font-montserrat">${totalTips.toFixed(2)}</div>
                    </CardContent>
                </Card>

                <div className="w-full md:w-[250px]">
                    <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                        <SelectTrigger className="bg-white">
                            <User className="w-4 h-4 mr-2 text-gray-500" />
                            <SelectValue placeholder="Filter by Staff" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Staff</SelectItem>
                            {staffList.map((staff: any) => (
                                <SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
                            <tr>
                                <th className="p-4 whitespace-nowrap">Date</th>
                                <th className="p-4 whitespace-nowrap">Staff Member</th>
                                <th className="p-4 whitespace-nowrap">Customer</th>
                                <th className="p-4 whitespace-nowrap text-right">Tip Amount</th>
                                <th className="p-4 whitespace-nowrap text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredTips.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="p-12 text-center text-gray-400">
                                        <div className="flex flex-col items-center gap-2">
                                            <DollarSign className="w-8 h-8 opacity-20" />
                                            <p>No tips found for this selection</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredTips.map((tip: any) => (
                                    <tr key={tip.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 text-gray-600 whitespace-nowrap">
                                            {format(new Date(tip.date), 'MMM d, yyyy HH:mm')}
                                        </td>
                                        <td className="p-4 font-medium text-gray-900">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs text-gray-500">
                                                    {tip.staffName.charAt(0)}
                                                </div>
                                                {tip.staffName}
                                            </div>
                                        </td>
                                        <td className="p-4 text-gray-600">
                                            {tip.customer}
                                        </td>
                                        <td className="p-4 text-right font-bold text-[#0ABAB5] font-montserrat">
                                            +${tip.amount.toFixed(2)}
                                        </td>
                                        <td className="p-4 text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                        <span className="sr-only">Open menu</span>
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    <DropdownMenuItem onClick={() => window.open(`/admin/collections/orders/${tip.orderId}`, '_blank')} className="cursor-pointer">
                                                        <FileText className="mr-2 h-4 w-4" />
                                                        Full Edit Order (CMS)
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
