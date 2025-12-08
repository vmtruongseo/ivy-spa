'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { format } from 'date-fns';
import { DollarSign, User, CheckCircle, Clock, XCircle, MoreHorizontal, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const createFetcher = (token?: string) => async (url: string) => {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    };
    if (token) {
        headers['Authorization'] = `JWT ${token}`;
    }

    const res = await fetch(url, {
        headers,
        credentials: 'include',
    });

    if (!res.ok) {
        console.error(`Fetch error for ${url}: ${res.status} ${res.statusText}`);
        if (res.status === 403) {
            throw new Error('Access Denied (403). Please check your permissions.');
        }
        throw new Error(`Failed to fetch data: ${res.status}`);
    }
    return res.json();
};

interface CommissionListProps {
    staffId?: string;
    readOnly?: boolean;
}

export default function CommissionList({ staffId, readOnly = false }: CommissionListProps) {
    const { data: session } = useSession();
    const token = (session?.user as any)?.payloadToken;
    const fetcher = createFetcher(token);

    const [selectedStaff, setSelectedStaff] = useState<string>(staffId || 'all');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    
    // Fetch staff list for filter
    const { data: staffData } = useSWR(staffId ? null : '/api/staff?limit=100', fetcher);
    const staffList = staffData?.docs || (Array.isArray(staffData) ? staffData : []) || [];

    // Fetch commission records
    // If staffId is provided, we could filter on server side, but for now client side filter is fine for small data
    // Ideally: /api/commission-records?where[staff][equals]=${staffId}
    const endpoint = staffId 
        ? `/api/commission-records?where[staff][equals]=${staffId}&limit=100&sort=-createdAt&depth=1`
        : '/api/commission-records?limit=100&sort=-createdAt&depth=1';
        
    const { data: commissionData, mutate } = useSWR(endpoint, fetcher);
    const commissions = commissionData?.docs || [];

    const filteredCommissions = commissions.filter((c: any) => {
        const matchStaff = staffId ? true : (selectedStaff === 'all' || (c.staff?.id === selectedStaff || c.staff === selectedStaff));
        const matchStatus = statusFilter === 'all' || c.status === statusFilter;
        return matchStaff && matchStatus;
    });

    const totalCommission = filteredCommissions.reduce((sum: number, c: any) => sum + c.amount, 0);
    const pendingCommission = filteredCommissions
        .filter((c: any) => c.status === 'pending')
        .reduce((sum: number, c: any) => sum + c.amount, 0);

    const handleApprove = async (id: string) => {
        try {
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `JWT ${token}`;

            const res = await fetch(`/api/commission-records/${id}`, {
                method: 'PATCH',
                headers,
                body: JSON.stringify({ status: 'approved' }),
            });
            if (!res.ok) throw new Error('Failed to approve');
            toast.success('Commission approved');
            mutate();
        } catch (error) {
            toast.error('Error approving commission');
        }
    };

    const handleApproveAll = async () => {
        const pendingIds = filteredCommissions
            .filter((c: any) => c.status === 'pending')
            .map((c: any) => c.id);
        
        if (pendingIds.length === 0) return;
        if (!confirm(`Approve ${pendingIds.length} pending commissions?`)) return;

        try {
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `JWT ${token}`;

            // In a real app, use a bulk update endpoint
            await Promise.all(pendingIds.map((id: string) => 
                fetch(`/api/commission-records/${id}`, {
                    method: 'PATCH',
                    headers,
                    body: JSON.stringify({ status: 'approved' }),
                })
            ));
            toast.success('All pending commissions approved');
            mutate();
        } catch (error) {
            toast.error('Error approving commissions');
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'approved': return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Approved</Badge>;
            case 'paid': return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Paid</Badge>;
            case 'voided': return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Voided</Badge>;
            default: return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
        }
    };

    const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-white border-gray-200 shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Total Commission</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-gray-900">{formatCurrency(totalCommission)}</div>
                    </CardContent>
                </Card>
                <Card className="bg-white border-gray-200 shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Pending Approval</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-yellow-600">{formatCurrency(pendingCommission)}</div>
                    </CardContent>
                </Card>
                {!readOnly && (
                    <Card className="bg-white border-gray-200 shadow-sm flex items-center justify-center">
                        <Button onClick={handleApproveAll} disabled={pendingCommission === 0} className="bg-[#0ABAB5] hover:bg-[#099995] text-white">
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Approve All Pending
                        </Button>
                    </Card>
                )}
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
                {!staffId && (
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
                )}
                <div className="w-full md:w-[200px]">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="bg-white">
                            <Clock className="w-4 h-4 mr-2 text-gray-500" />
                            <SelectValue placeholder="Filter by Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="approved">Approved</SelectItem>
                            <SelectItem value="paid">Paid</SelectItem>
                            <SelectItem value="voided">Voided</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
                            <tr>
                                <th className="p-4 whitespace-nowrap">Date</th>
                                <th className="p-4 whitespace-nowrap">Staff</th>
                                <th className="p-4 whitespace-nowrap">Type</th>
                                <th className="p-4 whitespace-nowrap text-right">Sale Value</th>
                                <th className="p-4 whitespace-nowrap text-right">Rate</th>
                                <th className="p-4 whitespace-nowrap text-right">Commission</th>
                                <th className="p-4 whitespace-nowrap text-center">Status</th>
                                {!readOnly && <th className="p-4 whitespace-nowrap text-right">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredCommissions.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="p-12 text-center text-gray-400">
                                        No records found
                                    </td>
                                </tr>
                            ) : (
                                filteredCommissions.map((c: any) => (
                                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 text-gray-600 whitespace-nowrap">
                                            {format(new Date(c.createdAt), 'MMM d, yyyy')}
                                        </td>
                                        <td className="p-4 font-medium text-gray-900">
                                            {c.staff?.name || 'Unknown'}
                                        </td>
                                        <td className="p-4 text-gray-600 capitalize">
                                            {c.type?.replace('_', ' ')}
                                        </td>
                                        <td className="p-4 text-right text-gray-600">
                                            {formatCurrency(c.saleValue)}
                                        </td>
                                        <td className="p-4 text-right text-gray-600">
                                            {c.rateUsed}%
                                        </td>
                                        <td className="p-4 text-right font-medium text-[#0ABAB5]">
                                            {formatCurrency(c.amount)}
                                        </td>
                                        <td className="p-4 text-center">
                                            {getStatusBadge(c.status)}
                                        </td>
                                        {!readOnly && (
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
                                                        {c.status === 'pending' && (
                                                            <DropdownMenuItem onClick={() => handleApprove(c.id)} className="text-green-600 cursor-pointer">
                                                                <CheckCircle className="mr-2 h-4 w-4" />
                                                                Approve
                                                            </DropdownMenuItem>
                                                        )}
                                                        <DropdownMenuItem onClick={() => window.open(`/admin/collections/commission-records/${c.id}`, '_blank')} className="cursor-pointer">
                                                            <FileText className="mr-2 h-4 w-4" />
                                                            Full Edit (CMS)
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </td>
                                        )}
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
