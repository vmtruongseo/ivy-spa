import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import BlogEditor from '../_components/BlogEditor';

export default async function BlogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let blog;
  try {
    blog = await payload.findByID({
      collection: 'posts',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!blog) notFound();

  const categories = await payload.find({
    collection: 'categories',
    limit: 100,
  });

  const users = await payload.find({
    collection: 'users',
    limit: 100,
  });

  return (
    <BlogEditor 
      post={blog}
      categories={categories.docs} 
      users={users.docs} 
    />
  );
}
