'use client'

import React, { useState } from 'react';
import { Campaign } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { Mail, MessageSquare, Smartphone, Bell, Edit, Send, LayoutGrid, List, Filter, ArrowUpDown, Calendar, Users } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import SearchInput from "@/components/admin/SearchInput";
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
import { useRouter, useSearchParams } from 'next/navigation';

interface CampaignListProps {
  data: Campaign[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function CampaignList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: CampaignListProps) {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSort = (sort: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', sort);
    router.push(`${window.location.pathname}?${params.toString()}`);
  };

  const handleFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === 'all') {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.set('page', '1');
    router.push(`${window.location.pathname}?${params.toString()}`);
  };

  if (!data || data.length === 0) {
    return (
      <div className="space-y-6">
        {/* Control Bar (Empty State) */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
          <div className="flex gap-2 flex-1 w-full max-w-md">
            <SearchInput placeholder="Search campaigns..." />
          </div>
        </div>

        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          <Send className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No campaigns found</h3>
          <p className="text-gray-500">Start a new campaign to reach your customers.</p>
        </div>
      </div>
    );
  }

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="w-4 h-4" />;
      case 'sms': return <Smartphone className="w-4 h-4" />;
      case 'zalo': return <MessageSquare className="w-4 h-4" />;
      case 'push': return <Bell className="w-4 h-4" />;
      default: return <Send className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'bg-green-100 text-green-800 hover:bg-green-100';
      case 'scheduled': return 'bg-blue-100 text-blue-800 hover:bg-blue-100';
      case 'processing': return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100';
      case 'failed': return 'bg-red-100 text-red-800 hover:bg-red-100';
      case 'cancelled': return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
      default: return 'bg-gray-100 text-gray-600 hover:bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex gap-2 flex-1 w-full max-w-md">
          <SearchInput placeholder="Search campaigns..." />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" title="Filter">
                <Filter size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleFilter('status', 'all')}>All Status</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('status', 'draft')}>Draft</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('status', 'scheduled')}>Scheduled</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('status', 'sent')}>Sent</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Filter by Channel</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleFilter('type', 'all')}>All Channels</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('type', 'email')}>Email</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('type', 'sms')}>SMS</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('type', 'zalo')}>Zalo</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" title="Sort">
                <ArrowUpDown size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleSort('-createdAt')}>Newest First</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('createdAt')}>Oldest First</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('scheduledAt')}>Schedule Date</DropdownMenuItem>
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
        </div>
      </div>

      {viewMode === 'table' ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Audience</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((campaign) => (
                  <TableRow key={campaign.id}>
                    <TableCell className="font-medium">
                      <Link href={`/webapp/marketing/campaigns/${campaign.id}`} className="hover:underline">
                        {campaign.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 capitalize">
                        {getChannelIcon(campaign.type)}
                        {campaign.type}
                      </div>
                    </TableCell>
                    <TableCell className="capitalize">
                      {campaign.targetAudience === 'manual'
                        ? `Manual (${campaign.manualList?.length || 0})`
                        : campaign.targetAudience}
                    </TableCell>
                    <TableCell>
                      {campaign.scheduledAt
                        ? new Date(campaign.scheduledAt).toLocaleString()
                        : 'Not scheduled'}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(campaign.status || 'draft')}>
                        {campaign.status || 'draft'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/webapp/marketing/campaigns/${campaign.id}`}>
                          <Edit className="w-4 h-4" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((campaign) => (
            <Link href={`/webapp/marketing/campaigns/${campaign.id}`} key={campaign.id} className="block">
              <Card className="hover:shadow-md transition-shadow h-full">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2">
                      {getChannelIcon(campaign.type)}
                      <span className="font-medium text-gray-900">{campaign.name}</span>
                    </div>
                    <Badge className={getStatusColor(campaign.status || 'draft')}>
                      {campaign.status || 'draft'}
                    </Badge>
                  </div>

                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      <span className="capitalize">
                        {campaign.targetAudience === 'manual'
                          ? `Manual (${campaign.manualList?.length || 0})`
                          : campaign.targetAudience}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {campaign.scheduledAt
                          ? new Date(campaign.scheduledAt).toLocaleDateString()
                          : 'Not scheduled'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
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
