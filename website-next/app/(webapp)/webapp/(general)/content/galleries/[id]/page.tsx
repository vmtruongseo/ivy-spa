import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

export default async function GalleryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let gallery;
  try {
    gallery = await payload.findByID({
      collection: 'galleries',
      id,
      depth: 2,
    });
  } catch (e) {
    notFound();
  }

  if (!gallery) notFound();

  const getImageSrc = (media: any) => {
      if (!media) return null;
      if (typeof media === 'string') return media;
      return media.url;
  }

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title={gallery.title}
        description={`Gallery ID: ${gallery.id}`}
        backHref="/webapp/content/galleries"
      >
        <Button asChild>
            <Link href={`/webapp/content/galleries/${gallery.id}/edit`}>
                Edit
            </Link>
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Transformation</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <h4 className="font-medium text-center text-gray-500">Before</h4>
                            <div className="relative aspect-[4/5] rounded-lg overflow-hidden border bg-gray-100">
                                {gallery.beforeImage ? (
                                    <Image 
                                        src={getImageSrc(gallery.beforeImage) || ''} 
                                        alt="Before" 
                                        fill 
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">No Image</div>
                                )}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-medium text-center text-gray-500">After</h4>
                            <div className="relative aspect-[4/5] rounded-lg overflow-hidden border bg-gray-100">
                                {gallery.afterImage ? (
                                    <Image 
                                        src={getImageSrc(gallery.afterImage) || ''} 
                                        alt="After" 
                                        fill 
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">No Image</div>
                                )}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-700 whitespace-pre-wrap">{gallery.description || 'No description provided.'}</p>
                </CardContent>
            </Card>
        </div>

        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <span className="text-sm text-gray-500 block">Service</span>
                        <span className="font-medium">
                            {typeof gallery.service === 'object' ? (gallery.service as any)?.name?.en || (gallery.service as any)?.name?.vi : 'N/A'}
                        </span>
                    </div>
                    <div>
                        <span className="text-sm text-gray-500 block">Customer</span>
                        <span className="font-medium">
                            {typeof gallery.customer === 'object' ? (gallery.customer as any)?.fullName || (gallery.customer as any)?.email : 'N/A'}
                        </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <span className="text-sm text-gray-500 block">Patient Age</span>
                            <span className="font-medium">{gallery.patientAge || 'N/A'}</span>
                        </div>
                        <div>
                            <span className="text-sm text-gray-500 block">Duration</span>
                            <span className="font-medium">{gallery.treatmentDuration || 'N/A'}</span>
                        </div>
                    </div>
                    
                    {gallery.tags && gallery.tags.length > 0 && (
                        <div>
                            <span className="text-sm text-gray-500 block mb-2">Tags</span>
                            <div className="flex flex-wrap gap-2">
                                {gallery.tags.map((tagItem: any, i: number) => (
                                    <Badge key={i} variant="secondary">
                                        {tagItem.tag}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
