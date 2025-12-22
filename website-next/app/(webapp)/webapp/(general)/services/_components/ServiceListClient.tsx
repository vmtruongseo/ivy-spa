'use client'

import React, { useState } from 'react';
import { Service, Category } from '@/payload-types';
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { LayoutGrid, List, Plus, MoreHorizontal, Edit, Trash, Eye, Sparkles, Filter, ArrowUpDown } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ItemImage from "@/components/ui/item-image";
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
import Image from 'next/image';
import Link from 'next/link';
import SearchInput from "@/components/admin/SearchInput";
import ListPagination from "@/components/admin/ListPagination";
import { useRouter, useSearchParams } from 'next/navigation';
import ServiceCreateDialog from './service-create-dialog';
import { bulkDeleteServices } from '../actions';
import { useCurrency } from '@/hooks/useCurrency';

interface ServiceListClientProps {
  data: Service[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
  categories?: Category[];
  permissions: {
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
  };
}

export default function ServiceListClient({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
  categories = [],
  permissions
}: ServiceListClientProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { formatPrice } = useCurrency();

  const toggleSelectAll = () => {
    if (selectedIds.length === data.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(data.map(s => s.id));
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
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} services?`)) return;

    try {
      const result = await bulkDeleteServices(selectedIds);
      if (result.success) {
        toast.success(`Deleted ${selectedIds.length} services`);
        setSelectedIds([]);
        router.refresh();
      } else {
        toast.error("Failed to delete services");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const handleSort = (sort: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', sort);
    router.push(`${window.location.pathname}?${params.toString()}`);
  };

  const handleFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === 'all') {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.set('page', '1');
    router.push(`${window.location.pathname}?${params.toString()}`);
  };

  // Helper to get localized string
  const getLocalized = (field: any) => {
    if (typeof field === 'string') return field;
    return field?.vi || field?.en || '';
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
              Apply actions to selected services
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

      {/* 1. Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex gap-2 flex-1 w-full max-w-md">
          <SearchInput placeholder="Search services..." />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" title="Filter">
                <Filter size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel>Filter by Category</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleFilter('category', 'all')}>All Categories</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('category', 'none')}>No Category</DropdownMenuItem>
              {categories.map((cat) => (
                <DropdownMenuItem key={cat.id} onClick={() => handleFilter('category', cat.id)}>
                  {getLocalized(cat.name)}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleFilter('status', 'all')}>All Status</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('status', 'active')}>Active</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('status', 'inactive')}>Inactive</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" title="Sort">
                <ArrowUpDown size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleSort('-createdAt')}>Newest First</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('createdAt')}>Oldest First</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('name')}>Name A-Z</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('price')}>Price Low-High</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('-price')}>Price High-Low</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex gap-2 items-center">
          <div className="flex items-center border rounded-md bg-gray-50 p-1">
            <Button
              variant={viewMode === 'table' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-8 px-2"
              onClick={() => setViewMode('table')}
            >
              <List size={16} />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-8 px-2"
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid size={16} />
            </Button>
          </div>

          {permissions.canCreate && (
            <ServiceCreateDialog />
          )}
        </div>
      </div>

      {/* 2. Data Display */}
      <div className="flex-1 overflow-auto">
        {data.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <p className="text-lg font-medium">No services found</p>
            <p className="text-sm">Try adjusting your search or create a new service.</p>
          </div>
        ) : viewMode === 'table' ? (
          <div className="border rounded-lg bg-white shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={selectedIds.length === data.length && data.length > 0}
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="w-[80px]">Image</TableHead>
                  <TableHead className="cursor-pointer hover:text-ivy-primary" onClick={() => handleSort('name')}>
                    <div className="flex items-center gap-1">
                      Name
                      <ArrowUpDown size={14} className="text-gray-400" />
                    </div>
                  </TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="cursor-pointer hover:text-ivy-primary" onClick={() => handleSort('price')}>
                    <div className="flex items-center gap-1">
                      Price
                      <ArrowUpDown size={14} className="text-gray-400" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:text-ivy-primary" onClick={() => handleSort('duration')}>
                    <div className="flex items-center gap-1">
                      Duration
                      <ArrowUpDown size={14} className="text-gray-400" />
                    </div>
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((service) => (
                  <TableRow key={service.id}>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={selectedIds.includes(service.id)}
                        onCheckedChange={() => toggleSelectOne(service.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <ItemImage
                        image={service.image as any}
                        alt={getLocalized(service.name)}
                        className="w-12 h-12 rounded-md"
                        fallbackIcon={Sparkles}
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {getLocalized(service.name)}
                    </TableCell>
                    <TableCell>
                      {service.category && typeof service.category === 'object' ? (
                        <Badge variant="outline">{getLocalized(service.category.name)}</Badge>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>{formatPrice(service.price || 0)}</TableCell>
                    <TableCell>{service.duration} min</TableCell>
                    <TableCell className="text-right">
                      <ServiceActions id={service.id} permissions={permissions} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {data.map((service) => (
              <Card key={service.id} className="overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                <div className="relative">
                  <ItemImage
                    image={service.image as any}
                    alt={getLocalized(service.name)}
                    className="aspect-[4/3] w-full"
                    fallbackIcon={Sparkles}
                  />
                  <div className="absolute top-2 right-2">
                    <ServiceActions id={service.id} permissions={permissions} variant="ghost" />
                  </div>
                </div>
                <CardContent className="p-4 flex-1">
                  <div className="flex justify-between items-start mb-2">
                    {service.category && typeof service.category === 'object' && (
                      <Badge variant="secondary" className="text-xs">
                        {getLocalized(service.category.name)}
                      </Badge>
                    )}
                    <span className="text-sm text-gray-500 flex items-center gap-1">
                      {service.duration} min
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2" title={getLocalized(service.name)}>
                    {getLocalized(service.name)}
                  </h3>
                  <p className="text-ivy-primary font-bold">
                    {formatPrice(service.price || 0)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* 3. Pagination */}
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

function ServiceActions({ id, permissions, variant = "ghost" }: { id: string, permissions: any, variant?: "ghost" | "secondary" }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} className="h-8 w-8 p-0 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <Link href={`/webapp/services/${id}`} className="flex items-center cursor-pointer">
            <Eye className="mr-2 h-4 w-4" /> View Details
          </Link>
        </DropdownMenuItem>
        {permissions.canUpdate && (
          <>
            <DropdownMenuItem asChild>
              <Link href={`/webapp/services/${id}/edit`} className="flex items-center cursor-pointer">
                <Edit className="mr-2 h-4 w-4" /> Quick Edit
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/admin/collections/services/${id}`} target="_blank" className="flex items-center cursor-pointer">
                <Sparkles className="mr-2 h-4 w-4" /> Full Edit (CMS)
              </Link>
            </DropdownMenuItem>
          </>
        )}
        {permissions.canDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600 focus:text-red-600 cursor-pointer">
              <Trash className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
