"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal, User, Edit, Phone, Mail } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Image from "next/image"
import Link from "next/link"
import { getLocalizedText } from '@/src/utils/localization';

const locale = 'vi'; // Default locale for columns, or get from context if possible (simplification for now)

export type Staff = {
  id: string;
  image?: any; // Relaxed to accept Payload Media type (object | string | null)
  name: string; // localized string or fallback
  title?: string | null; // localized string or fallback
  email?: string | null;
  phone?: string | null;
  location?: any; // Relaxed to accept string | Location object
  department?: string | null;
  roles?: any[];
  status?: 'active' | 'inactive' | 'off' | string | null | undefined; // Relaxed to match Payload types
};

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

export const columns: ColumnDef<Staff>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        onClick={(e) => e.stopPropagation()}
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: "Staff Member",
    cell: ({ row }) => {
      const staff = row.original;
      return (
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-100">
            {staff.image?.url ? (
              <Image src={staff.image.url} alt={getStaffName(staff.name) || 'Staff'} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-600 font-bold">
                {getStaffName(staff.name)?.charAt(0) || 'S'}
              </div>
            )}
          </div>
          <div className="flex flex-col">
            <div className="font-medium text-gray-900">{getStaffName(staff.name)}</div>
            {staff.title && (
              <span className="text-sm text-gray-500">{getLocalizedText(staff.title || '', locale)}</span>
            )}
          </div>
        </div>
      )
    },
  },
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => <div className="text-gray-600">{getStaffTitle(row.original.title || '')}</div>,
  },
  {
    accessorKey: "roles",
    header: "Roles",
    cell: ({ row }) => (
      <div className="flex gap-1 flex-wrap">
        {row.original.roles?.map((role: any, idx: number) => (
          <Badge key={idx} variant="outline" className="text-xs">
            {role.name || role.slug || 'Role'}
          </Badge>
        ))}
      </div>
    ),
  },
  {
    accessorKey: "contact",
    header: "Contact",
    cell: ({ row }) => {
      const staff = row.original;
      return (
        <div className="flex flex-col gap-1 text-xs text-gray-500">
          {staff.phone && <div className="flex items-center gap-1"><Phone className="w-3 h-3" /> {staff.phone}</div>}
          {staff.email && <div className="flex items-center gap-1"><Mail className="w-3 h-3" /> {staff.email}</div>}
        </div>
      )
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const staff = row.original

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => window.location.href = `/webapp/staff/${staff.id}`}>
              <User className="w-4 h-4 mr-2" /> View Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open(`/admin/collections/staff/${staff.id}`, '_blank')}>
              <Edit className="w-4 h-4 mr-2" /> Full Edit (CMS)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
