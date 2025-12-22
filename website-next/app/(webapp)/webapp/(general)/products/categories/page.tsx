import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Pencil, ArrowLeft, FolderOpen } from 'lucide-react';

export const metadata: Metadata = {
    title: 'Product Categories | IVY Webapp',
    description: 'Manage product categories and organization.',
};

export default async function ProductCategoriesPage() {
    const payload = await getPayloadClient();

    const { docs: categories, totalDocs } = await payload.find({
        collection: 'categories',
        where: {
            or: [
                { type: { equals: 'product' } },
                { type: { equals: 'both' } },
            ],
        },
        limit: 100,
        sort: 'order',
        depth: 0,
    });

    return (
        <div className="h-[calc(100vh-6rem)] flex flex-col p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <Link href="/webapp/products">
                        <Button variant="ghost" size="sm">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Products
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Product Categories</h1>
                        <p className="text-gray-500">Manage categories for your product catalog ({totalDocs} categories)</p>
                    </div>
                </div>
                <Link href="/admin/collections/categories/create">
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Category
                    </Button>
                </Link>
            </div>

            <div className="border rounded-lg bg-white flex-1 overflow-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[50px]">#</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Slug</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Order</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {categories.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                                    <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                    No categories found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            categories.map((cat: any, index: number) => (
                                <TableRow key={cat.id}>
                                    <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                                    <TableCell className="font-medium">{cat.name}</TableCell>
                                    <TableCell className="text-muted-foreground font-mono text-sm">{cat.slug}</TableCell>
                                    <TableCell>
                                        <Badge variant={cat.type === 'product' ? 'default' : 'secondary'}>
                                            {cat.type}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{cat.order ?? '-'}</TableCell>
                                    <TableCell className="text-right">
                                        <Link href={`/admin/collections/categories/${cat.id}`}>
                                            <Button variant="ghost" size="sm">
                                                <Pencil className="w-4 h-4 mr-1" />
                                                Edit
                                            </Button>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
