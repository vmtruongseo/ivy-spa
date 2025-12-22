'use client'

import React, { useState } from 'react';
import { Product, Category } from '@/payload-types';
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { LayoutGrid, List, Plus, MoreHorizontal, Edit, Trash, Eye, Package, Filter, ArrowUpDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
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
import { useRouter } from 'next/navigation';
import { updateProductStock } from '@/actions/inventory';
import { bulkDeleteProducts } from '../actions';
import { toast } from "sonner";
import ProductCreateDialog from './product-create-dialog';
import { useCurrency } from '@/hooks/useCurrency';

interface ProductListClientProps {
  data: Product[];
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

export default function ProductListClient({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
  categories = [],
  permissions
}: ProductListClientProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const { formatPrice } = useCurrency();

  const toggleSelectAll = () => {
    if (selectedIds.length === data.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(data.map(p => p.id));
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
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} products?`)) return;

    setIsDeleting(true);
    try {
      const result = await bulkDeleteProducts(selectedIds);
      if (result.success) {
        toast.success(`Deleted ${selectedIds.length} products`);
        setSelectedIds([]);
        router.refresh();
      } else {
        toast.error("Failed to delete products");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsDeleting(false);
    }
  };

  const getLocalized = (field: any) => {
    if (typeof field === 'string') return field;
    return field?.vi || field?.en || '';
  };

  const handleStockUpdate = async (productId: string, currentStock: number, change: number) => {
    const newStock = Math.max(0, (currentStock || 0) + change);
    const result = await updateProductStock(productId, newStock);

    if (result.success) {
      toast.success("Stock updated");
      router.refresh();
    } else {
      toast.error("Failed to update stock");
    }
  };

  const handleFilterChange = (filter: string) => {
    const params = new URLSearchParams(window.location.search);
    if (filter === 'all') {
      params.delete('filter');
    } else {
      params.set('filter', filter);
    }
    router.push(`${window.location.pathname}?${params.toString()}`);
  };

  const handleSortChange = (sort: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set('sort', sort);
    router.push(`${window.location.pathname}?${params.toString()}`);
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
              Apply actions to selected products
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              className="gap-2"
              disabled={isDeleting}
            >
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash className="w-4 h-4" />}
              Delete Selected
            </Button>
          </div>
        </div>
      )}

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex gap-2 flex-1 w-full max-w-md">
          <SearchInput placeholder="Search products (Name, SKU)..." />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" title="Filter">
                <Filter size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Filter by Category</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleFilterChange('all')}>All Categories</DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                const params = new URLSearchParams(window.location.search);
                params.set('category', 'none');
                params.set('page', '1');
                router.push(`${window.location.pathname}?${params.toString()}`);
              }}>No Category</DropdownMenuItem>
              {categories.map((cat) => (
                <DropdownMenuItem key={cat.id} onClick={() => {
                  const params = new URLSearchParams(window.location.search);
                  params.set('category', cat.id);
                  params.set('page', '1');
                  router.push(`${window.location.pathname}?${params.toString()}`);
                }}>
                  {getLocalized(cat.name)}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Filter by Stock</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleFilterChange('all')}>
                All Products
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilterChange('low-stock')}>
                Low Stock ({'<= 5'})
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilterChange('out-of-stock')}>
                Out of Stock
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" title="Sort">
                <ArrowUpDown size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleSortChange('-createdAt')}>Newest First</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange('createdAt')}>Oldest First</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange('name')}>Name A-Z</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange('price')}>Price Low-High</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange('-price')}>Price High-Low</DropdownMenuItem>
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
            <ProductCreateDialog />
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
                  <TableHead className="w-[40px]">
                    <Checkbox
                      checked={selectedIds.length === data.length && data.length > 0}
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="w-[80px]">Image</TableHead>
                  <TableHead className="cursor-pointer hover:text-ivy-primary" onClick={() => handleSortChange('name')}>
                    <div className="flex items-center gap-1">
                      Name
                      <ArrowUpDown size={14} className="text-gray-400" />
                    </div>
                  </TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="cursor-pointer hover:text-ivy-primary" onClick={() => handleSortChange('stockQuantity')}>
                    <div className="flex items-center gap-1">
                      Stock
                      <ArrowUpDown size={14} className="text-gray-400" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer hover:text-ivy-primary" onClick={() => handleSortChange('price')}>
                    <div className="flex items-center gap-1">
                      Price
                      <ArrowUpDown size={14} className="text-gray-400" />
                    </div>
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(product.id)}
                        onCheckedChange={() => toggleSelectOne(product.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <ItemImage
                        image={product.image as any}
                        alt={getLocalized(product.name)}
                        className="w-12 h-12 rounded-md"
                        fallbackIcon={Package}
                      />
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
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleStockUpdate(product.id, product.stockQuantity || 0, -1)}
                          disabled={!permissions.canUpdate}
                        >
                          -
                        </Button>
                        <span className={cn(
                          "w-8 text-center font-mono",
                          (product.stockQuantity || 0) <= (product.lowStockThreshold || 5) ? "text-red-500 font-bold" : ""
                        )}>
                          {product.stockQuantity || 0}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleStockUpdate(product.id, product.stockQuantity || 0, 1)}
                          disabled={!permissions.canUpdate}
                        >
                          +
                        </Button>
                      </div>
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
                <div className="relative">
                  <ItemImage
                    image={product.image as any}
                    alt={getLocalized(product.name)}
                    className="aspect-square w-full"
                    fallbackIcon={Package}
                  />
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
                  <div className="flex justify-between items-center mt-auto">
                    <p className="text-ivy-primary font-bold">
                      {formatPrice(product.price || 0)}
                    </p>
                    <div className="flex items-center gap-1 text-sm">
                      <span className={cn(
                        "font-mono",
                        (product.stockQuantity || 0) <= (product.lowStockThreshold || 5) ? "text-red-500 font-bold" : "text-gray-500"
                      )}>
                        Qty: {product.stockQuantity || 0}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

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
          <>
            <DropdownMenuItem asChild>
              <Link href={`/webapp/products/${id}/edit`} className="flex items-center cursor-pointer">
                <Edit className="mr-2 h-4 w-4" /> Quick Edit
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/admin/collections/products/${id}`} target="_blank" className="flex items-center cursor-pointer">
                <Package className="mr-2 h-4 w-4" /> Full Edit (CMS)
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
