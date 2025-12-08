import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Image from 'next/image';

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

  return (
    <div className="space-y-6">
      <PageHeader
        title={blog.title}
        description={`Blog ID: ${blog.id}`}
        backHref="/webapp/content/blogs"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
            <Card>
            <CardHeader>
                <CardTitle>Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                <span className="font-semibold">Slug:</span> <code className="bg-gray-100 px-1 rounded">{blog.slug}</code>
                </div>
                <div>
                <span className="font-semibold">Excerpt:</span>
                <p className="mt-1 text-gray-600">{blog.excerpt}</p>
                </div>
                {/* Render rich text or content here if available, for now just raw or simple display */}
            </CardContent>
            </Card>
        </div>

        <div className="space-y-6">
            <Card>
            <CardHeader>
                <CardTitle>Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                <span className="font-semibold">Status:</span> <Badge>{blog.status}</Badge>
                </div>
                <div>
                <span className="font-semibold">Author:</span> {typeof blog.author === 'object' ? blog.author?.name : blog.author}
                </div>
                <div>
                <span className="font-semibold">Categories:</span> 
                <div className="flex flex-wrap gap-1 mt-1">
                    {Array.isArray(blog.categories) && blog.categories.map((cat: any, i: number) => (
                        <Badge key={i} variant="secondary">{typeof cat === 'object' ? cat.name : cat}</Badge>
                    ))}
                </div>
                </div>
                <div>
                <span className="font-semibold">Published Date:</span> {blog.publishedDate ? new Date(blog.publishedDate).toLocaleDateString() : 'N/A'}
                </div>
            </CardContent>
            </Card>

            {blog.image && typeof blog.image === 'object' && (
                <Card>
                    <CardHeader>
                        <CardTitle>Featured Image</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="relative aspect-video w-full overflow-hidden rounded-md">
                            <Image 
                                src={blog.image.url || ''} 
                                alt={blog.image.alt || blog.title}
                                fill
                                className="object-cover"
                            />
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
      </div>
       <Card>
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(blog, null, 2)}
            </pre>
          </CardContent>
        </Card>
    </div>
  );
}
