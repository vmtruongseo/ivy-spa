import React from 'react';
import PageHeader from '@/components/admin/PageHeader';
import PromotionEditor from '../_components/PromotionEditor';

export default function NewPromotionPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="New Promotion"
        description="Create a new promotion"
        backHref="/webapp/marketing/promotions"
      />
      <PromotionEditor mode="create" />
    </div>
  );
}
