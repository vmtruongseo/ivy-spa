'use client'

import React, { useState } from 'react';
import { Post } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { FileText, Calendar, Tag, LayoutGrid, List, MoreHorizontal, Edit, Trash2, Filter, Eye } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useRouter, useSearchParams } from 'next/navigation';
import SearchInput from '@/components/admin/SearchInput';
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
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`?${params.toString()}`);
  };

  // Ensure data is an array
  const safeData = Array.isArray(data) ? data : [];

  if (safeData.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="w-full sm:w-72">
            <SearchInput placeholder="Search posts..." />
          </div>
        </div>
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No posts found</h3>
          <p className="text-gray-500 mb-4">Get started by creating a new blog post.</p>
          <Link href="/webapp/content/blogs/new">
            <Button>Create New Post</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="w-full sm:w-72">
          <SearchInput placeholder="Search posts..." />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 gap-1">
                <Filter className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Status</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleFilter('where[status][equals]', null)}>
                All Statuses
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('where[status][equals]', 'published')}>
                Published
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilter('where[status][equals]', 'draft')}>
                Draft
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex items-center border rounded-md overflow-hidden ml-2">
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-9 w-9 rounded-none px-0"
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <div className="w-[1px] h-9 bg-border" />
            <Button
              variant={viewMode === 'table' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-9 w-9 rounded-none px-0"
              onClick={() => setViewMode('table')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {safeData.map((post) => (
            <div key={post.id} className="group relative">
              <Link href={`/webapp/content/blogs/${post.id}`}>
                <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-ivy-primary" />
                        <span className="font-medium text-gray-900 line-clamp-1" title={(post.title as any)?.en || (post.title as any)?.vi || post.title}>
                          {(post.title as any)?.en || (post.title as any)?.vi || post.title || 'Untitled Post'}
                        </span>
                      </div>
                      <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                        {post.status}
                      </Badge>
                    </div>

                    <div className="space-y-3 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {post.publishedDate ? format(new Date(post.publishedDate), 'MMM d, yyyy') : 'Draft'}
                        </span>
                      </div>

                      {post.categories && (post.categories as any[]).length > 0 && (
                        <div className="flex items-center gap-2">
                          <Tag className="w-4 h-4" />
                          <div className="flex flex-wrap gap-1">
                            {(post.categories as any[]).slice(0, 2).map((cat: any, idx: number) => (
                              <span key={idx} className="bg-gray-100 px-2 py-0.5 rounded text-xs">
                                {cat.name?.en || cat.name?.vi || cat.name || 'Category'}
                              </span>
                            ))}
                            {(post.categories as any[]).length > 2 && (
                              <span className="text-xs text-gray-400">+{(post.categories as any[]).length - 2}</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>

              {/* Quick Actions */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full shadow-sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/webapp/content/blogs/${post.id}`}>
                        <Edit className="mr-2 h-4 w-4" /> Edit
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/blog/${post.slug}`} target="_blank">
                        <Eye className="mr-2 h-4 w-4" /> Preview
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Published Date</TableHead>
                  <TableHead>Categories</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {safeData.map((post) => (
                  <TableRow key={post.id}>
                    <TableCell className="font-medium">
                      <Link href={`/webapp/content/blogs/${post.id}`} className="hover:underline">
                        {(post.title as any)?.en || (post.title as any)?.vi || post.title || 'Untitled Post'}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                        {post.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {post.publishedDate ? format(new Date(post.publishedDate), 'MMM d, yyyy') : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {post.categories && (post.categories as any[]).slice(0, 2).map((cat: any, idx: number) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {cat.name?.en || cat.name?.vi || cat.name || 'Category'}
                          </Badge>
                        ))}
                        {post.categories && (post.categories as any[]).length > 2 && (
                          <span className="text-xs text-gray-500">+{(post.categories as any[]).length - 2}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/webapp/content/blogs/${post.id}`}>
                              <Edit className="mr-2 h-4 w-4" /> Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/blog/${post.slug}`} target="_blank">
                              <Eye className="mr-2 h-4 w-4" /> Preview
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {totalPages > 1 && (
        <ListPagination
          totalPages={totalPages}
          currentPage={currentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          showingCount={safeData.length}
        />
      )}
    </div>
  );
}
