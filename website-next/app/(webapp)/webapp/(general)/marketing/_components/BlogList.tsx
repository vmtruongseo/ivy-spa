'use client'

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { Post } from '@/payload-types';
import { Button } from "@/components/ui/button";
import { Plus, MoreHorizontal, Eye, Edit, Trash, FileText, LayoutGrid, List } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import Image from 'next/image';
import Link from 'next/link';
import SearchInput from "@/components/admin/SearchInput";
import ListPagination from "@/components/admin/ListPagination";
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';

interface BlogListProps {
  data: Post[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function BlogList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: BlogListProps) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const getLocalized = (field: any) => {
    if (typeof field === 'string') return field;
    return field?.vi || field?.en || '';
  };

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex gap-2 flex-1 w-full max-w-md">
          <SearchInput placeholder="Search blogs..." />
        </div>

        <div className="flex gap-2 items-center">
          <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode('grid')}
              className={cn("h-8 px-2", viewMode === 'grid' && "bg-white shadow-sm")}
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode('list')}
              className={cn("h-8 px-2", viewMode === 'list' && "bg-white shadow-sm")}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>

          <Button size="sm" className="gap-2 bg-ivy-primary hover:bg-ivy-primary/90 text-white" onClick={() => router.push('/admin/collections/blogs/create')}>
            <Plus size={16} />
            <span className="hidden sm:inline">Create Post</span>
          </Button>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center h-64 text-gray-500">
              <p className="text-lg font-medium">No blog posts found</p>
            </div>
          ) : (
            data.map((blog) => (
              <Card key={blog.id} className="overflow-hidden hover:shadow-md transition-shadow flex flex-col group relative">
                <div className="relative aspect-video bg-gray-100">
                  {blog.image && typeof blog.image === 'object' && blog.image.url ? (
                    <Image
                      src={blog.image.url}
                      alt={getLocalized(blog.title)}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <FileText size={32} />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <BlogActions id={blog.id} slug={typeof blog.slug === 'string' ? blog.slug : undefined} variant="ghost" />
                  </div>
                </div>
                <CardContent className="p-4 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    {blog.categories && Array.isArray(blog.categories) && blog.categories.length > 0 && (
                      <div className="flex gap-1 flex-wrap">
                        {blog.categories.slice(0, 1).map((cat, idx) => {
                          if (typeof cat === 'object' && cat !== null) {
                            return (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {getLocalized(cat.name)}
                              </Badge>
                            );
                          }
                          return null;
                        })}
                      </div>
                    )}
                    <span className="text-xs text-gray-500">
                      {blog.publishedDate ? format(new Date(blog.publishedDate), 'MMM d, yyyy') : 'Draft'}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2" title={getLocalized(blog.title)}>
                    {getLocalized(blog.title)}
                  </h3>
                  <p className="text-sm text-gray-500 line-clamp-3 mt-auto">
                    {getLocalized(blog.excerpt)}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      ) : (
        <div className="rounded-md border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center h-32 text-gray-500">
                    No blog posts found.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((blog) => (
                  <TableRow key={blog.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                          {blog.image && typeof blog.image === 'object' && blog.image.url ? (
                            <Image
                              src={blog.image.url}
                              alt={getLocalized(blog.title)}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                              <FileText size={16} />
                            </div>
                          )}
                        </div>
                        <span className="line-clamp-1" title={getLocalized(blog.title)}>
                          {getLocalized(blog.title)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {blog.categories && Array.isArray(blog.categories) && blog.categories.length > 0 && (
                        <div className="flex gap-1 flex-wrap">
                          {blog.categories.slice(0, 2).map((cat, idx) => {
                            if (typeof cat === 'object' && cat !== null) {
                              return (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {getLocalized(cat.name)}
                                </Badge>
                              );
                            }
                            return null;
                          })}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {blog.publishedDate ? (
                        <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                          {format(new Date(blog.publishedDate), 'MMM d, yyyy')}
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Draft</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <BlogActions id={blog.id} slug={typeof blog.slug === 'string' ? blog.slug : undefined} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Pagination */}
      <div className="mt-auto pt-4 border-t">
        <ListPagination
          totalPages={totalPages}
          currentPage={currentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          showingCount={data.length}
        />
      </div>
    </div>
  );
}

function BlogActions({ id, slug, variant = "ghost" }: { id: string, slug?: string, variant?: "ghost" | "secondary" }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} className="h-8 w-8 p-0 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        {slug && (
          <DropdownMenuItem asChild>
            <Link href={`/blog/${slug}`} target="_blank" className="flex items-center cursor-pointer">
              <Eye className="mr-2 h-4 w-4" /> View Public
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild>
          <Link href={`/webapp/marketing/blogs/${id}/edit`} className="flex items-center cursor-pointer">
            <Edit className="mr-2 h-4 w-4" /> Quick Edit
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/admin/collections/blogs/${id}`} target="_blank" className="flex items-center cursor-pointer">
            <FileText className="mr-2 h-4 w-4" /> Full Edit (CMS)
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-red-600 cursor-pointer">
          <Trash className="mr-2 h-4 w-4" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
