import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import ServiceDetailView from './_components/service-detail-view';
import { Metadata } from 'next';
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: 'Service Details | IVY Webapp',
};

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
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

    if (!checkPermission(currentUser, 'catalog:services:read')) {
      redirect('/webapp');
    }

    const service = await payload.findByID({
      collection: 'services',
      id: resolvedParams.id,
      depth: 2,
    });

    if (!service) {
      return notFound();
    }

    return <ServiceDetailView service={service} />;
  } catch (error) {
    console.error("Error fetching service:", error);
    return notFound();
  }
}
