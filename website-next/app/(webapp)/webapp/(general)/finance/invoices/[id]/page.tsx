import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import InvoiceDetailView from './_components/invoice-detail-view';
import { Metadata } from 'next';
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: 'Invoice Details | IVY Webapp',
};

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const resolvedParams = await params;
  const payload = await getPayloadClient();

  try {
    const currentUser = await payload.findByID({
      collection: 'users',
      id: session.user.id,
      depth: 1,
    });

    // Check permissions - assuming 'finance:invoices:read' or similar
    // if (!checkPermission(currentUser, 'finance:invoices:read')) {
    //   redirect('/webapp');
    // }

    const invoice = await payload.findByID({
      collection: 'invoices',
      id: resolvedParams.id,
      depth: 2,
    });

    if (!invoice) {
      return notFound();
    }

    return <InvoiceDetailView invoice={invoice} />;
  } catch (error) {
    console.error("Error fetching invoice:", error);
    return notFound();
  }
}
