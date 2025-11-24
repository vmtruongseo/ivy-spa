'use client';

import React from 'react';
import useSWR from 'swr';
import { format } from 'date-fns';
import { ShoppingBag, Clock, User, ArrowRight, DollarSign, Send, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface OrderItem {
    type: 'service' | 'product';
    service?: { name: string } | string;
    product?: { name: string } | string;
    quantity: number;
    price: number;
}

interface Order {
    id: string;
    createdAt: string;
    status: 'pending' | 'processing' | 'completed' | 'cancelled';
    customerInfo: {
        fullName: string;
        phone: string;
    };
    items: OrderItem[];
    total: number;
    booking?: {
        status: string;
    };
}

interface POSOrderListProps {
    onResume: (order: Order) => void;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function POSOrderList({ onResume }: POSOrderListProps) {
    const [statusFilter, setStatusFilter] = React.useState<'pending' | 'completed'>('pending');

    const { data: orders, error, isLoading, mutate } = useSWR<Order[]>(
        `/api/orders?status=${statusFilter}`,
        fetcher
    );

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(amount);
    };

    const getItemSummary = (items: OrderItem[]) => {
        const count = items.reduce((acc, item) => acc + item.quantity, 0);
        const firstItemName = items[0]?.service 
            ? (typeof items[0].service === 'string' ? 'Service' : items[0].service.name)
            : items[0]?.product
                ? (typeof items[0].product === 'string' ? 'Product' : items[0].product.name)
                : 'Item';
        
        if (count === 1) return firstItemName;
        return `${firstItemName} + ${count - 1} more`;
    };

    const handleSendAftercare = async (e: React.MouseEvent, order: Order) => {
        e.stopPropagation();
        toast.promise(
            new Promise(resolve => setTimeout(resolve, 1000)),
            {
                loading: 'Sending aftercare guide...',
                success: `Sent to ${order.customerInfo.fullName}`,
                error: 'Failed to send'
            }
        );
    };

    return (
        <div className="h-full flex flex-col">
            <div className="p-4 border-b border-gray-100 flex flex-col gap-3 bg-white sticky top-0 z-10">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5 text-[#0ABAB5]" />
                        Orders
                    </h2>
                    <Button variant="outline" size="sm" onClick={() => mutate()}>
                        Refresh
                    </Button>
                </div>
                <div className="flex p-1 bg-gray-100 rounded-lg">
                    <button
                        className={cn(
                            "flex-1 py-1.5 text-sm font-medium rounded-md transition-all",
                            statusFilter === 'pending' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
                        )}
                        onClick={() => setStatusFilter('pending')}
                    >
                        Held (Pending)
                    </button>
                    <button
                        className={cn(
                            "flex-1 py-1.5 text-sm font-medium rounded-md transition-all",
                            statusFilter === 'completed' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
                        )}
                        onClick={() => setStatusFilter('completed')}
                    >
                        History (Completed)
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {isLoading ? (
                    <div className="p-8 text-center text-gray-500">Loading orders...</div>
                ) : !orders || orders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                        <ShoppingBag className="w-12 h-12 mb-4 opacity-20" />
                        <p>No {statusFilter} orders found.</p>
                    </div>
                ) : (
                    orders.map((order) => (
                        <div 
                            key={order.id}
                            className="bg-white rounded-xl border border-gray-100 p-4 transition-all hover:shadow-md cursor-pointer group"
                            onClick={() => statusFilter === 'pending' && onResume(order)}
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        "w-10 h-10 rounded-full flex items-center justify-center",
                                        statusFilter === 'pending' ? "bg-orange-100 text-orange-500" : "bg-green-100 text-green-500"
                                    )}>
                                        {statusFilter === 'pending' ? <Clock className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-gray-900">{order.customerInfo.fullName}</h4>
                                        <p className="text-xs text-gray-500">{order.customerInfo.phone}</p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <Badge variant="outline" className={cn(
                                        statusFilter === 'pending' ? "bg-yellow-50 text-yellow-700 border-yellow-200" : "bg-green-50 text-green-700 border-green-200"
                                    )}>
                                        {order.status}
                                    </Badge>
                                    {statusFilter === 'pending' && order.booking?.status === 'completed' && (
                                        <Badge className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100">
                                            Service Done
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">{getItemSummary(order.items)}</span>
                                    <span className="font-medium">{formatCurrency(order.total)}</span>
                                </div>
                                <div className="text-xs text-gray-400">
                                    {format(new Date(order.createdAt), 'MMM d, HH:mm')}
                                </div>
                            </div>

                            {statusFilter === 'pending' ? (
                                <Button 
                                    className="w-full bg-white border border-[#0ABAB5] text-[#0ABAB5] hover:bg-[#0ABAB5] hover:text-white group-hover:bg-[#0ABAB5] group-hover:text-white transition-colors"
                                >
                                    Resume Order <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            ) : (
                                <Button 
                                    variant="outline"
                                    className="w-full gap-2 hover:bg-ivy-primary hover:text-white hover:border-ivy-primary"
                                    onClick={(e) => handleSendAftercare(e, order)}
                                >
                                    <Send className="w-4 h-4" />
                                    Send Aftercare
                                </Button>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
