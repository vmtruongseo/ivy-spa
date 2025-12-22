'use client'

import React, { useState } from 'react';
import { Coupon } from '@/payload-types';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { Ticket, Calendar, Users, DollarSign, Percent, Filter, ArrowUpDown, LayoutGrid, List, MoreHorizontal, Edit, Trash } from 'lucide-react';
import Link from 'next/link';
import { Progress } from "@/components/ui/progress";
import { useRouter, useSearchParams } from 'next/navigation';
import SearchInput from '@/components/admin/SearchInput';
import { Button } from "@/components/ui/button";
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

interface CouponListProps {
  data: Coupon[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function CouponList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: CouponListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const handleFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`?${params.toString()}`);
  };

  const handleSort = (sort: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', sort);
    router.push(`?${params.toString()}`);
  };

  if (!data || data.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="w-full sm:w-72">
            <SearchInput placeholder="Search coupons..." />
          </div>
        </div>
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          <Ticket className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No coupons found</h3>
          <p className="text-gray-500">Create a coupon to drive sales.</p>
        </div>
      </div>
    );
  }

  const isExpired = (date?: string | null) => {
    if (!date) return false;
    return new Date(date) < new Date();
  };

  const getUsagePercentage = (used: number, limit?: number | null) => {
    if (!limit) return 0;
    return Math.min(100, (used / limit) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="w-full sm:w-72">
          <SearchInput placeholder="Search coupons..." />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 gap-1">
                <Filter className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Type</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filter by Type</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleFilter('where[type][equals]', null)}>
                All Types
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('where[type][equals]', 'percentage')}>
                Percentage
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('where[type][equals]', 'fixed')}>
                Fixed Amount
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 gap-1">
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sort</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleSort('-createdAt')}>Newest</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('createdAt')}>Oldest</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('-value')}>Highest Value</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('value')}>Lowest Value</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('endDate')}>Expiry Date</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="border-l pl-2 ml-2 flex items-center gap-1">
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-9 w-9"
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'table' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-9 w-9"
              onClick={() => setViewMode('table')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((coupon) => {
            const title = (coupon.title as any)?.en || (typeof coupon.title === 'string' ? coupon.title : 'Untitled');
            const expired = isExpired(coupon.endDate);
            const usagePercent = getUsagePercentage(coupon.usedCount || 0, coupon.usageLimit);

            return (
              <div key={coupon.id} className="group relative">
                <Link href={`/webapp/marketing/coupons/${coupon.id}`}>
                  <Card className={`h-full hover:shadow-md transition-shadow cursor-pointer ${expired ? 'opacity-70' : ''}`}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <div className="bg-primary/10 p-2 rounded-full">
                            <Ticket className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-lg font-mono tracking-wider">{coupon.code}</CardTitle>
                            <p className="text-xs text-gray-500">{title}</p>
                          </div>
                        </div>
                        <Badge variant={expired ? "destructive" : "default"}>
                          {expired ? 'Expired' : 'Active'}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2 mb-4">
                        <div className="text-2xl font-bold text-gray-900 flex items-center">
                          {coupon.type === 'percentage' ? (
                            <><Percent className="w-5 h-5 mr-1" />{coupon.value}%</>
                          ) : (
                            <><DollarSign className="w-5 h-5 mr-1" />{coupon.value?.toLocaleString()}</>
                          )}
                        </div>
                        <span className="text-sm text-gray-500">OFF</span>
                      </div>

                      <div className="space-y-3 text-sm text-gray-600">
                        {coupon.minOrderValue && (
                          <div className="flex justify-between">
                            <span>Min Order:</span>
                            <span className="font-medium">{coupon.minOrderValue.toLocaleString()}</span>
                          </div>
                        )}

                        <div className="flex justify-between items-center">
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Valid until:</span>
                          <span className={`font-medium ${expired ? 'text-red-500' : ''}`}>
                            {coupon.endDate ? new Date(coupon.endDate).toLocaleDateString() : 'Forever'}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="flex items-center gap-1"><Users className="w-3 h-3" /> Usage:</span>
                            <span>{coupon.usedCount || 0} / {coupon.usageLimit || '∞'}</span>
                          </div>
                          {coupon.usageLimit && (
                            <Progress value={usagePercent} className="h-1.5" />
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>

                {/* Quick Actions */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 bg-white/80 backdrop-blur-sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/webapp/marketing/coupons/${coupon.id}`}>
                          <Edit className="mr-2 h-4 w-4" /> Edit
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600">
                        <Trash className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((coupon) => {
                  const title = (coupon.title as any)?.en || (typeof coupon.title === 'string' ? coupon.title : 'Untitled');
                  const expired = isExpired(coupon.endDate);

                  return (
                    <TableRow key={coupon.id}>
                      <TableCell className="font-mono font-medium">
                        <Link href={`/webapp/marketing/coupons/${coupon.id}`} className="hover:underline text-primary">
                          {coupon.code}
                        </Link>
                      </TableCell>
                      <TableCell>{title}</TableCell>
                      <TableCell>
                        {coupon.type === 'percentage' ? `${coupon.value}%` : `$${coupon.value?.toLocaleString()}`}
                      </TableCell>
                      <TableCell>
                        {coupon.usedCount || 0} / {coupon.usageLimit || '∞'}
                      </TableCell>
                      <TableCell>
                        {coupon.endDate ? new Date(coupon.endDate).toLocaleDateString() : 'Forever'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={expired ? "destructive" : "outline"}>
                          {expired ? 'Expired' : 'Active'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/webapp/marketing/coupons/${coupon.id}`}>
                                <Edit className="mr-2 h-4 w-4" /> Edit
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600">
                              <Trash className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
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
