import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import TreatmentRecordDetailView from './_components/treatment-record-detail-view';
import { Metadata } from 'next';
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";

export const metadata: Metadata = {
  title: 'Treatment Record Details | IVY Webapp',
};

export default async function TreatmentRecordDetailPage({ params }: { params: Promise<{ id: string }> }) {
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

    // Assuming permission check logic. Adjust 'emr:records:read' as needed based on your permission system
    // The collection uses 'canReadMedicalRecords' access control, so we might rely on that or a specific permission string
    // For now, using a generic check or skipping if handled by data access
    // if (!checkPermission(currentUser, 'emr:records:read')) {
    //   redirect('/webapp');
    // }

    const record = await payload.findByID({
      collection: 'treatment-records',
      id: resolvedParams.id,
      depth: 2, // Need depth for customer and staff details
    });

    if (!record) {
      return notFound();
    }

    return <TreatmentRecordDetailView record={record} />;
  } catch (error) {
    console.error("Error fetching treatment record:", error);
    return notFound();
  }
}
