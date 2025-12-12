import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound } from "next/navigation";
import StaffEditForm from '@/app/(webapp)/webapp/(general)/staff/_components/StaffEditForm';

export default async function StaffEditPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const payload = await getPayloadClient();
  const staffId = resolvedParams.id;

  const staff = await payload.findByID({
    collection: 'staff',
    id: staffId,
  });

  if (!staff) {
    notFound();
  }

  // Fetch roles for selection
  const { docs: roles } = await payload.find({
    collection: 'roles',
    limit: 100,
  });

  return (
    <div className="max-w-3xl mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Edit Staff Member</h1>
        <p className="text-muted-foreground">Update staff details and settings.</p>
      </div>
      
      <StaffEditForm staff={staff} availableRoles={roles} />
    </div>
  );
}
