'use client'

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { Survey } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Pagination from "@/components/admin/Pagination";
import { MessageSquare, User, Star, LayoutGrid, List, MoreHorizontal, Eye, Trash2 } from 'lucide-react';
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

interface SurveyListProps {
  data: Survey[];
  totalPages: number;
  currentPage: number;
}

export default function SurveyList({ 
  data, 
  totalPages, 
  currentPage,
}: SurveyListProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
        <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900">No surveys found</h3>
        <p className="text-gray-500">Customer survey responses will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="w-full sm:w-72">
          <SearchInput placeholder="Search surveys..." />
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
          {data.map((survey) => (
            <Card key={survey.id} className="hover:shadow-md transition-shadow group relative">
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
                      <Link href={`/webapp/crm/surveys/${survey.id}`}>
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
                    <MessageSquare className="w-5 h-5 text-ivy-primary" />
                    <span className="font-medium text-gray-900">
                      {typeof survey.booking === 'object' ? (survey.booking as any)?.code || 'Survey' : 'Survey'}
                    </span>
                  </div>
                  <Badge variant="outline">
                    {format(new Date(survey.createdAt), 'MMM d, yyyy')}
                  </Badge>
                </div>

                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>
                      {typeof (survey as any).customer === 'object' ? ((survey as any).customer as any)?.fullName || ((survey as any).customer as any)?.email : 'Unknown Customer'}
                    </span>
                  </div>
                  
                  {(survey as any).rating && (
                    <div className="flex items-center gap-1 text-yellow-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="font-medium text-gray-900">{(survey as any).rating}/5</span>
                    </div>
                  )}

                  {(survey as any).feedback && (
                    <p className="text-xs text-gray-500 line-clamp-2 italic">
                      "{(survey as any).feedback}"
                    </p>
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
                <TableHead>Booking</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((survey) => (
                <TableRow key={survey.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-ivy-primary" />
                      {typeof survey.booking === 'object' ? (survey.booking as any)?.code || 'Survey' : 'Survey'}
                    </div>
                  </TableCell>
                  <TableCell>
                    {typeof (survey as any).customer === 'object' ? ((survey as any).customer as any)?.fullName || ((survey as any).customer as any)?.email : 'Unknown Customer'}
                  </TableCell>
                  <TableCell>
                    {format(new Date(survey.createdAt), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell>
                    {(survey as any).rating ? (
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="font-medium text-gray-900">{(survey as any).rating}/5</span>
                      </div>
                    ) : '-'}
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
                          <Link href={`/webapp/crm/surveys/${survey.id}`}>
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
        <Pagination totalPages={totalPages} currentPage={currentPage} />
      )}
    </div>
  );
}
