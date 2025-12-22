'use client'

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { BeautyJourney } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { Sparkles, User, Calendar, LayoutGrid, List, MoreHorizontal, Eye, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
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
import SearchInput from '@/components/admin/SearchInput';

interface BeautyJourneyListProps {
  data: BeautyJourney[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function BeautyJourneyList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: BeautyJourneyListProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
        <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900">No journeys found</h3>
        <p className="text-gray-500">Start tracking customer transformations.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="w-full sm:w-72">
          <SearchInput placeholder="Search journeys..." />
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

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((journey) => (
            <Card key={journey.id} className="hover:shadow-md transition-shadow group relative">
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
                      <Link href={`/webapp/crm/beauty-journeys/${journey.id}`}>
                        <Eye className="mr-2 h-4 w-4" /> View Details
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
                    <Sparkles className="w-5 h-5 text-ivy-primary" />
                    <span className="font-medium text-gray-900">{journey.title}</span>
                  </div>
                  <Badge variant={journey.isPublic ? 'default' : 'secondary'}>
                    {journey.isPublic ? 'Public' : 'Private'}
                  </Badge>
                </div>

                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>
                      {typeof journey.customer === 'object' ? (journey.customer as any)?.fullName || (journey.customer as any)?.email : 'Unknown Customer'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{format(new Date(journey.createdAt), 'MMM d, yyyy')}</span>
                  </div>
                  {journey.service && (
                    <div className="text-xs text-gray-500">
                      Service: {typeof journey.service === 'object' ? (journey.service as any).name : journey.service}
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
                <TableHead>Title</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((journey) => (
                <TableRow key={journey.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-ivy-primary" />
                      {journey.title}
                    </div>
                  </TableCell>
                  <TableCell>
                    {typeof journey.customer === 'object' ? (journey.customer as any)?.fullName || (journey.customer as any)?.email : 'Unknown Customer'}
                  </TableCell>
                  <TableCell>
                    {format(new Date(journey.createdAt), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell>
                    {journey.service && typeof journey.service === 'object' ? (journey.service as any).name : '-'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={journey.isPublic ? 'default' : 'secondary'}>
                      {journey.isPublic ? 'Public' : 'Private'}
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
                          <Link href={`/webapp/crm/beauty-journeys/${journey.id}`}>
                            <Eye className="mr-2 h-4 w-4" /> View Details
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
