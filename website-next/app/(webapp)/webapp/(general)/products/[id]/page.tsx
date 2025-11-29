import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import ProductDetailView from './_components/product-detail-view';
import { Metadata } from 'next';
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: 'Product Details | IVY Webapp',
};

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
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

    if (!checkPermission(currentUser, 'catalog:products:read')) {
      redirect('/webapp');
    }

    const product = await payload.findByID({
      collection: 'products',
      id: resolvedParams.id,
      depth: 2,
    });

    if (!product) {
      return notFound();
    }

    return <ProductDetailView product={product} />;
  } catch (error) {
    console.error("Error fetching product:", error);
    return notFound();
  }
}
