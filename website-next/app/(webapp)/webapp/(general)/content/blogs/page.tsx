import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Metadata } from 'next';
import BlogList from './_components/BlogList';
import PageHeader from '@/components/admin/PageHeader';

export const metadata: Metadata = {
  title: 'Blogs | Content | IVY Beauty & Spa',
  description: 'Manage blog posts and articles',
};

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const page = Number(resolvedSearchParams?.page) || 1;
  const limit = 10;
  const payload = await getPayloadClient();

  // Debug: Check total count first
  const totalCount = await payload.count({ collection: 'posts' });
  console.log('DEBUG: Total posts in DB:', totalCount);

  const posts = await payload.find({
    collection: 'posts',
    limit,
    page,
    depth: 1,
    sort: '-publishedDate',
    overrideAccess: true,
    locale: 'en',
  });

  console.log('BlogsPage posts count:', posts.totalDocs);
  console.log('BlogsPage docs length:', posts.docs.length);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Blog Posts"
        description="Manage blog posts and articles"
        action={{
          label: "New Post",
          href: "/webapp/content/blogs/new"
        }}
      />

      <BlogList
        data={posts.docs || []}
        totalPages={posts.totalPages}
        currentPage={posts.page || 1}
        totalItems={posts.totalDocs}
      />
    </div>
  );
}
