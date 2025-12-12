import React from 'react';
import PageHeader from '@/components/admin/PageHeader';

export default function EditBeautyJourneyPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Edit Beauty Journey"
        description="Feature coming soon..."
        backHref="/webapp/crm/beauty-journeys"
      />
      <div className="p-4 border rounded bg-gray-50 text-center text-gray-500">
        Editor not implemented yet.
      </div>
    </div>
  );
}
