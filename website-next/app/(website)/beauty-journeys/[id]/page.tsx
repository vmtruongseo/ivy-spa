import React from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getPayloadClient } from '@/lib/payload';
import { BeautyJourney } from '@/payload-types';
import { Container } from '@/components/ui/container';
import { Badge } from '@/components/ui/badge';
import { Calendar, User, CheckCircle2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const payload = await getPayloadClient();
  const journey = await payload.findByID({
    collection: 'beauty-journeys',
    id: resolvedParams.id,
  });

  if (!journey) {
    return {
      title: 'Not Found',
    };
  }

  const title = journey.title || 'Beauty Journey';

  return {
    title: `${title} | IVY Beauty & Spa`,
    description: journey.summary || '',
  };
}

export default async function BeautyJourneyDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  const payload = await getPayloadClient();
  let journey: BeautyJourney | null = null;

  try {
    journey = await payload.findByID({
      collection: 'beauty-journeys',
      id: resolvedParams.id,
      depth: 2,
    });
  } catch (error) {
    console.error('Error fetching journey:', error);
  }

  if (!journey) {
    notFound();
  }

  // Helper to get localized string
  const getLoc = (field: any) => (typeof field === 'string' ? field : field?.vi || '');
  const getImageUrl = (media: any) => (typeof media === 'object' ? media?.url : '');

  return (
    <div className="bg-ivy-bg min-h-screen pb-20">
      {/* Hero Section */}
      <div className="bg-white border-b">
        <Container className="py-8">
          <Link href="/beauty-journeys" className="inline-flex items-center text-gray-500 hover:text-ivy-primary mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay lại danh sách
          </Link>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <Badge className="bg-ivy-primary/10 text-ivy-primary hover:bg-ivy-primary/20 mb-4">
                Hành Trình Thay Đổi
              </Badge>
              <h1 className="text-3xl md:text-4xl font-playfair font-bold text-gray-900 mb-4">
                {getLoc(journey.title)}
              </h1>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                {getLoc(journey.summary)}
              </p>
              
              <div className="flex flex-wrap gap-6 text-sm text-gray-500 mb-8">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>Khách hàng: <span className="font-medium text-gray-900">{journey.customerName}</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Thời gian: <span className="font-medium text-gray-900">{journey.duration}</span></span>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-bold text-gray-900">Kết quả đạt được:</h3>
                <ul className="space-y-2">
                  {journey.keyResults?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-gray-700">
                      <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                      <span>{getLoc(item.result)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Before/After Comparison */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-gray-200">
                    {journey.beforeImage && (
                      <Image 
                        src={getImageUrl(journey.beforeImage)} 
                        alt="Before" 
                        fill 
                        className="object-cover"
                      />
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-center py-2 text-sm font-medium backdrop-blur-sm">
                      Trước điều trị
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-gray-200">
                    {journey.afterImage && (
                      <Image 
                        src={getImageUrl(journey.afterImage)} 
                        alt="After" 
                        fill 
                        className="object-cover"
                      />
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-ivy-primary/90 text-white text-center py-2 text-sm font-medium backdrop-blur-sm">
                      Sau điều trị
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Timeline Section */}
      <Container className="py-16">
        <h2 className="text-2xl md:text-3xl font-playfair font-bold text-center mb-12">
          Chi Tiết Quá Trình Điều Trị
        </h2>

        <div className="relative max-w-3xl mx-auto">
          {/* Vertical Line */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gray-200 -translate-x-1/2 md:translate-x-0" />

          <div className="space-y-12">
            {journey.steps?.map((step, idx) => (
              <div key={idx} className={`relative flex flex-col md:flex-row gap-8 ${idx % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
                {/* Timeline Dot */}
                <div className="absolute left-4 md:left-1/2 w-4 h-4 bg-ivy-primary rounded-full border-4 border-white shadow-sm -translate-x-1/2 md:translate-x-1/2 mt-1.5 z-10" />

                {/* Content */}
                <div className="ml-12 md:ml-0 md:w-1/2">
                  <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow ${idx % 2 === 0 ? 'md:text-right' : ''}`}>
                    <div className={`flex items-center gap-2 text-sm text-ivy-primary font-medium mb-2 ${idx % 2 === 0 ? 'md:justify-end' : ''}`}>
                      <Calendar className="w-4 h-4" />
                      {format(new Date(step.date), 'dd/MM/yyyy')}
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      {getLoc(step.title)}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {getLoc(step.description)}
                    </p>
                    {step.image && (
                      <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100 mt-4">
                        <Image 
                          src={getImageUrl(step.image)} 
                          alt={getLoc(step.title)} 
                          fill 
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Empty space for the other side */}
                <div className="hidden md:block md:w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
