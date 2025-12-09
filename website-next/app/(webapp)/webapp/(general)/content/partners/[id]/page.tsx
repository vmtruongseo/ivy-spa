import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from 'next/image';
import { Media } from '@/payload-types';

export default async function PartnerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let partner;
  try {
    partner = await payload.findByID({
      collection: 'partners',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!partner) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={partner.name}
        description={`Partner ID: ${partner.id}`}
        backHref="/webapp/content/partners"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold block mb-1">Logo:</span>
              {partner.logo && typeof partner.logo !== 'string' && (partner.logo as Media).url ? (
                <div className="relative w-32 h-32 border rounded bg-gray-50">
                  <Image 
                    src={(partner.logo as Media).url || ''} 
                    alt={partner.name}
                    fill
                    className="object-contain p-2"
                  />
                </div>
              ) : (
                <span className="text-gray-400">No logo</span>
              )}
            </div>
            <div>
              <span className="font-semibold">Name:</span> {partner.name}
            </div>
            <div>
              <span className="font-semibold">Website:</span> 
              {partner.website ? (
                <a href={partner.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-1">
                  {partner.website}
                </a>
              ) : '-'}
            </div>
            <div>
              <span className="font-semibold">Order:</span> {partner.order}
            </div>
            <div>
              <span className="font-semibold">Description:</span>
              <p className="mt-1 p-3 bg-gray-50 rounded whitespace-pre-wrap">{partner.description || '-'}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(partner, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
