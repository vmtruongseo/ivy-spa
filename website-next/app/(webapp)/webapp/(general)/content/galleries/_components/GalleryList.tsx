'use client'

import React, { useState } from 'react';
import { Gallery, Media, Service } from '@/payload-types';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { Image as ImageIcon, ArrowRight, LayoutGrid, List, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import Image from 'next/image';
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface GalleryListProps {
  data: Gallery[];
  totalPages: number;
  currentPage: number;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function GalleryList({
  data,
  totalPages,
  currentPage,
  totalItems = 0,
  itemsPerPage = 12,
}: GalleryListProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const router = useRouter();
  const searchParams = useSearchParams();

  if (!data || data.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="w-full sm:w-72">
            <SearchInput placeholder="Search galleries..." />
          </div>
        </div>
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
          <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No galleries found</h3>
          <p className="text-gray-500">Create a new gallery to showcase results.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border shadow-sm">
        <div className="w-full sm:w-72">
          <SearchInput placeholder="Search galleries..." />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center border rounded-md overflow-hidden">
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
          {data.map((gallery) => {
            const title = (gallery.title as any)?.en || (typeof gallery.title === 'string' ? gallery.title : 'Untitled');
            const beforeImage = gallery.beforeImage as Media;
            const afterImage = gallery.afterImage as Media;
            const service = gallery.service as Service;
            const serviceName = (service?.name as any)?.en || (typeof service?.name === 'string' ? service.name : null);

            return (
              <div key={gallery.id} className="group relative">
                <Link href={`/webapp/content/galleries/${gallery.id}`}>
                  <Card className="h-full hover:shadow-md transition-shadow overflow-hidden cursor-pointer">
                    <div className="aspect-video relative bg-gray-100 flex">
                      {/* Before Image */}
                      <div className="w-1/2 relative border-r border-white/20">
                        {beforeImage?.url ? (
                          <Image
                            src={beforeImage.url}
                            alt="Before"
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full bg-gray-200 text-xs text-gray-500">
                            Before
                          </div>
                        )}
                        <div className="absolute top-2 left-2 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded">
                          Before
                        </div>
                      </div>

                      {/* After Image */}
                      <div className="w-1/2 relative">
                        {afterImage?.url ? (
                          <Image
                            src={afterImage.url}
                            alt="After"
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full bg-gray-200 text-xs text-gray-500">
                            After
                          </div>
                        )}
                        <div className="absolute top-2 right-2 bg-primary/80 text-white text-[10px] px-1.5 py-0.5 rounded">
                          After
                        </div>
                      </div>
                    </div>

                    <CardHeader className="p-4 pb-2">
                      <CardTitle className="text-base line-clamp-1" title={title}>
                        {title}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="p-4 pt-0">
                      <div className="flex flex-wrap gap-2 mt-2">
                        {serviceName && (
                          <Badge variant="secondary" className="truncate max-w-full">
                            {serviceName}
                          </Badge>
                        )}
                        {gallery.patientAge && (
                          <Badge variant="outline">
                            Age: {gallery.patientAge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-3">
                        Added {new Date(gallery.createdAt).toLocaleDateString()}
                      </p>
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
                        <Link href={`/webapp/content/galleries/${gallery.id}`}>
                          <Edit className="mr-2 h-4 w-4" /> Edit
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Patient Age</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((gallery) => {
                  const title = (gallery.title as any)?.en || (typeof gallery.title === 'string' ? gallery.title : 'Untitled');
                  const service = gallery.service as Service;
                  const serviceName = (service?.name as any)?.en || (typeof service?.name === 'string' ? service.name : null);

                  return (
                    <TableRow key={gallery.id}>
                      <TableCell className="font-medium">
                        <Link href={`/webapp/content/galleries/${gallery.id}`} className="hover:underline">
                          {title}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {serviceName && (
                          <Badge variant="outline">
                            {serviceName}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {gallery.patientAge || '-'}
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
                              <Link href={`/webapp/content/galleries/${gallery.id}`}>
                                <Edit className="mr-2 h-4 w-4" /> Edit
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600">
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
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
          showingCount={data.length}
        />
      )}
    </div>
  );
}
