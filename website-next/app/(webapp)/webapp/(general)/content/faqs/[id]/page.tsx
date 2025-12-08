import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function FaqDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let faq;
  try {
    faq = await payload.findByID({
      collection: 'faqs',
      id,
    });
  } catch (e) {
    notFound();
  }

  if (!faq) notFound();

  const question = (faq.question as any)?.en || (typeof faq.question === 'string' ? faq.question : 'Untitled');
  const answer = (faq.answer as any)?.en || (typeof faq.answer === 'string' ? faq.answer : '');

  return (
    <div className="space-y-6">
      <PageHeader
        title={question}
        description={`FAQ ID: ${faq.id}`}
        backHref="/webapp/content/faqs"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <span className="font-semibold">Order:</span> {faq.order}
            </div>
            <div>
              <span className="font-semibold">Category:</span> {typeof faq.category === 'object' ? (faq.category as any)?.name?.en : faq.category}
            </div>
            <div>
              <span className="font-semibold">Answer:</span>
              <p className="mt-1 p-3 bg-gray-50 rounded">{answer}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
           <CardHeader>
            <CardTitle>Raw Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96 text-xs">
              {JSON.stringify(faq, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
