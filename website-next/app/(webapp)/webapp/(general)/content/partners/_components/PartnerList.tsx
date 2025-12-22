'use client'

import React, { useState } from 'react';
import { Partner } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import ListPagination from "@/components/admin/ListPagination";
import { Edit, Trash2, MoreHorizontal, LayoutGrid, List, Globe, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useRouter, useSearchParams } from 'next/navigation';
import SearchInput from '@/components/admin/SearchInput';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from 'next/image';
import { Media } from '@/payload-types';
import { cn } from '@/lib/utils';

interface PartnerListProps {
  data: Partner[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function PartnerList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: PartnerListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');

  if (!data || data.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="w-full sm:w-72">
            <SearchInput placeholder="Search partners..." />
          </div>
        </div>
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          <Globe className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No partners found</h3>
          <p className="text-gray-500">Add a new partner to display on your website.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="w-full sm:w-72">
          <SearchInput placeholder="Search partners..." />
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-gray-100 p-1 rounded-md flex items-center">
            <Button
              variant="ghost"
              size="sm"
              className={cn("h-8 w-8 p-0", viewMode === 'table' && "bg-white shadow-sm text-gray-900")}
              onClick={() => setViewMode('table')}
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={cn("h-8 w-8 p-0", viewMode === 'grid' && "bg-white shadow-sm text-gray-900")}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'table' ? (
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Logo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Website</TableHead>
                <TableHead className="w-[100px]">Order</TableHead>
                <TableHead className="w-[100px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((partner) => (
                <TableRow key={partner.id}>
                  <TableCell>
                    {partner.logo && typeof partner.logo !== 'string' && (partner.logo as Media).url ? (
                      <div className="relative w-10 h-10 rounded-md overflow-hidden border bg-gray-50">
                        <Image
                          src={(partner.logo as Media).url || ''}
                          alt={partner.name}
                          fill
                          className="object-contain p-1"
                        />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-md bg-gray-100 flex items-center justify-center text-gray-400">
                        <Globe className="w-5 h-5" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">
                    {partner.name}
                  </TableCell>
                  <TableCell>
                    {partner.website ? (
                      <a
                        href={partner.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-blue-600 hover:underline text-sm"
                      >
                        {partner.website.replace(/^https?:\/\//, '')}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-gray-400 text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {partner.order || 0}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link href={`/webapp/content/partners/${partner.id}`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {data.map((partner) => (
            <Card key={partner.id} className="overflow-hidden hover:shadow-md transition-shadow">
              <div className="aspect-video relative bg-gray-50 border-b flex items-center justify-center p-4">
                {partner.logo && typeof partner.logo !== 'string' && (partner.logo as Media).url ? (
                  <div className="relative w-full h-full">
                    <Image
                      src={(partner.logo as Media).url || ''}
                      alt={partner.name}
                      fill
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <Globe className="w-12 h-12 text-gray-300" />
                )}
              </div>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold truncate pr-2" title={partner.name}>
                    {partner.name}
                  </h3>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0 -mr-2 -mt-2">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/webapp/content/partners/${partner.id}`}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {partner.website && (
                  <a
                    href={partner.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline flex items-center gap-1 mb-2 truncate"
                  >
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    {partner.website.replace(/^https?:\/\//, '')}
                  </a>
                )}

                <div className="text-xs text-gray-500 mt-2">
                  Order: {partner.order || 0}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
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
