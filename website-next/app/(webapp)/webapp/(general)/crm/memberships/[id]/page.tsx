import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import PageHeader from '@/components/admin/PageHeader';
import MembershipForm from '../_components/MembershipForm';
import { notFound } from 'next/navigation';

interface EditMembershipPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMembershipPage({ params }: EditMembershipPageProps) {
  const { id } = await params;
  const payload = await getPayloadClient();

  const membership = await payload.findByID({
    collection: 'memberships',
    id,
  });

  if (!membership) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit Membership"
        description={`Edit details for ${membership.name}`}
        backHref="/webapp/crm/memberships"
      />
      <MembershipForm initialData={membership} isEditing />
    </div>
  );
}
