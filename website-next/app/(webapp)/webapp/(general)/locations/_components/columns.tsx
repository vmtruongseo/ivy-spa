"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { MapPin, Phone, Mail, Star } from "lucide-react";
import Link from "next/link";
import { LocationActions } from "./location-actions";

export type Location = {
  id: string;
  name: string;
  type: 'physical' | 'virtual';
  isPrimary: boolean;
  address?: {
    street?: string;
    city?: string;
    province?: string;
  };
  contact?: {
    phone?: string;
    email?: string;
  };
  status: 'active' | 'inactive' | 'maintenance';
  updatedAt: string;
};

export const columns: ColumnDef<Location>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => {
      const isPrimary = row.original.isPrimary;
      return (
        <div className="flex flex-col">
          <div className="flex items-center gap-2 font-medium">
            {row.getValue("name")}
            {isPrimary && (
              <Badge variant="secondary" className="h-5 px-1.5 text-[10px] bg-yellow-100 text-yellow-800 border-yellow-200">
                <Star className="w-3 h-3 mr-1 fill-yellow-500 text-yellow-500" />
                Primary
              </Badge>
            )}
          </div>
          <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
            <MapPin className="w-3 h-3" />
            {row.original.address?.city || 'N/A'}, {row.original.address?.province || ''}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "type",
    header: "Type",
    cell: ({ row }) => {
      const type = row.getValue("type") as string;
      return (
        <Badge variant={type === 'physical' ? 'default' : 'outline'}>
          {type === 'physical' ? 'Physical Branch' : 'Virtual / Online'}
        </Badge>
      );
    },
  },
  {
    accessorKey: "contact",
    header: "Contact",
    cell: ({ row }) => {
      const contact = row.original.contact;
      return (
        <div className="flex flex-col gap-1 text-sm">
          {contact?.phone && (
            <div className="flex items-center gap-1">
              <Phone className="w-3 h-3 text-muted-foreground" />
              <span>{contact.phone}</span>
            </div>
          )}
          {contact?.email && (
            <div className="flex items-center gap-1">
              <Mail className="w-3 h-3 text-muted-foreground" />
              <span className="truncate max-w-[150px]">{contact.email}</span>
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      return (
        <Badge 
          variant={status === 'active' ? 'default' : status === 'maintenance' ? 'secondary' : 'outline'}
          className={`capitalize ${status === 'active' ? 'bg-green-600 hover:bg-green-700' : status === 'maintenance' ? 'bg-yellow-500 hover:bg-yellow-600 text-white' : ''}`}
        >
          {status}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      return <LocationActions id={row.original.id} />;
    },
  },
];
