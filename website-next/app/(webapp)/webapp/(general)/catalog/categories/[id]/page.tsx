import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import CategoryDetailView from './_components/category-detail-view';
import { Metadata } from 'next';
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: 'Category Details | IVY Webapp',
};

export default async function CategoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const resolvedParams = await params;
  const payload = await getPayloadClient();

  try {
    // Fetch user with roles to check permissions
    const currentUser = await payload.findByID({
      collection: 'users',
      id: session.user.id,
      depth: 1,
    });

    if (!checkPermission(currentUser, 'catalog:categories:read')) {
      redirect('/webapp');
    }

    const category = await payload.findByID({
      collection: 'categories',
      id: resolvedParams.id,
      depth: 1,
    });

    if (!category) {
      return notFound();
    }

    return <CategoryDetailView category={category} />;
  } catch (error) {
    console.error("Error fetching category:", error);
    return notFound();
  }
}
