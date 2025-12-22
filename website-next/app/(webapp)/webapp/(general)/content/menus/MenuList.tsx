'use client'

import React from 'react';
import { Navigation } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Edit } from 'lucide-react';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import ListPagination from "@/components/admin/ListPagination";
import SearchInput from '@/components/admin/SearchInput';

interface MenuListProps {
  data: Navigation[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function MenuList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 10,
}: MenuListProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="w-72">
          <SearchInput placeholder="Search menus..." />
        </div>
      </div>

      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((menu) => (
              <TableRow key={menu.id}>
                <TableCell className="font-medium">{menu.title}</TableCell>
                <TableCell className="text-gray-500 capitalize">{menu.location || '-'}</TableCell>
                <TableCell className="text-gray-500">
                  {menu.items?.length || 0} items
                  {menu.items && menu.items.length > 0 && (
                    <span className="text-xs text-gray-400 ml-2">
                      ({menu.items.map(i => i.type).join(', ')})
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-gray-500">
                  {new Date(menu.updatedAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/webapp/content/menus/${menu.id}`}>
                        <Edit className="w-4 h-4" />
                      </Link>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                  No menus found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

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
