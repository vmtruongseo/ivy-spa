import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function PopupDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let popup;
  try {
    popup = await payload.findByID({
      collection: 'popups',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!popup) notFound();

  const title = (popup.title as any)?.en || (typeof popup.title === 'string' ? popup.title : 'Untitled');

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={`Popup ID: ${popup.id}`}
        backHref="/webapp/marketing/popups"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Status:</span> <Badge>{popup.isActive ? 'Active' : 'Inactive'}</Badge>
            </div>
            <div>
              <span className="font-semibold">Start Date:</span> {popup.startDate ? new Date(popup.startDate).toLocaleDateString() : 'N/A'}
            </div>
             <div>
              <span className="font-semibold">End Date:</span> {popup.endDate ? new Date(popup.endDate).toLocaleDateString() : 'N/A'}
            </div>
          </CardContent>
        </Card>

        <Card>
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(popup, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
