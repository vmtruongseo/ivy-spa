import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/admin/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default async function BeautyJourneyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const payload = await getPayloadClient();
  
  let journey;
  try {
    journey = await payload.findByID({
      collection: 'beauty-journeys',
      id,
      depth: 2,
    });
  } catch (e) {
    notFound();
  }

  if (!journey) notFound();

  const getImageSrc = (media: any) => {
      if (!media) return null;
      if (typeof media === 'string') return media;
      return media.url;
  }

  const getLocalized = (field: any) => {
      if (!field) return '';
      if (typeof field === 'string') return field;
      return field.en || field.vi || '';
  }

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title={getLocalized(journey.title)}
        description={`Customer: ${journey.customerName}`}
        backHref="/webapp/crm/beauty-journeys"
      >
        <Button asChild>
            <Link href={`/webapp/crm/beauty-journeys/${journey.id}/edit`}>
                Edit
            </Link>
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Main Info */}
        <div className="lg:col-span-2 space-y-6">
            {/* Before/After Comparison */}
            <Card>
                <CardHeader>
                    <CardTitle>Transformation</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <h3 className="font-semibold text-center">Before</h3>
                            <div className="relative aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden">
                                {journey.beforeImage ? (
                                    <Image 
                                        src={getImageSrc(journey.beforeImage) || ''} 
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
                            <h3 className="font-semibold text-center">After</h3>
                            <div className="relative aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden">
                                {journey.afterImage ? (
                                    <Image 
                                        src={getImageSrc(journey.afterImage) || ''} 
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

            {/* Journey Steps */}
            <Card>
                <CardHeader>
                    <CardTitle>Journey Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="relative border-l border-gray-200 ml-4 space-y-8">
                        {journey.steps?.map((step: any, index: number) => (
                            <div key={index} className="mb-8 ml-6 relative">
                                <span className="absolute -left-[33px] flex h-4 w-4 items-center justify-center rounded-full bg-ivy-primary ring-4 ring-white" />
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <div className="flex-1">
                                        <time className="mb-1 text-sm font-normal leading-none text-gray-400">
                                            {format(new Date(step.date), 'MMMM d, yyyy')}
                                        </time>
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            {getLocalized(step.title)}
                                        </h3>
                                        <p className="mb-4 text-base font-normal text-gray-500">
                                            {getLocalized(step.description)}
                                        </p>
                                    </div>
                                    {step.image && (
                                        <div className="w-32 h-32 relative rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                                            <Image 
                                                src={getImageSrc(step.image) || ''} 
                                                alt="Step" 
                                                fill 
                                                className="object-cover"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {!journey.steps?.length && (
                            <p className="text-gray-500 italic ml-6">No steps recorded yet.</p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>

        {/* Right Column: Meta Info */}
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <span className="text-sm text-gray-500 block">Status</span>
                        <Badge variant={journey.isPublic ? "default" : "secondary"}>
                            {journey.isPublic ? "Public" : "Private"}
                        </Badge>
                    </div>
                    <div>
                        <span className="text-sm text-gray-500 block">Duration</span>
                        <span className="font-medium">{journey.duration || 'N/A'}</span>
                    </div>
                    <div>
                        <span className="text-sm text-gray-500 block">Total Treatments</span>
                        <span className="font-medium">{journey.totalTreatments || 0}</span>
                    </div>
                    <div>
                        <span className="text-sm text-gray-500 block">Expert</span>
                        <span className="font-medium">
                            {typeof journey.expert === 'object' ? (journey.expert as any)?.name : 'N/A'}
                        </span>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Key Results</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="list-disc list-inside space-y-2">
                        {journey.keyResults?.map((item: any, i: number) => (
                            <li key={i} className="text-sm">
                                {getLocalized(item.result)}
                            </li>
                        ))}
                        {!journey.keyResults?.length && (
                            <li className="text-sm text-gray-500 italic">No results listed.</li>
                        )}
                    </ul>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}