'use client'

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { Survey } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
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
import { ControlBar } from "@/components/webapp/ControlBar";
import { Checkbox } from "@/components/ui/checkbox";

interface SurveyListProps {
  data: Survey[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function SurveyList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: SurveyListProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === data.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(data.map(d => d.id));
    }
  };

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
      <ControlBar
        currentView={viewMode}
        onViewChange={setViewMode}
        selectedCount={selectedIds.length}
        onBulkAction={(action) => console.log(action, selectedIds)}
        placeholder="Search surveys..."
        sortOptions={[
          { label: "Newest First", value: "newest" },
          { label: "Oldest First", value: "oldest" },
          { label: "Rating (High-Low)", value: "rating-desc" },
        ]}
        filterOptions={[
          { label: "5 Stars", value: "5" },
          { label: "4 Stars", value: "4" },
          { label: "Negative (<3)", value: "negative" },
        ]}
      />

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((survey) => (
            <Card key={survey.id} className={cn("hover:shadow-md transition-shadow group relative", selectedIds.includes(survey.id) && "ring-2 ring-primary")}>
              <div className="absolute top-2 left-2 z-10">
                <Checkbox
                  checked={selectedIds.includes(survey.id)}
                  onCheckedChange={() => handleSelect(survey.id)}
                />
              </div>
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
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
                <TableHead className="w-[50px]">
                  <Checkbox
                    checked={selectedIds.length === data.length && data.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead>Booking</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((survey) => (
                <TableRow key={survey.id} className={selectedIds.includes(survey.id) ? "bg-muted/50" : ""}>
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.includes(survey.id)}
                      onCheckedChange={() => handleSelect(survey.id)}
                    />
                  </TableCell>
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
