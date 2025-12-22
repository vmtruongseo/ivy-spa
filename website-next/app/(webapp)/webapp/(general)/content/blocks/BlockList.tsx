'use client'

import React from 'react';
import { Block } from '@/payload-types';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Eye, Box } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { deleteBlock } from './actions';
import { toast } from 'sonner';

interface BlockListProps {
  data: Block[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function BlockList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 10,
}: BlockListProps) {
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this block?')) return;

    const result = await deleteBlock(id);
    if (result.success) {
      toast.success('Block deleted successfully');
    } else {
      toast.error('Failed to delete block: ' + result.error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="w-72">
          <SearchInput placeholder="Search blocks..." />
        </div>
      </div>

      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Block Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((block) => (
              <TableRow key={block.id}>
                <TableCell className="font-medium flex items-center gap-2">
                  <Box className="w-4 h-4 text-gray-400" />
                  {block.name}
                </TableCell>
                <TableCell>
                  {block.content && block.content.length > 0 ? (
                    <Badge variant="outline">
                      {block.content[0].blockType}
                    </Badge>
                  ) : (
                    <span className="text-gray-400 text-sm">Empty</span>
                  )}
                </TableCell>
                <TableCell className="text-gray-500">
                  {new Date(block.updatedAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/webapp/content/blocks/${block.id}/preview`} title="Preview">
                        <Eye className="w-4 h-4" />
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/webapp/content/blocks/${block.id}`} title="Edit">
                        <Edit className="w-4 h-4" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(block.id)}
                      title="Delete"
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                  No blocks found.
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
