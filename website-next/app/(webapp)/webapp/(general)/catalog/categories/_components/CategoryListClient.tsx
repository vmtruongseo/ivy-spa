'use client'

import React, { useState } from 'react';
import { Category } from '@/payload-types';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ListPagination from "@/components/admin/ListPagination";
import { Folder, Star, Layers, LayoutGrid, List, Filter, ArrowUpDown, Package, Zap, MoreHorizontal, Edit, Trash, Loader2, GripVertical } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import SearchInput from "@/components/admin/SearchInput";
import { toast } from "sonner";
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
import { bulkDeleteCategories, updateCategoryOrder } from '../actions';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface CategoryListProps {
    data: Category[];
    totalPages: number;
    currentPage: number;
    totalItems?: number;
    itemsPerPage?: number;
    stats?: Record<string, { products: number; services: number }>;
    permissions?: {
        canCreate: boolean;
        canUpdate: boolean;
        canDelete: boolean;
    };
}

export default function CategoryList({
    data,
    totalPages,
    currentPage,
    totalItems = 0,
    itemsPerPage = 12,
    stats = {},
    permissions = { canCreate: true, canUpdate: true, canDelete: true },
}: CategoryListProps) {
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
    const [items, setItems] = useState(data);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isDeleting, setIsDeleting] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();

    React.useEffect(() => {
        setItems(data);
    }, [data]);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setItems((items) => {
                const oldIndex = items.findIndex((item) => item.id === active.id);
                const newIndex = items.findIndex((item) => item.id === over.id);
                const newItems = arrayMove(items, oldIndex, newIndex);

                const updates = newItems.map((item, index) => ({
                    id: item.id,
                    order: index + ((currentPage - 1) * itemsPerPage)
                }));

                updateCategoryOrder(updates).then((res) => {
                    if (!res.success) {
                        toast.error('Failed to update order');
                    }
                });

                return newItems;
            });
        }
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === data.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(data.map((c) => c.id));
        }
    };

    const toggleSelectOne = (id: string) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
        );
    };

    const handleBulkDelete = async () => {
        if (selectedIds.length === 0) return;
        if (!confirm(`Delete ${selectedIds.length} categories? This cannot be undone.`)) return;

        setIsDeleting(true);
        try {
            const result = await bulkDeleteCategories(selectedIds);
            if (result.success) {
                toast.success(`Deleted ${result.deletedCount} categories`);
                setSelectedIds([]);
                router.refresh();
            } else {
                toast.error(result.message || 'Failed to delete categories');
            }
        } catch (error) {
            toast.error('Failed to delete categories');
        } finally {
            setIsDeleting(false);
        }
    };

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

    const getLocalized = (field: any) => {
        if (typeof field === 'string') return field;
        return field?.en || field?.vi || '';
    };

    const SortIcon = () => <ArrowUpDown size={14} className="ml-1 inline-block text-gray-400" />;

    if (!data || data.length === 0) {
        return (
            <div className="space-y-6">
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
            {/* Bulk Actions Bar */}
            {selectedIds.length > 0 && (
                <div className="bg-ivy-primary/10 border border-ivy-primary/20 p-4 rounded-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center gap-3">
                        <Badge variant="default" className="bg-ivy-primary text-white hover:bg-ivy-primary">
                            {selectedIds.length} Selected
                        </Badge>
                        <span className="text-sm text-gray-600">Apply actions to selected categories</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {permissions.canDelete && (
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={handleBulkDelete}
                                className="gap-2"
                                disabled={isDeleting}
                            >
                                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash className="w-4 h-4" />}
                                Delete Selected
                            </Button>
                        )}
                    </div>
                </div>
            )}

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
                            <DropdownMenuItem onClick={() => handleFilter('both')}>Both</DropdownMenuItem>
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
                            <DropdownMenuItem onClick={() => handleSort('order')}>Order</DropdownMenuItem>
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
                        <Card key={category.id} className="hover:shadow-md transition-shadow h-full relative">
                            <div className="absolute top-2 right-2 z-10">
                                <CategoryActions id={category.id} permissions={permissions} />
                            </div>
                            <Link href={`/webapp/catalog/categories/${category.id}`} className="block">
                                <CardContent className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-2">
                                            <Folder className="w-5 h-5 text-ivy-primary" />
                                            <span className="font-medium text-gray-900">
                                                {getLocalized(category.name)}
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
                                        <div className="text-xs text-gray-500">Slug: {category.slug}</div>
                                        {category.parent && (
                                            <div className="text-xs text-gray-500">
                                                Parent: {typeof category.parent === 'object' ? getLocalized(category.parent.name) : category.parent}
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
                            </Link>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="rounded-md border bg-white">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[40px]"></TableHead>
                                <TableHead className="w-[40px]">
                                    <Checkbox
                                        checked={selectedIds.length === items.length && items.length > 0}
                                        onCheckedChange={toggleSelectAll}
                                    />
                                </TableHead>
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
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <DndContext
                                sensors={sensors}
                                collisionDetection={closestCenter}
                                onDragEnd={handleDragEnd}
                            >
                                <SortableContext
                                    items={items.map(i => i.id)}
                                    strategy={verticalListSortingStrategy}
                                >
                                    {items.map((category) => (
                                        <SortableRow key={category.id} id={category.id}>
                                            <TableCell onClick={(e) => e.stopPropagation()}>
                                                <Checkbox
                                                    checked={selectedIds.includes(category.id)}
                                                    onCheckedChange={() => toggleSelectOne(category.id)}
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium cursor-pointer" onClick={() => router.push(`/webapp/catalog/categories/${category.id}`)}>
                                                <div className="flex items-center gap-2">
                                                    <Folder className="w-4 h-4 text-ivy-primary" />
                                                    {getLocalized(category.name)}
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
                                                {category.parent && (typeof category.parent === 'object' ? getLocalized(category.parent.name) : category.parent)}
                                            </TableCell>
                                            <TableCell>
                                                {category.isFeatured && (
                                                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                                                        Featured
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <CategoryActions id={category.id} permissions={permissions} />
                                            </TableCell>
                                        </SortableRow>
                                    ))}
                                </SortableContext>
                            </DndContext>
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


function SortableRow({ children, id }: { children: React.ReactNode; id: string }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.5 : 1,
        position: 'relative' as const,
    };

    return (
        <TableRow ref={setNodeRef} style={style} className={isDragging ? 'bg-blue-50' : 'hover:bg-gray-50'}>
            <TableCell width="40px" className="cursor-grab touch-none" {...attributes} {...listeners}>
                <GripVertical className="h-4 w-4 text-gray-400" />
            </TableCell>
            {children}
        </TableRow>
    );
}

function CategoryActions({ id, permissions }: { id: string; permissions: { canUpdate: boolean; canDelete: boolean } }) {
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        if (!confirm('Delete this category? This cannot be undone.')) return;
        setIsDeleting(true);
        try {
            const result = await bulkDeleteCategories([id]);
            if (result.success) {
                toast.success('Category deleted');
                router.refresh();
            } else {
                toast.error(result.message || 'Failed to delete');
            }
        } catch (error) {
            toast.error('Failed to delete');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isDeleting}>
                    {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {permissions.canUpdate && (
                    <DropdownMenuItem onClick={() => router.push(`/webapp/catalog/categories/${id}`)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                    </DropdownMenuItem>
                )}
                {permissions.canDelete && (
                    <DropdownMenuItem onClick={handleDelete} className="text-red-600">
                        <Trash className="mr-2 h-4 w-4" />
                        Delete
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
