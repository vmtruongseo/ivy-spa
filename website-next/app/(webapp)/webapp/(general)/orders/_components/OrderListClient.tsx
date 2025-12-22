'use client'

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { Order } from '@/payload-types';
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Plus, MoreHorizontal, Eye, FileText, Ban, CheckCircle, Edit, ArrowUpDown, LayoutGrid, List, Trash } from "lucide-react";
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
import { Card, CardContent } from "@/components/ui/card";
import Link from 'next/link';
import SearchInput from "@/components/admin/SearchInput";
import ListPagination from "@/components/admin/ListPagination";
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { format } from 'date-fns';
import { bulkDeleteOrders } from '../actions';

interface OrderListClientProps {
  data: Order[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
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
  totalItems = 0,
  itemsPerPage = 10,
  permissions
}: OrderListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleSelectAll = () => {
    if (selectedIds.length === data.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(data.map(o => o.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(item => item !== id));
    } else {
      setSelectedIds(prev => [...prev, id]);
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} orders?`)) return;

    try {
      const result = await bulkDeleteOrders(selectedIds);
      if (result.success) {
        toast.success(`Deleted ${selectedIds.length} orders`);
        setSelectedIds([]);
        router.refresh();
      } else {
        toast.error("Failed to delete orders");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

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

  const handleSortChange = (sort: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', sort);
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
      {/* Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-ivy-primary/10 border border-ivy-primary/20 p-4 rounded-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <Badge variant="default" className="bg-ivy-primary text-white hover:bg-ivy-primary">
              {selectedIds.length} Selected
            </Badge>
            <span className="text-sm text-gray-600">
              Apply actions to selected orders
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              className="gap-2"
            >
              <Trash className="w-4 h-4" />
              Delete Selected
            </Button>
          </div>
        </div>
      )}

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

          <Select
            defaultValue={searchParams.get('sort') || '-createdAt'}
            onValueChange={handleSortChange}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="-createdAt">Newest First</SelectItem>
              <SelectItem value="createdAt">Oldest First</SelectItem>
              <SelectItem value="-total">Total High-Low</SelectItem>
              <SelectItem value="total">Total Low-High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2 items-center">
          <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode('grid')}
              className={cn("h-8 px-2", viewMode === 'grid' && "bg-white shadow-sm")}
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode('table')}
              className={cn("h-8 px-2", viewMode === 'table' && "bg-white shadow-sm")}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>

          {permissions.canCreate && (
            <Button size="sm" className="gap-2 bg-ivy-primary hover:bg-ivy-primary/90 text-white" onClick={() => router.push('/admin/collections/orders/create')}>
              <Plus size={16} />
              <span className="hidden sm:inline">Create Order</span>
            </Button>
          )}
        </div>
      </div>

      {/* Data Display */}
      {viewMode === 'table' ? (
        <div className="flex-1 overflow-auto border rounded-lg bg-white shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">
                  <Checkbox
                    checked={selectedIds.length === data.length && data.length > 0}
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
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
                  <TableCell colSpan={7} className="text-center h-32 text-gray-500">
                    No orders found.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={selectedIds.includes(order.id)}
                        onCheckedChange={() => toggleSelectOne(order.id)}
                      />
                    </TableCell>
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((order) => (
            <Card key={order.id} className="hover:shadow-md transition-shadow group relative">
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <OrderActions id={order.id} permissions={permissions} />
              </div>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex flex-col">
                    <span className="font-mono text-xs font-medium text-gray-500">
                      #{order.id.substring(0, 8).toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-400">
                      {format(new Date(order.createdAt), 'dd/MM/yyyy HH:mm')}
                    </span>
                  </div>
                  {getStatusBadge(order.status || 'pending')}
                </div>

                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Customer:</span>
                    <span className="font-medium">
                      {order.customer && typeof order.customer === 'object' ? (order.customer.fullName || 'Guest') : 'Guest'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Total:</span>
                    <span className="font-bold text-green-600">{formatPrice(order.total || 0)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="mt-auto pt-4 border-t">
        <ListPagination
          totalPages={totalPages}
          currentPage={currentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          showingCount={data.length}
        />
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
          <Link href={`/webapp/orders/${id}/invoice`} className="flex items-center cursor-pointer">
            <FileText className="mr-2 h-4 w-4" /> Invoice
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/admin/collections/orders/${id}`} target="_blank" className="flex items-center cursor-pointer">
            <Edit className="mr-2 h-4 w-4" /> Full Edit (CMS)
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
