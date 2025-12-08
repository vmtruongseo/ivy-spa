'use client';

import React, { useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { 
  LayoutGrid, List as ListIcon, MoreHorizontal, 
  User, Phone, Mail, Star, Edit, Trash, Plus 
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import SearchInput from "@/components/admin/SearchInput";
import Pagination from "@/components/admin/Pagination";
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface Staff {
  id: string;
  name: string | { vi: string; en: string };
  title?: string | { vi: string; en: string };
  email?: string;
  phone?: string;
  roles?: any[];
  avatar?: any;
  status?: 'active' | 'inactive';
}

interface StaffListClientProps {
  data: Staff[];
  totalPages: number;
  currentPage: number;
}

const getStaffName = (name: string | { vi: string; en: string } | undefined) => {
    if (!name) return '';
    if (typeof name === 'string') return name;
    return name.vi || name.en || '';
};

const getStaffTitle = (title: string | { vi: string; en: string } | undefined) => {
    if (!title) return '';
    if (typeof title === 'string') return title;
    return title.vi || title.en || '';
};

export default function StaffListClient({
  data,
  totalPages,
  currentPage,
}: StaffListClientProps) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid'); // Default to grid for staff

  const handleViewDetails = (id: string) => {
    router.push(`/webapp/staff/${id}`);
  };

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex gap-2 flex-1 w-full max-w-md">
          <SearchInput placeholder="Search staff..." />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center border rounded-md bg-gray-50">
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-9 w-9", viewMode === 'table' && "bg-white shadow-sm")}
              onClick={() => setViewMode('table')}
            >
              <ListIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-9 w-9", viewMode === 'grid' && "bg-white shadow-sm")}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
          
          <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white" onClick={() => router.push('/admin/collections/staff/create')}>
            <Plus className="w-4 h-4 mr-2" />
            Add Staff
          </Button>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'table' ? (
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 font-medium border-b">
                <tr>
                  <th className="p-4">Staff Member</th>
                  <th className="p-4">Title</th>
                  <th className="p-4">Roles</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.length === 0 ? (
                   <tr><td colSpan={5} className="p-8 text-center text-gray-500">No staff found.</td></tr>
                ) : (
                  data.map(staff => (
                    <tr key={staff.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => handleViewDetails(staff.id)}>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-100">
                            {staff.avatar?.url ? (
                                <Image src={staff.avatar.url} alt={getStaffName(staff.name) || 'Staff'} fill className="object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-600 font-bold">
                                    {getStaffName(staff.name)?.charAt(0) || 'S'}
                                </div>
                            )}
                          </div>
                          <div className="font-medium text-gray-900">{getStaffName(staff.name)}</div>
                        </div>
                      </td>
                      <td className="p-4 text-gray-600">{getStaffTitle(staff.title)}</td>
                      <td className="p-4">
                        <div className="flex gap-1 flex-wrap">
                            {staff.roles?.map((role: any, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                    {role.name || role.slug || 'Role'}
                                </Badge>
                            ))}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1 text-xs text-gray-500">
                            {staff.phone && <div className="flex items-center gap-1"><Phone className="w-3 h-3" /> {staff.phone}</div>}
                            {staff.email && <div className="flex items-center gap-1"><Mail className="w-3 h-3" /> {staff.email}</div>}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleViewDetails(staff.id); }}>
                              <User className="w-4 h-4 mr-2" /> View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); window.open(`/admin/collections/staff/${staff.id}`, '_blank'); }}>
                              <Edit className="w-4 h-4 mr-2" /> Full Edit (CMS)
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {data.map(staff => (
            <Card 
              key={staff.id} 
              className="hover:shadow-md transition-shadow cursor-pointer overflow-hidden"
              onClick={() => handleViewDetails(staff.id)}
            >
              <div className="aspect-square relative bg-gray-100">
                {staff.avatar?.url ? (
                    <Image src={staff.avatar.url} alt={getStaffName(staff.name) || 'Staff'} fill className="object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-gray-300">
                        {getStaffName(staff.name)?.charAt(0) || 'S'}
                    </div>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-bold text-lg mb-1">{getStaffName(staff.name)}</h3>
                <p className="text-sm text-ivy-primary font-medium mb-2">{getStaffTitle(staff.title)}</p>
                
                <div className="flex gap-1 flex-wrap mb-4">
                    {staff.roles?.map((role: any, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                            {role.name || role.slug}
                        </Badge>
                    ))}
                </div>

                <div className="space-y-1 text-sm text-gray-500">
                    {staff.phone && <div className="flex items-center gap-2"><Phone className="w-3 h-3" /> {staff.phone}</div>}
                    {staff.email && <div className="flex items-center gap-2"><Mail className="w-3 h-3" /> {staff.email}</div>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Pagination totalPages={totalPages} currentPage={currentPage} />
    </div>
  );
}
