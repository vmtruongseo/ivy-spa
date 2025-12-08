import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from 'next/image';

export default async function GalleryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let gallery;
  try {
    gallery = await payload.findByID({
      collection: 'galleries',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!gallery) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={gallery.title}
        description={`Gallery ID: ${gallery.id}`}
        backHref="/webapp/content/galleries"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Service:</span> {typeof gallery.service === 'object' ? (gallery.service as any)?.name?.en : gallery.service}
            </div>
            <div>
              <span className="font-semibold">Description:</span> {gallery.description}
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
                {gallery.beforeImage && (
                    <div>
                        <span className="font-semibold block mb-2">Before</span>
                        <div className="relative aspect-square rounded overflow-hidden border">
                             {/* Note: Assuming Media object structure. Adjust if string URL */}
                             <Image 
                                src={(gallery.beforeImage as any)?.url || ''} 
                                alt="Before" 
                                fill 
                                className="object-cover"
                             />
                        </div>
                    </div>
                )}
                 {gallery.afterImage && (
                    <div>
                        <span className="font-semibold block mb-2">After</span>
                        <div className="relative aspect-square rounded overflow-hidden border">
                             <Image 
                                src={(gallery.afterImage as any)?.url || ''} 
                                alt="After" 
                                fill 
                                className="object-cover"
                             />
                        </div>
                    </div>
                )}
            </div>
          </CardContent>
        </Card>

        <Card>
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(gallery, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
