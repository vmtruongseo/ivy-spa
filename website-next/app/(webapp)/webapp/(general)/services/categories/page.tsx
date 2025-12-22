import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { Metadata } from 'next';
import CategoryList from '../../catalog/categories/_components/CategoryListClient';
import PageHeader from '@/components/admin/PageHeader';

export const metadata: Metadata = {
    title: 'Service Categories | IVY Webapp',
    description: 'Manage service categories and organization.',
};

export default async function ServiceCategoriesPage({
    searchParams,
}: {
    searchParams: Promise<{ page?: string; limit?: string; sort?: string; query?: string }>;
}) {
    const resolvedSearchParams = await searchParams;
    const page = Number(resolvedSearchParams?.page) || 1;
    const limitParam = resolvedSearchParams?.limit;
    const limit = limitParam === 'all' ? 0 : (Number(limitParam) || 10);
    const sort = resolvedSearchParams?.sort || 'order';
    const query = resolvedSearchParams?.query || '';

    const payload = await getPayloadClient();

    // Construct where query
    const where: any = {
        and: [
            {
                or: [
                    { type: { equals: 'service' } },
                    { type: { equals: 'both' } },
                ],
            }
        ]
    };

    if (query) {
        where.and.push({
            or: [
                { name: { like: query } },
                { 'name.en': { like: query } },
                { 'name.vi': { like: query } },
                { slug: { like: query } },
            ]
        });
    }

    const categories = await payload.find({
        collection: 'categories',
        where,
        limit: limitParam === 'all' ? 0 : limit,
        page: limitParam === 'all' ? undefined : page,
        pagination: limitParam !== 'all',
        sort,
        depth: 1,
    });

    // Fetch stats for each category
    const stats: Record<string, { products: number; services: number }> = {};

    await Promise.all(categories.docs.map(async (cat: any) => {
        const [products, services] = await Promise.all([
            payload.count({
                collection: 'products',
                where: { category: { equals: cat.id } },
            }),
            payload.count({
                collection: 'services',
                where: { category: { equals: cat.id } },
            }),
        ]);

        stats[cat.id] = {
            products: products.totalDocs,
            services: services.totalDocs,
        };
    }));

    return (
        <div className="space-y-6 lg:p-6">
            <PageHeader
                title="Service Categories"
                description={`Manage categories for your service catalog (${categories.totalDocs} categories)`}
                action={{
                    label: "Add Category",
                    href: "/admin/collections/categories/create"
                }}
            />

            <CategoryList
                data={categories.docs}
                totalPages={categories.totalPages}
                currentPage={categories.page || 1}
                totalItems={categories.totalDocs}
                itemsPerPage={limit}
                stats={stats}
            />
        </div>
    );
}
