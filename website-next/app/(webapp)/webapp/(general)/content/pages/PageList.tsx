'use client'

import React, { useState } from 'react';
import { Page } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Eye, FileText, Globe, MoreHorizontal, ArrowUpDown } from 'lucide-react';
import Link from 'next/link';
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
import { Checkbox } from "@/components/ui/checkbox";
import ListPagination from "@/components/admin/ListPagination";
import SearchInput from '@/components/admin/SearchInput';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { deletePage, bulkDeletePages } from './delete-actions';
import { toast } from 'sonner';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';

interface PageListProps {
  data: Page[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function PageList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 10,
}: PageListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sorting helper
  const createSortQuery = (field: string) => {
    const currentSort = searchParams.get('sort');
    const isAsc = currentSort === field;
    return isAsc ? `-${field}` : field;
  };

  const handleSort = (field: string) => {
    const newSort = createSortQuery(field);
    const params = new URLSearchParams(searchParams);
    params.set('sort', newSort);
    router.push(`${pathname}?${params.toString()}`);
  };

  // Selection handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(data.map(p => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(item => item !== id));
    }
  };

  // Delete handlers
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this page?')) return;

    setIsDeleting(true);
    const result = await deletePage(id);
    setIsDeleting(false);

    if (result.success) {
      toast.success('Page deleted successfully');
      router.refresh();
    } else {
      toast.error('Failed to delete page');
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} pages?`)) return;

    setIsDeleting(true);
    const result = await bulkDeletePages(selectedIds);
    setIsDeleting(false);

    if (result.success) {
      toast.success('Pages deleted successfully');
      setSelectedIds([]);
      router.refresh();
    } else {
      toast.error('Failed to delete pages');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-72">
            <SearchInput placeholder="Search pages..." />
          </div>
          {selectedIds.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              disabled={isDeleting}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete ({selectedIds.length})
            </Button>
          )}
        </div>
        <div className="text-sm text-gray-500">
          Showing {data.length} pages
        </div>
      </div>

      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50/50">
            <TableRow>
              <TableHead className="w-[50px]">
                <Checkbox
                  checked={selectedIds.length === data.length && data.length > 0}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead className="w-[300px] font-montserrat font-semibold text-gray-700 cursor-pointer hover:bg-gray-100" onClick={() => handleSort('title')}>
                <div className="flex items-center gap-2">
                  Page Title
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
              <TableHead className="font-montserrat font-semibold text-gray-700 cursor-pointer hover:bg-gray-100" onClick={() => handleSort('slug')}>
                <div className="flex items-center gap-2">
                  URL Slug
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
              <TableHead className="font-montserrat font-semibold text-gray-700">Status</TableHead>
              <TableHead className="font-montserrat font-semibold text-gray-700 cursor-pointer hover:bg-gray-100" onClick={() => handleSort('updatedAt')}>
                <div className="flex items-center gap-2">
                  Last Updated
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </TableHead>
              <TableHead className="text-right font-montserrat font-semibold text-gray-700">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((page) => (
              <TableRow key={page.id} className="hover:bg-gray-50/50 transition-colors">
                <TableCell>
                  <Checkbox
                    checked={selectedIds.includes(page.id)}
                    onCheckedChange={(checked) => handleSelectOne(page.id, checked as boolean)}
                  />
                </TableCell>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-ivy-primary/10 flex items-center justify-center text-ivy-primary">
                      <FileText className="w-4 h-4" />
                    </div>
                    <span className="font-montserrat text-gray-900">{page.title}</span>
                  </div>
                </TableCell>
                <TableCell className="text-gray-500 font-mono text-sm">
                  <div className="flex items-center gap-1">
                    <Globe className="w-3 h-3 text-gray-400" />
                    /{page.slug}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className="bg-green-50 text-green-700 border-green-200 font-normal"
                  >
                    Published
                  </Badge>
                </TableCell>
                <TableCell className="text-gray-500 text-sm">
                  {new Date(page.updatedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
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
                        <Link href={`/${page.slug}`} target="_blank">
                          <Eye className="mr-2 h-4 w-4" />
                          View Live
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/webapp/content/pages/${page.id}`}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Page
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-red-600 focus:text-red-600"
                        onClick={() => handleDelete(page.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <FileText className="w-8 h-8 text-gray-300" />
                    <p>No pages found.</p>
                  </div>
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
