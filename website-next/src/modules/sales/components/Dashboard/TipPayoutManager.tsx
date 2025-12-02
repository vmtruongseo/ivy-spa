'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { format } from 'date-fns';
import { DollarSign, User, CheckCircle, Clock, CreditCard, Banknote } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';

const createFetcher = (token?: string) => async (url: string) => {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    };
    if (token) {
        headers['Authorization'] = `JWT ${token}`;
    }

    const res = await fetch(url, {
        credentials: 'include', // Send cookies (payload-token)
        headers,
    });
    if (!res.ok) {
        console.error(`Error fetching ${url}:`, res.status, res.statusText);
        throw new Error(`Failed to fetch data: ${res.status}`);
    }
    return res.json();
};

interface TipPayoutManagerProps {
    staffId?: string;
    readOnly?: boolean;
}

export default function TipPayoutManager({ staffId, readOnly = false }: TipPayoutManagerProps) {
    const { data: session } = useSession();
    const token = (session?.user as any)?.payloadToken;
    const fetcher = createFetcher(token);

    const [selectedStaff, setSelectedStaff] = useState<string>(staffId || 'all');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    
    // Helper to safely get staff name from localized field
    const getStaffName = (staff: any) => {
        if (!staff) return 'Unknown';
        // If staff is just an ID string (not populated)
        if (typeof staff === 'string') return 'Unknown'; 
        
        const name = staff.name;
        // Handle localized object { en: "Name", vi: "Tên" }
        if (typeof name === 'object' && name !== null) {
            return name.en || name.vi || 'Unknown';
        }
        // Handle string
        return name || 'Unknown';
    };

    // Fetch staff list for filter
    const { data: staffData } = useSWR(token && !staffId ? '/api/staff?limit=100' : null, fetcher);
    const staffList = staffData?.docs || (Array.isArray(staffData) ? staffData : []) || [];

    // Fetch tip records
    const endpoint = staffId
        ? `/api/tip-records?where[staff][equals]=${staffId}&limit=100&sort=-createdAt&depth=1`
        : '/api/tip-records?limit=100&sort=-createdAt&depth=1';

    const { data: tipData, mutate } = useSWR(token ? endpoint : null, fetcher);
    const tips = tipData?.docs || [];

    const filteredTips = tips.filter((t: any) => {
        // Handle staff array (tips can be shared)
        const staffIds = Array.isArray(t.staff) 
            ? t.staff.map((s: any) => typeof s === 'string' ? s : s.id)
            : [typeof t.staff === 'string' ? t.staff : t.staff?.id];
            
        const matchStaff = staffId ? true : (selectedStaff === 'all' || staffIds.includes(selectedStaff));
        const matchStatus = statusFilter === 'all' || t.payoutStatus === statusFilter;
        return matchStaff && matchStatus;
    });

    const totalHeld = filteredTips
        .filter((t: any) => t.payoutStatus === 'held_by_spa')
        .reduce((sum: number, t: any) => sum + t.amount, 0);

    const handlePayout = async (id: string) => {
        try {
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `JWT ${token}`;

            const res = await fetch(`/api/tip-records/${id}`, {
                method: 'PATCH',
                credentials: 'include',
                headers,
                body: JSON.stringify({ 
                    payoutStatus: 'paid_out',
                    payoutDate: new Date().toISOString()
                }),
            });
            if (!res.ok) throw new Error('Failed to payout');
            toast.success('Tip marked as paid');
            mutate();
        } catch (error) {
            toast.error('Error processing payout');
        }
    };

    const handlePayoutAll = async () => {
        const heldIds = filteredTips
            .filter((t: any) => t.payoutStatus === 'held_by_spa')
            .map((t: any) => t.id);
        
        if (heldIds.length === 0) return;
        if (!confirm(`Mark ${heldIds.length} tips as paid ($${totalHeld.toFixed(2)})?`)) return;

        try {
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `JWT ${token}`;

            await Promise.all(heldIds.map((id: string) => 
                fetch(`/api/tip-records/${id}`, {
                    method: 'PATCH',
                    credentials: 'include',
                    headers,
                    body: JSON.stringify({ 
                        payoutStatus: 'paid_out',
                        payoutDate: new Date().toISOString()
                    }),
                })
            ));
            toast.success('All selected tips marked as paid');
            mutate();
        } catch (error) {
            toast.error('Error processing payouts');
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'paid_out': return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Paid Out</Badge>;
            case 'held_by_spa': return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Held by Spa</Badge>;
            case 'kept_by_staff': return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Kept by Staff</Badge>;
            default: return <Badge>{status}</Badge>;
        }
    };

    const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-white border-gray-200 shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-500">Funds Held by Spa</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">{formatCurrency(totalHeld)}</div>
                        <p className="text-xs text-gray-500 mt-1">Digital tips waiting for payout</p>
                    </CardContent>
                </Card>
                {!readOnly && (
                    <Card className="bg-white border-gray-200 shadow-sm flex items-center justify-center col-span-2 md:col-span-1">
                        <Button onClick={handlePayoutAll} disabled={totalHeld === 0} className="bg-[#0ABAB5] hover:bg-[#099995] text-white w-full md:w-auto">
                            <Banknote className="w-4 h-4 mr-2" />
                            Payout All Held Tips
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
                                    <SelectItem key={staff.id} value={staff.id}>{getStaffName(staff)}</SelectItem>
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
                            <SelectItem value="held_by_spa">Held by Spa (Digital)</SelectItem>
                            <SelectItem value="kept_by_staff">Kept by Staff (Cash)</SelectItem>
                            <SelectItem value="paid_out">Paid Out</SelectItem>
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
                                <th className="p-4 whitespace-nowrap">Method</th>
                                <th className="p-4 whitespace-nowrap text-right">Amount</th>
                                <th className="p-4 whitespace-nowrap text-center">Status</th>
                                {!readOnly && <th className="p-4 whitespace-nowrap text-right">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredTips.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-12 text-center text-gray-400">
                                        No records found
                                    </td>
                                </tr>
                            ) : (
                                filteredTips.map((t: any) => (
                                    <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 text-gray-600 whitespace-nowrap">
                                            {format(new Date(t.createdAt), 'MMM d, yyyy HH:mm')}
                                        </td>
                                        <td className="p-4 font-medium text-gray-900">
                                            {Array.isArray(t.staff) 
                                                ? t.staff.map((s: any) => getStaffName(s)).join(', ')
                                                : getStaffName(t.staff)
                                            }
                                        </td>
                                        <td className="p-4 text-gray-600 flex items-center gap-2">
                                            {t.method === 'digital' ? <CreditCard className="w-4 h-4" /> : <Banknote className="w-4 h-4" />}
                                            <span className="capitalize">{t.method}</span>
                                        </td>
                                        <td className="p-4 text-right font-medium text-[#0ABAB5]">
                                            {formatCurrency(t.amount)}
                                        </td>
                                        <td className="p-4 text-center">
                                            {getStatusBadge(t.payoutStatus)}
                                        </td>
                                        {!readOnly && (
                                            <td className="p-4 text-right">
                                                {t.payoutStatus === 'held_by_spa' && (
                                                    <Button 
                                                        size="sm" 
                                                        variant="ghost" 
                                                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                                        onClick={() => handlePayout(t.id)}
                                                    >
                                                        Mark Paid
                                                    </Button>
                                                )}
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
