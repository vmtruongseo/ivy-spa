'use client';

import React, { useState, useTransition } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import {
  LayoutGrid, List as ListIcon, MoreHorizontal,
  User, Phone, Mail, Star, Edit, Trash, Plus, Trash2, MapPin, Filter
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import SearchInput from "@/components/admin/SearchInput";
import ListPagination from "@/components/admin/ListPagination";
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { DataTable } from "@/components/ui/data-table";
import { columns, Staff } from "./columns";
import { deleteStaffMembers } from "@/actions/staff";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Staff as PayloadStaff, Location } from '@/payload-types';

interface StaffListClientProps {
  data: PayloadStaff[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
  locations?: Location[];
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
  totalItems = 0,
  itemsPerPage = 12,
  locations = [],
}: StaffListClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid'); // Default to grid for staff
  const [rowSelection, setRowSelection] = useState({});
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleFilter = (type: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'all') {
      params.delete(type);
    } else {
      params.set(type, value);
    }
    params.set('page', '1');
    router.push(`${window.location.pathname}?${params.toString()}`);
  };

  const handleViewDetails = (id: string) => {
    router.push(`/webapp/staff/${id}`);
  };

  const handleBulkDelete = () => {
    const selectedIds = Object.keys(rowSelection);
    if (selectedIds.length === 0) return;

    startTransition(async () => {
      const result = await deleteStaffMembers(selectedIds);
      if (result.success) {
        toast.success(`Deleted ${selectedIds.length} staff members`);
        setRowSelection({});
        setShowDeleteDialog(false);
      } else {
        toast.error("Failed to delete staff members");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex gap-2 flex-1 w-full max-w-md">
          <SearchInput placeholder="Search staff..." />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" title="Filter by Location">
                <MapPin className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Filter by Location</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleFilter('location', 'all')}>
                All Locations
              </DropdownMenuItem>
              {locations.map((loc) => (
                <DropdownMenuItem key={typeof loc === 'string' ? loc : loc.id} onClick={() => handleFilter('location', typeof loc === 'string' ? loc : loc.id)}>
                  {typeof loc === 'string' ? 'Location' : loc.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {Object.keys(rowSelection).length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setShowDeleteDialog(true)}
              disabled={isPending}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete ({Object.keys(rowSelection).length})
            </Button>
          )}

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
          <DataTable
            columns={columns}
            data={data}
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {data.map(staff => (
            <Card
              key={staff.id}
              className="hover:shadow-md transition-shadow cursor-pointer overflow-hidden"
              onClick={() => handleViewDetails(staff.id)}
            >
              <div className="aspect-square relative bg-gray-100 group">
                {(staff.image as any)?.url ? (
                  <Image src={(staff.image as any).url} alt={getStaffName(staff.name) || 'Staff'} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-gray-300">
                    {getStaffName(staff.name)?.charAt(0) || 'S'}
                  </div>
                )}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8 bg-white/90 hover:bg-white shadow-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/webapp/staff/${staff.id}/edit`);
                    }}
                  >
                    <Edit className="h-4 w-4 text-gray-700" />
                  </Button>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-bold text-lg mb-1">{getStaffName(staff.name as any)}</h3>
                <p className="text-sm text-ivy-primary font-medium mb-2">{getStaffTitle(staff.title as any)}</p>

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

      <ListPagination
        totalPages={totalPages}
        currentPage={currentPage}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        showingCount={data.length}
      />

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete {Object.keys(rowSelection).length} staff members.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkDelete} className="bg-red-600 hover:bg-red-700">
              {isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
