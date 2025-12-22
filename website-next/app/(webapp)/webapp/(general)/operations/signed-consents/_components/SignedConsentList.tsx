'use client'

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { SignedConsent } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import ListPagination from "@/components/admin/ListPagination";
import { FileText, User, Calendar, LayoutGrid, List, MoreHorizontal, Eye, Trash2 } from 'lucide-react';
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
import Link from 'next/link';
import SearchInput from '@/components/admin/SearchInput';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import SignedConsentDetailView from '../[id]/_components/signed-consent-detail-view';

interface SignedConsentListProps {
  data: SignedConsent[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function SignedConsentList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: SignedConsentListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedConsent, setSelectedConsent] = useState<SignedConsent | null>(null);
  const [groupBy, setGroupBy] = useState<'none' | 'booking' | 'customer'>('none');

  const handleSort = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', value);
    router.push(`?${params.toString()}`);
  };

  const handleTimeFilter = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'all') {
      params.delete('where[createdAt][greater_than]');
    } else {
      const date = new Date();
      date.setDate(date.getDate() - parseInt(value));
      params.set('where[createdAt][greater_than]', date.toISOString());
    }
    router.push(`?${params.toString()}`);
  };

  const groupedData = useMemo(() => {
    if (groupBy === 'none') return { 'All Consents': data };

    return data.reduce((acc, consent) => {
      let key = 'Unknown';
      if (groupBy === 'booking') {
        const booking = consent.booking;
        key = booking ? (typeof booking === 'object' ? ((booking as any).code || booking.id) : booking) : 'No Booking';
      } else if (groupBy === 'customer') {
        const customer = consent.customer;
        key = customer ? (typeof customer === 'object' ? ((customer as any).fullName || (customer as any).name || customer.email) : 'Unknown Customer') : 'Unknown Customer';
      }
      if (!acc[key]) acc[key] = [];
      acc[key].push(consent);
      return acc;
    }, {} as Record<string, SignedConsent[]>);
  }, [data, groupBy]);

  // Navigation Logic for Quick View
  const siblings = useMemo(() => {
    if (!selectedConsent) return [];

    // Find all consents with the same booking ID
    const bookingId = typeof selectedConsent.booking === 'object'
      ? selectedConsent.booking.id
      : selectedConsent.booking;

    if (!bookingId) return [selectedConsent];

    return data.filter(c => {
      const cBookingId = typeof c.booking === 'object' ? c.booking.id : c.booking;
      return cBookingId === bookingId;
    }).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [selectedConsent, data]);

  const currentIndex = useMemo(() => {
    if (!selectedConsent) return -1;
    return siblings.findIndex(c => c.id === selectedConsent.id);
  }, [selectedConsent, siblings]);

  const handleNext = () => {
    if (currentIndex < siblings.length - 1) {
      setSelectedConsent(siblings[currentIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setSelectedConsent(siblings[currentIndex - 1]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick View Modal */}
      <Dialog open={!!selectedConsent} onOpenChange={(open) => !open && setSelectedConsent(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Quick View: Signed Consent</DialogTitle>
          </DialogHeader>
          {selectedConsent && (
            <SignedConsentDetailView
              consent={selectedConsent}
              isModal={true}
              onNext={handleNext}
              onPrev={handlePrev}
              hasNext={currentIndex < siblings.length - 1}
              hasPrev={currentIndex > 0}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Control Bar */}
      <div className="flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex flex-col sm:flex-row gap-2 w-full xl:w-auto flex-1">
          <div className="w-full sm:w-64">
            <SearchInput placeholder="Search consents..." />
          </div>

          <Select onValueChange={handleSort} defaultValue={searchParams.get('sort') || '-createdAt'}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="-createdAt">Newest First</SelectItem>
              <SelectItem value="createdAt">Oldest First</SelectItem>
            </SelectContent>
          </Select>

          <Select onValueChange={handleTimeFilter} defaultValue="all">
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="7">Last 7 Days</SelectItem>
              <SelectItem value="30">Last 30 Days</SelectItem>
              <SelectItem value="90">Last 3 Months</SelectItem>
            </SelectContent>
          </Select>

          <Select onValueChange={(val) => setGroupBy(val as any)} value={groupBy}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Group by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No Grouping</SelectItem>
              <SelectItem value="booking">Group by Booking</SelectItem>
              <SelectItem value="customer">Group by Customer</SelectItem>
            </SelectContent>
          </Select>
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
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No signed consents found</h3>
          <p className="text-gray-500">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedData).map(([groupTitle, groupItems]) => (
            <div key={groupTitle} className="space-y-4">
              {groupBy !== 'none' && (
                <div className="flex items-center gap-2 pb-2 border-b">
                  {groupBy === 'booking' ? <Calendar className="w-5 h-5 text-ivy-primary" /> : <User className="w-5 h-5 text-ivy-primary" />}
                  <h3 className="font-semibold text-lg text-gray-800">{groupTitle}</h3>
                  <Badge variant="secondary" className="ml-2">{groupItems.length}</Badge>
                </div>
              )}

              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {groupItems.map((consent) => (
                    <Card key={consent.id} className="hover:shadow-md transition-shadow group relative">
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
                            <DropdownMenuItem onClick={() => setSelectedConsent(consent)} className="cursor-pointer">
                              <Eye className="mr-2 h-4 w-4" /> Quick View
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/webapp/operations/signed-consents/${consent.id}`} className="cursor-pointer">
                                <FileText className="mr-2 h-4 w-4" /> Full Details
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-600">
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-2">
                            <FileText className="w-5 h-5 text-ivy-primary" />
                            <span className="font-medium text-gray-900 line-clamp-1">
                              {typeof consent.template === 'object' ? (consent.template as any)?.title : 'Consent Form'}
                            </span>
                          </div>
                        </div>
                        <div className="mb-4">
                          <Badge variant="outline">
                            {format(new Date(consent.createdAt), 'MMM d, yyyy')}
                          </Badge>
                        </div>

                        <div className="space-y-3 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4" />
                            <span className="line-clamp-1">
                              {typeof consent.customer === 'object' ? (consent.customer as any)?.fullName || (consent.customer as any)?.email : 'Unknown Customer'}
                            </span>
                          </div>
                          {consent.booking && (
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span>
                                Booking: {typeof consent.booking === 'object' ? (consent.booking as any)?.code || consent.booking.id : consent.booking}
                              </span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="rounded-md border bg-white">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Template</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Booking</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {groupItems.map((consent) => (
                        <TableRow key={consent.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-ivy-primary" />
                              {typeof consent.template === 'object' ? (consent.template as any)?.title : 'Consent Form'}
                            </div>
                          </TableCell>
                          <TableCell>
                            {typeof consent.customer === 'object' ? (consent.customer as any)?.fullName || (consent.customer as any)?.email : 'Unknown'}
                          </TableCell>
                          <TableCell>
                            {format(new Date(consent.createdAt), 'MMM d, yyyy')}
                          </TableCell>
                          <TableCell>
                            {consent.booking ? (typeof consent.booking === 'object' ? (consent.booking as any)?.code || consent.booking.id : consent.booking) : '-'}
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
                                <DropdownMenuItem onClick={() => setSelectedConsent(consent)} className="cursor-pointer">
                                  <Eye className="mr-2 h-4 w-4" /> Quick View
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link href={`/webapp/operations/signed-consents/${consent.id}`} className="cursor-pointer">
                                    <FileText className="mr-2 h-4 w-4" /> Full Details
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-red-600">
                                  <Trash2 className="mr-2 h-4 w-4" /> Delete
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
            </div>
          ))}
        </div>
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
