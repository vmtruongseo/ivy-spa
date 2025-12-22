'use client';

import React, { useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import {
  LayoutGrid, List as ListIcon, MoreHorizontal,
  User, Phone, Mail, Star, History, Edit, Trash, CheckSquare
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import SearchInput from "@/components/admin/SearchInput";
import ListPagination from "@/components/admin/ListPagination";
import { cn } from '@/lib/utils';
import { bulkDeleteCustomers } from '../actions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Cake, DollarSign, Sparkles, Users } from 'lucide-react';

interface Customer {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  loyaltyPoints?: number;
  type?: 'member' | 'guest';
  status?: 'active' | 'inactive' | 'banned';
  createdAt: string;
}

interface CustomerListClientProps {
  data: Customer[];
  totalPages: number;
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
}

export default function CustomerListClient({
  data,
  totalPages,
  currentPage,
  totalItems,
  itemsPerPage,
}: CustomerListClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleSelectAll = () => {
    if (selectedIds.length === data.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(data.map(c => c.id));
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
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} customers?`)) return;

    try {
      const result = await bulkDeleteCustomers(selectedIds);
      if (result.success) {
        toast.success(`Deleted ${selectedIds.length} customers`);
        setSelectedIds([]);
        router.refresh();
      } else {
        toast.error("Failed to delete customers");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleViewDetails = (id: string) => {
    router.push(`/webapp/customers/${id}`);
  };

  const currentSegment = searchParams.get('segment') || 'all';

  const handleSegmentChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === 'all') params.delete('segment');
    else params.set('segment', value);
    params.set('page', '1'); // Reset pagination
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <Tabs value={currentSegment} onValueChange={handleSegmentChange} className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
          <TabsTrigger value="all" className="flex items-center gap-2">
            <Users className="w-4 h-4" /> All
          </TabsTrigger>
          <TabsTrigger value="new" className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> New
          </TabsTrigger>
          <TabsTrigger value="top-spender" className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" /> Top Spender
          </TabsTrigger>
          <TabsTrigger value="birthday" className="flex items-center gap-2">
            <Cake className="w-4 h-4" /> Birthday
          </TabsTrigger>
        </TabsList>
      </Tabs>
      {/* Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-ivy-primary/10 border border-ivy-primary/20 p-4 rounded-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <Badge variant="default" className="bg-ivy-primary text-white hover:bg-ivy-primary">
              {selectedIds.length} Selected
            </Badge>
            <span className="text-sm text-gray-600">
              Apply actions to selected customers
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
        <div className="flex gap-2 flex-1 w-full max-w-md">
          <SearchInput placeholder="Search customers by name, phone..." />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center border rounded-md bg-gray-50">
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-9 w-9", viewMode === 'table' && "bg-white shadow-sm")}
              onClick={() => setViewMode('table')}
            >
              <ListIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-9 w-9", viewMode === 'grid' && "bg-white shadow-sm")}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>

          <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white" onClick={() => router.push('/admin/collections/customers/create')}>
            <User className="w-4 h-4 mr-2" />
            Add Customer
          </Button>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'table' ? (
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 font-medium border-b">
                <tr>
                  <th className="p-4 w-[50px]">
                    <Checkbox
                      checked={selectedIds.length === data.length && data.length > 0}
                      onCheckedChange={toggleSelectAll}
                    />
                  </th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Loyalty Points</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-gray-500">No customers found.</td></tr>
                ) : (
                  data.map(customer => (
                    <tr key={customer.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => handleViewDetails(customer.id)}>
                      <td className="p-4" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selectedIds.includes(customer.id)}
                          onCheckedChange={() => toggleSelectOne(customer.id)}
                        />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold">
                            {customer.fullName?.charAt(0) || 'G'}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{customer.fullName || 'Guest'}</div>
                            <div className="text-xs text-gray-500">ID: {customer.id.slice(-6).toUpperCase()}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Phone className="w-3 h-3" />
                            <span>{customer.phone}</span>
                          </div>
                          {customer.email && (
                            <div className="flex items-center gap-2 text-gray-500 text-xs">
                              <Mail className="w-3 h-3" />
                              <span>{customer.email}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1 font-medium text-amber-600">
                          <Star className="w-4 h-4 fill-current" />
                          {customer.loyaltyPoints || 0}
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant={customer.status === 'active' ? 'default' : 'secondary'}>
                          {customer.status || 'Active'}
                        </Badge>
                      </td>
                      <td className="p-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleViewDetails(customer.id); }}>
                              <User className="w-4 h-4 mr-2" /> View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); router.push(`/webapp/bookings?query=${customer.phone}`); }}>
                              <History className="w-4 h-4 mr-2" /> Booking History
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); window.open(`/admin/collections/customers/${customer.id}`, '_blank'); }}>
                              <Edit className="w-4 h-4 mr-2" /> Full Edit (CMS)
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map(customer => (
            <Card
              key={customer.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleViewDetails(customer.id)}
            >
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-xl font-bold text-gray-600">
                    {customer.fullName?.charAt(0) || 'G'}
                  </div>
                  <Badge variant={customer.status === 'active' ? 'default' : 'secondary'}>
                    {customer.status || 'Active'}
                  </Badge>
                </div>

                <h3 className="font-bold text-lg mb-1">{customer.fullName || 'Guest'}</h3>
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    {customer.phone}
                  </div>
                  {customer.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      {customer.email}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex items-center gap-1 font-medium text-amber-600">
                    <Star className="w-4 h-4 fill-current" />
                    {customer.loyaltyPoints || 0} Points
                  </div>
                  <Button variant="ghost" size="sm" className="text-xs">View Profile</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ListPagination
        totalPages={totalPages}
        currentPage={currentPage}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        showingCount={data.length}
      />
    </div>
  );
}
