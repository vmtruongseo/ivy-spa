import React from 'react';
import PageHeader from '@/components/admin/PageHeader';
import PartnerEditor from '../_components/PartnerEditor';

export default function NewPartnerPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="New Partner"
        description="Add a new partner"
        backHref="/webapp/content/partners"
      />
      <PartnerEditor mode="create" />
    </div>
  );
}
