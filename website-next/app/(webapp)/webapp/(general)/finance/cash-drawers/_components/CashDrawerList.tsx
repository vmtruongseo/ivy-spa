'use client'

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { CashDrawer, Location, User } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { Archive, Lock, Unlock, DollarSign, LayoutGrid, List, MoreHorizontal, Eye } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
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
import SearchInput from '@/components/admin/SearchInput';

interface CashDrawerListProps {
  data: CashDrawer[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function CashDrawerList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: CashDrawerListProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800 hover:bg-green-100';
      case 'closed': return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
      default: return 'bg-gray-100 text-gray-600 hover:bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="w-full sm:w-72">
          <SearchInput placeholder="Search drawers..." />
        </div>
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
            onClick={() => setViewMode('list')}
            className={cn("h-8 px-2", viewMode === 'list' && "bg-white shadow-sm")}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {!data || data.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          <Archive className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No cash drawers found</h3>
          <p className="text-gray-500">Open a cash drawer to start a shift.</p>
        </div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.map((drawer) => {
                const location = drawer.location as Location;
                const locationName = (location?.name as any)?.en || (typeof location?.name === 'string' ? location.name : 'Unknown');
                const openedBy = drawer.openedBy as User;
                const openedByName = (openedBy?.name as any)?.en || (typeof openedBy?.name === 'string' ? openedBy.name : 'Unknown');

                return (
                  <Card key={drawer.id} className="hover:shadow-md transition-shadow group relative">
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0 bg-white/80 backdrop-blur-sm">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <Link href={`/webapp/finance/cash-drawers/${drawer.id}`}>
                              <Eye className="mr-2 h-4 w-4" /> View Details
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                          <Archive className="w-5 h-5 text-ivy-primary" />
                          <span className="font-medium text-gray-900">{locationName}</span>
                        </div>
                        <Badge className={getStatusColor(drawer.status || 'open')}>
                          {drawer.status === 'open' ? <Unlock className="w-3 h-3 mr-1" /> : <Lock className="w-3 h-3 mr-1" />}
                          {drawer.status || 'open'}
                        </Badge>
                      </div>

                      <div className="space-y-3 text-sm text-gray-600">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Opened By:</span>
                          <span className="font-medium">{openedByName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Opened At:</span>
                          <span>{new Date(drawer.openedAt).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Opening Balance:</span>
                          <span className="font-medium">{drawer.openingBalance.toLocaleString()} ₫</span>
                        </div>
                        {drawer.closedAt && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Closing Balance:</span>
                            <span className="font-medium">{drawer.closingBalance?.toLocaleString()} ₫</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="rounded-md border bg-white">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Location</TableHead>
                    <TableHead>Opened At</TableHead>
                    <TableHead>Opened By</TableHead>
                    <TableHead>Closed At</TableHead>
                    <TableHead>Opening Balance</TableHead>
                    <TableHead>Closing Balance</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((drawer) => {
                    const location = drawer.location as Location;
                    const locationName = (location?.name as any)?.en || (typeof location?.name === 'string' ? location.name : 'Unknown');
                    const openedBy = drawer.openedBy as User;
                    const openedByName = (openedBy?.name as any)?.en || (typeof openedBy?.name === 'string' ? openedBy.name : 'Unknown');

                    return (
                      <TableRow key={drawer.id}>
                        <TableCell className="font-medium">
                          {locationName}
                        </TableCell>
                        <TableCell>
                          {new Date(drawer.openedAt).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          {openedByName}
                        </TableCell>
                        <TableCell>
                          {drawer.closedAt ? new Date(drawer.closedAt).toLocaleString() : '-'}
                        </TableCell>
                        <TableCell>
                          {drawer.openingBalance.toLocaleString()} ₫
                        </TableCell>
                        <TableCell>
                          {drawer.closingBalance ? drawer.closingBalance.toLocaleString() + ' ₫' : '-'}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(drawer.status || 'open')}>
                            {drawer.status === 'open' ? <Unlock className="w-3 h-3 mr-1" /> : <Lock className="w-3 h-3 mr-1" />}
                            {drawer.status || 'open'}
                          </Badge>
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
                                <Link href={`/webapp/finance/cash-drawers/${drawer.id}`}>
                                  <Eye className="mr-2 h-4 w-4" /> View Details
                                </Link>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      )}

      {totalPages > 1 && (
        <ListPagination
          totalPages={totalPages}
          currentPage={currentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          showingCount={data.length}
        />
      )}
    </div>
  );
}
