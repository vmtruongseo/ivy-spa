import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import BlogEditor from '../../../_components/BlogEditor';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Edit Blog | IVY Webapp',
  description: 'Edit blog post.',
};

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();

  const blog = await payload.findByID({
    collection: 'posts',
    id,
    depth: 1,
  });

  if (!blog) {
    notFound();
  }

  const { docs: categories } = await payload.find({
    collection: 'categories',
    limit: 100,
    sort: 'name',
  });

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 font-playfair">Edit Blog Post</h1>
        <p className="text-gray-500">Update content and SEO settings.</p>
      </div>
      
      <BlogEditor 
        blog={blog} 
        categories={categories}
      />
    </div>
  );
}
