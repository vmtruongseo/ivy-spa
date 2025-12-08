import React from 'react';
import { getPayloadClient } from "@/lib/payload";
import { notFound, redirect } from 'next/navigation';
import { Metadata } from 'next';
import { auth } from "@/auth";
import { checkPermission } from "@/lib/permissions";
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Edit } from 'lucide-react';
import { RichText } from '@/components/ui/RichText';

export const metadata: Metadata = {
  title: 'Blog Details | IVY Webapp',
};

export default async function BlogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const resolvedParams = await params;
  const payload = await getPayloadClient();

  try {
    const currentUser = await payload.findByID({
      collection: 'users',
      id: session.user.id,
      depth: 1,
    });

    if (!checkPermission(currentUser, 'content:posts:read')) {
      redirect('/webapp');
    }

    const blog = await payload.findByID({
      collection: 'posts',
      id: resolvedParams.id,
      depth: 1,
    });

    if (!blog) {
      return notFound();
    }

    return (
      <div className="space-y-6 p-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Link href="/webapp/marketing/blogs">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold">{blog.title}</h1>
          </div>
          <Link href={`/webapp/marketing/blogs/${blog.id}/edit`}>
            <Button>
              <Edit className="mr-2 h-4 w-4" /> Edit Blog
            </Button>
          </Link>
        </div>

        <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow">
            {/* Cover Image */}
            {blog.image && typeof blog.image === 'object' && blog.image.url && (
                <div className="mb-8 aspect-video relative rounded-lg overflow-hidden">
                    <img 
                        src={blog.image.url} 
                        alt={blog.title} 
                        className="object-cover w-full h-full"
                    />
                </div>
            )}

            <div className="prose max-w-none">
                <RichText content={blog.content} />
            </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error fetching blog:", error);
    return notFound();
  }
}
