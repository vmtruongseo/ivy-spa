'use client'

import React, { useState } from 'react';
import { Service } from '@/payload-types';
import { Button } from "@/components/ui/button";
import { LayoutGrid, List, Plus, MoreHorizontal, Edit, Trash, Eye } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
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
import Image from 'next/image';
import Link from 'next/link';
import SearchInput from "@/components/admin/SearchInput";
import Pagination from "@/components/admin/Pagination";
import { useRouter } from 'next/navigation';

interface ServiceListClientProps {
  data: Service[];
  totalPages: number;
  currentPage: number;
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
  permissions 
}: ServiceListClientProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');
  const router = useRouter();

  // Helper to get localized string
  const getLocalized = (field: any) => {
    if (typeof field === 'string') return field;
    return field?.vi || field?.en || '';
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* 1. Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex gap-2 flex-1 w-full max-w-md">
          <SearchInput placeholder="Search services..." />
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
            <Button size="sm" className="gap-2 bg-ivy-primary hover:bg-ivy-primary/90 text-white" onClick={() => router.push('/admin/collections/services/create')}>
              <Plus size={16} />
              <span className="hidden sm:inline">Create Service</span>
            </Button>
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
                  <TableHead className="w-[80px]">Image</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((service) => (
                  <TableRow key={service.id}>
                    <TableCell>
                      <div className="relative w-12 h-12 rounded-md overflow-hidden bg-gray-100">
                        {service.image && typeof service.image === 'object' && service.image.url ? (
                          <Image 
                            src={service.image.url} 
                            alt={getLocalized(service.name)} 
                            fill 
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300">
                            <LayoutGrid size={20} />
                          </div>
                        )}
                      </div>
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
                <div className="relative aspect-[4/3] bg-gray-100">
                  {service.image && typeof service.image === 'object' && service.image.url ? (
                    <Image 
                      src={service.image.url} 
                      alt={getLocalized(service.name)} 
                      fill 
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <LayoutGrid size={32} />
                    </div>
                  )}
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
        <Pagination totalPages={totalPages} currentPage={currentPage} />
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
          <DropdownMenuItem asChild>
            <Link href={`/admin/collections/services/${id}`} className="flex items-center cursor-pointer">
              <Edit className="mr-2 h-4 w-4" /> Edit
            </Link>
          </DropdownMenuItem>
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
