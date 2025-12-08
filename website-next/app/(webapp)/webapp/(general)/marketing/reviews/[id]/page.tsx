import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from 'lucide-react';

export default async function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let review;
  try {
    review = await payload.findByID({
      collection: 'reviews',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!review) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Review by ${review.reviewerName}`}
        description={`Review ID: ${review.id}`}
        backHref="/webapp/marketing/reviews"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Status:</span> <Badge>{review.status}</Badge>
            </div>
            <div className="flex items-center">
              <span className="font-semibold mr-2">Rating:</span> 
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                ))}
              </div>
            </div>
            <div>
              <span className="font-semibold">Content:</span>
              <p className="mt-1 p-3 bg-gray-50 rounded italic">"{review.content}"</p>
            </div>
          </CardContent>
        </Card>

        <Card>
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(review, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
