import React from 'react';
import PageHeader from '@/components/admin/PageHeader';
import GalleryEditor from '../_components/GalleryEditor';

export default function NewGalleryPage() {
  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Create New Gallery"
        description="Add a new transformation gallery"
        backHref="/webapp/content/galleries"
      />
      <GalleryEditor mode="create" />
    </div>
  );
}
