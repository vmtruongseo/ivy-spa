import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from 'next/image';

export default async function MediaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let media;
  try {
    media = await payload.findByID({
      collection: 'media',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!media) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={media.alt || media.filename || 'Media Item'}
        description={`Media ID: ${media.id}`}
        backHref="/webapp/content/media"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center bg-gray-50 p-6 rounded">
             {media.mimeType?.startsWith('image/') ? (
                 <div className="relative w-full h-64 md:h-96">
                    <Image 
                        src={media.url || ''} 
                        alt={media.alt || 'Media'} 
                        fill 
                        className="object-contain"
                    />
                 </div>
             ) : (
                 <div className="text-center p-10">
                     <p className="text-lg font-semibold">{media.filename}</p>
                     <p className="text-sm text-gray-500">{media.mimeType}</p>
                 </div>
             )}
          </CardContent>
        </Card>

        <Card>
           <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Filename:</span> {media.filename}
            </div>
            <div>
              <span className="font-semibold">Size:</span> {media.filesize ? (media.filesize / 1024).toFixed(2) + ' KB' : 'N/A'}
            </div>
            <div>
              <span className="font-semibold">Dimensions:</span> {media.width} x {media.height}
            </div>
             <div>
              <span className="font-semibold">Mime Type:</span> {media.mimeType}
            </div>
             <div>
              <span className="font-semibold">URL:</span> <a href={media.url || '#'} target="_blank" className="text-blue-600 hover:underline break-all">{media.url}</a>
            </div>
          </CardContent>
        </Card>
        
         <Card className="md:col-span-2">
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(media, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
