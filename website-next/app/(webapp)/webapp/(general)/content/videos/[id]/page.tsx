import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function VideoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let video;
  try {
    video = await payload.findByID({
      collection: 'videos',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!video) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={video.title}
        description={`Video ID: ${video.id}`}
        backHref="/webapp/content/videos"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Category:</span> <Badge variant="outline">{video.category}</Badge>
            </div>
            <div>
              <span className="font-semibold">Duration:</span> {video.duration}
            </div>
            <div>
              <span className="font-semibold">Featured:</span> {video.featured ? 'Yes' : 'No'}
            </div>
             <div>
              <span className="font-semibold">URL:</span> <a href={video.url} target="_blank" className="text-blue-600 hover:underline break-all">{video.url}</a>
            </div>
             <div>
              <span className="font-semibold">Description:</span>
              <p className="mt-1 text-sm text-gray-600">{video.description}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(video, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
