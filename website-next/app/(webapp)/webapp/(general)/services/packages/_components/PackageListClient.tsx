'use client'

import React, { useState } from 'react';
import { Package } from '@/types/package-manual';
import { Button } from "@/components/ui/button";
import { LayoutGrid, List, Plus, MoreHorizontal, Edit, Trash, Package as PackageIcon } from "lucide-react";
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
import Link from 'next/link';
import SearchInput from "@/components/admin/SearchInput";
import ListPagination from "@/components/admin/ListPagination";
import { useRouter } from 'next/navigation';
import { useCurrency } from '@/hooks/useCurrency';

interface PackageListClientProps {
  data: Package[];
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

export default function PackageListClient({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
  permissions
}: PackageListClientProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');
  const router = useRouter();
  const { formatPrice } = useCurrency();

  // Helper to get localized string
  const getLocalized = (field: any) => {
    if (typeof field === 'string') return field;
    return field?.vi || field?.en || '';
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* 1. Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex gap-2 flex-1 w-full max-w-md">
          <SearchInput placeholder="Search packages..." />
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
            <Link href="/webapp/services/packages/create">
              <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white">
                <Plus className="mr-2 h-4 w-4" /> Create Package
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* 2. Data Display */}
      <div className="flex-1 overflow-auto">
        {data.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <p className="text-lg font-medium">No packages found</p>
            <p className="text-sm">Create your first package to get started.</p>
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-6">
                {data.map((pkg) => (
                  <Card key={pkg.id} className="overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                    <div className="relative">
                      <ItemImage
                        image={null}
                        alt={getLocalized(pkg.name)}
                        className="aspect-[2/1] w-full"
                        fallbackIcon={PackageIcon}
                      />
                    </div>
                    <CardContent className="p-0 flex-1">
                      <div className="p-4 space-y-2">
                        <div className="flex justify-between items-start">
                          <h3 className="font-semibold text-gray-900 line-clamp-2 min-h-[3rem]">
                            {getLocalized(pkg.name)}
                          </h3>
                          <Badge variant={pkg.isActive ? "default" : "secondary"}>
                            {pkg.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>

                        <div className="text-ivy-primary font-bold text-lg">
                          {formatPrice(pkg.price)}
                        </div>

                        <div className="text-sm text-gray-500">
                          {pkg.items?.length || 0} items included
                        </div>
                        <div className="text-sm text-gray-500">
                          Valid for {pkg.validityDays} days
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="p-4 bg-gray-50 border-t flex justify-between items-center">
                      <span className="text-xs text-gray-400">ID: {pkg.id.slice(-6)}</span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => router.push(`/webapp/services/packages/${pkg.id}/edit`)}>
                            <Edit className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
                            <Trash className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">Image</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Validity</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.map((pkg) => (
                      <TableRow key={pkg.id}>
                        <TableCell>
                          <ItemImage
                            image={null}
                            alt={getLocalized(pkg.name)}
                            className="w-12 h-12 rounded-md"
                            fallbackIcon={PackageIcon}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{getLocalized(pkg.name)}</TableCell>
                        <TableCell>{formatPrice(pkg.price)}</TableCell>
                        <TableCell>{pkg.items?.length || 0}</TableCell>
                        <TableCell>{pkg.validityDays} days</TableCell>
                        <TableCell>
                          <Badge variant={pkg.isActive ? "default" : "secondary"}>
                            {pkg.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => router.push(`/webapp/services/packages/${pkg.id}/edit`)}>
                                <Edit className="mr-2 h-4 w-4" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">
                                <Trash className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </>
        )}
      </div>

      {/* 3. Pagination */}
      <div className="py-4 border-t">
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
