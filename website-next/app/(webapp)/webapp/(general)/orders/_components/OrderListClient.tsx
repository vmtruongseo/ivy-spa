'use client'

import React from 'react';
import { Order } from '@/payload-types';
import { Button } from "@/components/ui/button";
import { Plus, MoreHorizontal, Eye, FileText, Ban, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from 'next/link';
import SearchInput from "@/components/admin/SearchInput";
import Pagination from "@/components/admin/Pagination";
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { format } from 'date-fns';

interface OrderListClientProps {
  data: Order[];
  totalPages: number;
  currentPage: number;
  permissions: {
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
  };
}

export default function OrderListClient({ 
  data, 
  totalPages, 
  currentPage,
  permissions 
}: OrderListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const handleStatusChange = (status: string) => {
    const params = new URLSearchParams(searchParams);
    if (status && status !== 'all') {
      params.set('status', status);
    } else {
      params.delete('status');
    }
    params.set('page', '1'); // Reset to page 1
    router.push(`${pathname}?${params.toString()}`);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Completed</Badge>;
      case 'processing': return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">Processing</Badge>;
      case 'cancelled': return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Cancelled</Badge>;
      default: return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex gap-2 flex-1 w-full max-w-2xl">
          <SearchInput placeholder="Search orders (ID, Customer)..." />
          
          <Select 
            defaultValue={searchParams.get('status') || 'all'} 
            onValueChange={handleStatusChange}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex gap-2 items-center">
          {permissions.canCreate && (
            <Button size="sm" className="gap-2 bg-ivy-primary hover:bg-ivy-primary/90 text-white" onClick={() => router.push('/admin/collections/orders/create')}>
              <Plus size={16} />
              <span className="hidden sm:inline">Create Order</span>
            </Button>
          )}
        </div>
      </div>

      {/* Data Display */}
      <div className="flex-1 overflow-auto border rounded-lg bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center h-32 text-gray-500">
                  No orders found.
                </TableCell>
              </TableRow>
            ) : (
              data.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs font-medium">
                    #{order.id.substring(0, 8).toUpperCase()}
                  </TableCell>
                  <TableCell>
                    {format(new Date(order.createdAt), 'dd/MM/yyyy HH:mm')}
                  </TableCell>
                  <TableCell>
                    {order.customer && typeof order.customer === 'object' ? (
                      <div className="flex flex-col">
                        <span className="font-medium">{order.customer.fullName || 'Guest'}</span>
                        <span className="text-xs text-gray-500">{order.customer.phone}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400">Guest</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(order.status || 'pending')}
                  </TableCell>
                  <TableCell className="text-right font-bold">
                    {formatPrice(order.total || 0)}
                  </TableCell>
                  <TableCell className="text-right">
                    <OrderActions id={order.id} permissions={permissions} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Pagination */}
      <div className="mt-auto pt-4 border-t">
        <Pagination totalPages={totalPages} currentPage={currentPage} />
      </div>
    </div>
  );
}

function OrderActions({ id, permissions }: { id: string, permissions: any }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0 rounded-full hover:bg-gray-100">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <Link href={`/webapp/orders/${id}`} className="flex items-center cursor-pointer">
            <Eye className="mr-2 h-4 w-4" /> View Details
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          {/* TODO: Implement Invoice View */}
          <Link href="#" className="flex items-center cursor-pointer text-gray-400 pointer-events-none">
            <FileText className="mr-2 h-4 w-4" /> Invoice (Coming Soon)
          </Link>
        </DropdownMenuItem>
        {permissions.canUpdate && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-green-600 cursor-pointer">
              <CheckCircle className="mr-2 h-4 w-4" /> Mark Completed
            </DropdownMenuItem>
            <DropdownMenuItem className="text-red-600 cursor-pointer">
              <Ban className="mr-2 h-4 w-4" /> Cancel Order
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
