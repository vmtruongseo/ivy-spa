import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import BlogEditor from '../_components/BlogEditor';

export default async function NewBlogPage() {
  const payload = await getPayloadClient();
  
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
      categories={categories.docs} 
      users={users.docs} 
    />
  );
}
