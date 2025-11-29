'use client'

import React, { useState } from 'react';
import { Product } from '@/payload-types';
import { Button } from "@/components/ui/button";
import { LayoutGrid, List, Plus, MoreHorizontal, Edit, Trash, Eye, Package } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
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

interface ProductListClientProps {
  data: Product[];
  totalPages: number;
  currentPage: number;
  permissions: {
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
  };
}

export default function ProductListClient({ 
  data, 
  totalPages, 
  currentPage,
  permissions 
}: ProductListClientProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');
  const router = useRouter();

  const getLocalized = (field: any) => {
    if (typeof field === 'string') return field;
    return field?.vi || field?.en || '';
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex gap-2 flex-1 w-full max-w-md">
          <SearchInput placeholder="Search products (Name, SKU)..." />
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
            <Button size="sm" className="gap-2 bg-ivy-primary hover:bg-ivy-primary/90 text-white" onClick={() => router.push('/admin/collections/products/create')}>
              <Plus size={16} />
              <span className="hidden sm:inline">Create Product</span>
            </Button>
          )}
        </div>
      </div>

      {/* Data Display */}
      <div className="flex-1 overflow-auto">
        {data.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <p className="text-lg font-medium">No products found</p>
            <p className="text-sm">Try adjusting your search or create a new product.</p>
          </div>
        ) : viewMode === 'table' ? (
          <div className="border rounded-lg bg-white shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Image</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="relative w-12 h-12 rounded-md overflow-hidden bg-gray-100">
                        {product.image && typeof product.image === 'object' && product.image.url ? (
                          <Image 
                            src={product.image.url} 
                            alt={getLocalized(product.name)} 
                            fill 
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300">
                            <Package size={20} />
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {getLocalized(product.name)}
                    </TableCell>
                    <TableCell className="text-gray-500 font-mono text-xs">
                      {product.sku || '-'}
                    </TableCell>
                    <TableCell>
                      {product.category && typeof product.category === 'object' ? (
                        <Badge variant="outline">{getLocalized(product.category.name)}</Badge>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>{formatPrice(product.price || 0)}</TableCell>
                    <TableCell className="text-right">
                      <ProductActions id={product.id} permissions={permissions} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {data.map((product) => (
              <Card key={product.id} className="overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                <div className="relative aspect-square bg-gray-100">
                  {product.image && typeof product.image === 'object' && product.image.url ? (
                    <Image 
                      src={product.image.url} 
                      alt={getLocalized(product.name)} 
                      fill 
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <Package size={32} />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <ProductActions id={product.id} permissions={permissions} variant="ghost" />
                  </div>
                </div>
                <CardContent className="p-4 flex-1">
                  <div className="flex justify-between items-start mb-2">
                    {product.category && typeof product.category === 'object' && (
                      <Badge variant="secondary" className="text-xs">
                        {getLocalized(product.category.name)}
                      </Badge>
                    )}
                    <span className="text-xs font-mono text-gray-400">
                      {product.sku}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2" title={getLocalized(product.name)}>
                    {getLocalized(product.name)}
                  </h3>
                  <p className="text-ivy-primary font-bold">
                    {formatPrice(product.price || 0)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      
      {/* Pagination */}
      <div className="mt-auto pt-4 border-t">
        <Pagination totalPages={totalPages} currentPage={currentPage} />
      </div>
    </div>
  );
}

function ProductActions({ id, permissions, variant = "ghost" }: { id: string, permissions: any, variant?: "ghost" | "secondary" }) {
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
          <Link href={`/webapp/products/${id}`} className="flex items-center cursor-pointer">
            <Eye className="mr-2 h-4 w-4" /> View Details
          </Link>
        </DropdownMenuItem>
        {permissions.canUpdate && (
          <DropdownMenuItem asChild>
            <Link href={`/admin/collections/products/${id}`} className="flex items-center cursor-pointer">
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
