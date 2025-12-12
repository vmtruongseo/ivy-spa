import React from 'react';
import PageHeader from '@/components/admin/PageHeader';
import MembershipForm from '../_components/MembershipForm';

export default function NewMembershipPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Membership"
        description="Add a new membership tier to the system."
        backHref="/webapp/crm/memberships"
      />
      <MembershipForm />
    </div>
  );
}
