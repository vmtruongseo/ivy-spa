'use client'

import React, { useState } from 'react';
import { Category } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { Folder, Star, Layers, LayoutGrid, List, Filter, ArrowUpDown, Package, Zap } from 'lucide-react';
import { Button } from "@/components/ui/button";
import SearchInput from "@/components/admin/SearchInput";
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

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

interface CategoryListProps {
    data: Category[];
    totalPages: number;
    currentPage: number;
    totalItems?: number;
    itemsPerPage?: number;
    stats?: Record<string, { products: number; services: number }>;
}

export default function CategoryList({
    data,
    totalPages,
    currentPage,
    totalItems = 0,
    itemsPerPage = 12,
    stats = {},
}: CategoryListProps) {
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
    const router = useRouter();
    const searchParams = useSearchParams();

    const handleSort = (sort: string) => {
        const params = new URLSearchParams(searchParams);
        const currentSort = params.get('sort');
        if (currentSort === sort) {
            params.set('sort', `-${sort}`);
        } else {
            params.set('sort', sort);
        }
        router.push(`${window.location.pathname}?${params.toString()}`);
    };

    const handleFilter = (type: string) => {
        const params = new URLSearchParams(searchParams);
        if (type === 'all') {
            params.delete('type');
        } else {
            params.set('type', type);
        }
        params.set('page', '1');
        router.push(`${window.location.pathname}?${params.toString()}`);
    };

    const SortIcon = () => <ArrowUpDown size={14} className="ml-1 inline-block text-gray-400" />;

    if (!data || data.length === 0) {
        return (
            <div className="space-y-6">
                {/* Control Bar (Empty State) */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
                    <div className="flex gap-2 flex-1 w-full max-w-md">
                        <SearchInput placeholder="Search categories..." />
                    </div>
                </div>

                <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                    <Folder className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">No categories found</h3>
                    <p className="text-gray-500">Get started by adding a new category.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Control Bar */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-lg border shadow-sm">
                <div className="flex gap-2 flex-1 w-full max-w-md">
                    <SearchInput placeholder="Search categories..." />

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon" title="Filter">
                                <Filter size={16} />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                            <DropdownMenuLabel>Filter by Type</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleFilter('all')}>All Types</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleFilter('service')}>Service</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleFilter('product')}>Product</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon" title="Sort">
                                <ArrowUpDown size={16} />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                            <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleSort('-createdAt')}>Newest First</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleSort('createdAt')}>Oldest First</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleSort('name')}>Name A-Z</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                <div className="flex gap-2 items-center">
                    <div className="flex items-center border rounded-md bg-gray-50 p-1">
                        <Button
                            variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                            size="sm"
                            className="h-8 px-2"
                            onClick={() => setViewMode('table')}
                        >
                            <List size={16} />
                        </Button>
                        <Button
                            variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                            size="sm"
                            className="h-8 px-2"
                            onClick={() => setViewMode('grid')}
                        >
                            <LayoutGrid size={16} />
                        </Button>
                    </div>
                </div>
            </div>

            {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {data.map((category) => (
                        <Link href={`/webapp/catalog/categories/${category.id}`} key={category.id} className="block">
                            <Card className="hover:shadow-md transition-shadow h-full">
                                <CardContent className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-2">
                                            <Folder className="w-5 h-5 text-ivy-primary" />
                                            <span className="font-medium text-gray-900">
                                                {(category.name as any)?.en || (category.name as any)?.vi || category.name}
                                            </span>
                                        </div>
                                        {category.isFeatured && (
                                            <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">
                                                <Star className="w-3 h-3 mr-1 fill-current" />
                                                Featured
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="space-y-3 text-sm text-gray-600">
                                        <div className="flex items-center gap-2">
                                            <Layers className="w-4 h-4" />
                                            <span className="capitalize">{category.type}</span>
                                        </div>

                                        <div className="text-xs text-gray-500">
                                            Slug: {category.slug}
                                        </div>

                                        {category.parent && (
                                            <div className="text-xs text-gray-500">
                                                Parent: {typeof category.parent === 'object' ? (category.parent.name as any)?.en || category.parent.name : category.parent}
                                            </div>
                                        )}

                                        <div className="flex gap-4 pt-2 border-t mt-2">
                                            <div className="flex items-center gap-1 text-xs text-gray-500" title="Products">
                                                <Package size={12} />
                                                <span>{stats[category.id]?.products || 0}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-xs text-gray-500" title="Services">
                                                <Zap size={12} />
                                                <span>{stats[category.id]?.services || 0}</span>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="rounded-md border bg-white">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('name')}>
                                    Name <SortIcon />
                                </TableHead>
                                <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('type')}>
                                    Type <SortIcon />
                                </TableHead>
                                <TableHead>Stats</TableHead>
                                <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('slug')}>
                                    Slug <SortIcon />
                                </TableHead>
                                <TableHead>Parent</TableHead>
                                <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('isFeatured')}>
                                    Featured <SortIcon />
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.map((category) => (
                                <TableRow key={category.id} className="cursor-pointer hover:bg-gray-50" onClick={() => router.push(`/webapp/catalog/categories/${category.id}`)}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2">
                                            <Folder className="w-4 h-4 text-ivy-primary" />
                                            {(category.name as any)?.en || (category.name as any)?.vi || category.name}
                                        </div>
                                    </TableCell>
                                    <TableCell className="capitalize">{category.type}</TableCell>
                                    <TableCell>
                                        <div className="flex gap-3 text-xs text-gray-500">
                                            <span className="flex items-center gap-1"><Package size={12} /> {stats[category.id]?.products || 0}</span>
                                            <span className="flex items-center gap-1"><Zap size={12} /> {stats[category.id]?.services || 0}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{category.slug}</TableCell>
                                    <TableCell>
                                        {category.parent && (typeof category.parent === 'object' ? (category.parent.name as any)?.en || category.parent.name : category.parent)}
                                    </TableCell>
                                    <TableCell>
                                        {category.isFeatured && (
                                            <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                                                Featured
                                            </Badge>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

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
