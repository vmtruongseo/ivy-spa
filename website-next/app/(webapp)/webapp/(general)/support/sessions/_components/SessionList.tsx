'use client'

import React, { useState } from 'react';
import { ChatSession, Customer, Staff } from '@/payload-types';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { MessageSquare, User as UserIcon, Clock, AlertCircle, Search, Filter, LayoutGrid, List as ListIcon, MoreHorizontal, Eye, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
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
import { useRouter, useSearchParams } from 'next/navigation';
import SearchInput from '@/components/admin/SearchInput';

interface SessionListProps {
  data: ChatSession[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function SessionList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: SessionListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');

  const handleStatusFilter = (status: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status) {
      params.set('where[status][equals]', status);
    } else {
      params.delete('where[status][equals]');
    }
    params.set('page', '1');
    router.push(`?${params.toString()}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active_ai': return 'bg-blue-100 text-blue-800 hover:bg-blue-100';
      case 'waiting_agent': return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100';
      case 'active_agent': return 'bg-green-100 text-green-800 hover:bg-green-100';
      case 'closed': return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
      default: return 'bg-gray-100 text-gray-600 hover:bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 hover:bg-red-100';
      case 'medium': return 'bg-orange-100 text-orange-800 hover:bg-orange-100';
      case 'low': return 'bg-green-100 text-green-800 hover:bg-green-100';
      default: return 'bg-gray-100 text-gray-600 hover:bg-gray-100';
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className="space-y-6">
        {/* Control Bar */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <SearchInput placeholder="Search sessions..." />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleStatusFilter(null)}>
                  All Statuses
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusFilter('active_ai')}>
                  Active AI
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusFilter('waiting_agent')}>
                  Waiting Agent
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusFilter('active_agent')}>
                  Active Agent
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusFilter('closed')}>
                  Closed
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No chat sessions found</h3>
          <p className="text-gray-500">There are no active or closed chat sessions.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <SearchInput placeholder="Search sessions..." />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleStatusFilter(null)}>
                All Statuses
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleStatusFilter('active_ai')}>
                Active AI
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleStatusFilter('waiting_agent')}>
                Waiting Agent
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleStatusFilter('active_agent')}>
                Active Agent
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleStatusFilter('closed')}>
                Closed
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2 border rounded-md p-1 bg-gray-50">
          <Button
            variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('grid')}
            className="h-8 px-2"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'table' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('table')}
            className="h-8 px-2"
          >
            <ListIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((session) => {
            const customer = session.customer as Customer;
            const customerName = customer?.fullName || 'Guest';
            const assignedAgent = session.assignedAgent as Staff;
            const agentName = (assignedAgent?.name as any)?.en || (typeof assignedAgent?.name === 'string' ? assignedAgent.name : '-');

            return (
              <Card key={session.id} className="h-full hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <UserIcon className="w-4 h-4 text-gray-400" />
                      <CardTitle className="text-base">{customerName}</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(session.status || 'active_ai')}>
                        {session.status?.replace('_', ' ')}
                      </Badge>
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
                            <Link href={`/webapp/support/sessions/${session.id}`}>
                              <Eye className="mr-2 h-4 w-4" /> View Chat
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Source:</span>
                      <Badge variant="outline" className="capitalize">
                        {session.source?.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Assigned To:</span>
                      <span>{agentName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Priority:</span>
                      <Badge className={getPriorityColor(session.priority || 'low')}>
                        {session.priority}
                      </Badge>
                    </div>
                    <div className="flex justify-between text-xs text-gray-400 pt-2 border-t">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(session.createdAt).toLocaleDateString()}
                      </span>
                    </div>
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
                <TableHead>Customer</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((session) => {
                const customer = session.customer as Customer;
                const customerName = customer?.fullName || 'Guest';
                const assignedAgent = session.assignedAgent as Staff;
                const agentName = (assignedAgent?.name as any)?.en || (typeof assignedAgent?.name === 'string' ? assignedAgent.name : '-');

                return (
                  <TableRow key={session.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <UserIcon className="w-4 h-4 text-gray-400" />
                        {customerName}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {session.source?.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(session.status || 'active_ai')}>
                        {session.status?.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>{agentName}</TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(session.priority || 'low')}>
                        {session.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(session.createdAt).toLocaleDateString()}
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
                            <Link href={`/webapp/support/sessions/${session.id}`}>
                              <Eye className="mr-2 h-4 w-4" /> View Chat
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
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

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
