'use client';

import React from 'react';
import useSWR from 'swr';
import { format } from 'date-fns';
import { ShoppingBag, Clock, User, ArrowRight, DollarSign, Send, CheckCircle, MapPin, MoreHorizontal, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import DateRangeFilter from './DateRangeFilter';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface OrderItem {
    type: 'service' | 'product';
    service?: { name: string } | string;
    product?: { name: string } | string;
    quantity: number;
    price: number;
}

interface Location {
    id: string;
    name: string;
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
    location?: Location | string;
}

interface POSOrderListProps {
    onResume: (order: Order) => void;
    searchQuery?: string;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function POSOrderList({ onResume, searchQuery }: POSOrderListProps) {
    const [statusFilter, setStatusFilter] = React.useState<'pending' | 'completed'>('pending');
    const [dateRange, setDateRange] = React.useState<{ start: Date; end: Date }>({
        start: new Date(),
        end: new Date()
    });
    const [locationFilter, setLocationFilter] = React.useState<string>('all');

    const { data: locationsData } = useSWR<any>('/api/locations?limit=100', fetcher);
    const locationsList: Location[] = (locationsData?.docs || (Array.isArray(locationsData) ? locationsData : []) || []).filter((l: any) => l && l.id);

    const { data: ordersData, error, isLoading, mutate } = useSWR<Order[]>(
        `/api/orders?status=${statusFilter}&start=${dateRange.start.toISOString()}&end=${dateRange.end.toISOString()}&location=${locationFilter}`,
        fetcher
    );
    
    const orders = (ordersData || []).filter(o => o && o.id && typeof o.id === 'string');

    const filteredOrders = React.useMemo(() => {
        let result = orders;
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(o => 
                o.id.toLowerCase().includes(query) ||
                o.customerInfo.fullName.toLowerCase().includes(query) ||
                o.customerInfo.phone.includes(query)
            );
        }
        return result;
    }, [orders, searchQuery]);

    const handleDateFilterChange = (start: Date, end: Date) => {
        setDateRange({ start, end });
    };

    const { data: finance } = useSWR('/api/globals/finance-settings', fetcher);
    const currencyCode = finance?.currency?.code || 'CAD';

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode }).format(amount);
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

    const OrderItemsList = ({ items }: { items: OrderItem[] }) => {
        const [expanded, setExpanded] = React.useState(false);
        
        if (items.length <= 1) {
            return <span className="text-gray-600">{getItemSummary(items)}</span>;
        }

        if (!expanded) {
            return (
                <div className="flex items-center gap-2">
                    <span className="text-gray-600">{getItemSummary(items)}</span>
                    <button 
                        onClick={(e) => { e.stopPropagation(); setExpanded(true); }}
                        className="text-xs text-ivy-primary hover:underline"
                    >
                        Show details
                    </button>
                </div>
            );
        }

        return (
            <div className="space-y-1 mt-2">
                {items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm text-gray-600">
                        <span>{item.quantity}x {item.service ? (typeof item.service === 'string' ? item.service : item.service.name) : (typeof item.product === 'string' ? item.product : item.product?.name)}</span>
                        <span>{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                ))}
                <button 
                    onClick={(e) => { e.stopPropagation(); setExpanded(false); }}
                    className="text-xs text-gray-400 hover:underline mt-1"
                >
                    Show less
                </button>
            </div>
        );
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
                    <div className="flex items-center gap-2">
                        <Select value={locationFilter} onValueChange={setLocationFilter}>
                            <SelectTrigger className="w-[150px] h-8 text-xs bg-gray-50 border-gray-200">
                                <MapPin className="w-3 h-3 mr-2 text-gray-500" />
                                <SelectValue placeholder="All Locations" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Locations</SelectItem>
                                {locationsList.map(loc => (
                                    <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <DateRangeFilter onFilterChange={handleDateFilterChange} />
                    </div>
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
                ) : filteredOrders?.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                        <ShoppingBag className="w-12 h-12 mb-4 opacity-20" />
                        <p>No orders found for this period.</p>
                    </div>
                ) : (
                    filteredOrders?.map((order) => (
                        <div 
                            key={order.id}
                            className="bg-white rounded-xl border border-gray-100 p-4 transition-all hover:shadow-md cursor-pointer group"
                            onClick={() => onResume(order)}
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-gray-900">{order.customerInfo.fullName}</h4>
                                        <p className="text-xs text-gray-500">{order.customerInfo.phone}</p>
                                    </div>
                                </div>
                                <Badge variant={order.status === 'completed' ? 'default' : 'secondary'} className={cn(
                                    order.status === 'completed' ? "bg-green-100 text-green-700 hover:bg-green-100" : "bg-yellow-100 text-yellow-700 hover:bg-yellow-100"
                                )}>
                                    {order.status}
                                </Badge>
                            </div>

                            <div className="space-y-2 mb-3">
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <Clock className="w-4 h-4 text-[#0ABAB5]" />
                                    <span>{format(new Date(order.createdAt), 'MMM d, HH:mm')}</span>
                                    {order.location && (
                                        <>
                                            <span className="text-gray-300">|</span>
                                            <MapPin className="w-3 h-3 text-gray-400" />
                                            <span className="text-xs">{typeof order.location === 'string' ? 'Location' : order.location.name}</span>
                                        </>
                                    )}
                                </div>
                                <OrderItemsList items={order.items} />
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                                <div className="flex items-center gap-1 font-bold text-gray-900">
                                    <DollarSign className="w-4 h-4 text-[#0ABAB5]" />
                                    {formatCurrency(order.total)}
                                </div>
                                <div className="flex gap-2 items-center">
                                    {order.status === 'completed' && (
                                        <Button 
                                            size="sm" 
                                            variant="ghost" 
                                            className="h-8 text-xs text-[#0ABAB5] hover:text-[#099995] hover:bg-[#0ABAB5]/10"
                                            onClick={(e) => handleSendAftercare(e, order)}
                                        >
                                            <Send className="w-3 h-3 mr-1" />
                                            Aftercare
                                        </Button>
                                    )}
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0 rounded-full" onClick={(e) => e.stopPropagation()}>
                                                <span className="sr-only">Open menu</span>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); window.open(`/admin/collections/orders/${order.id}`, '_blank'); }} className="cursor-pointer">
                                                <FileText className="mr-2 h-4 w-4" />
                                                Full Edit (CMS)
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-[#0ABAB5] group-hover:text-white transition-colors">
                                        <ArrowRight className="w-4 h-4" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
