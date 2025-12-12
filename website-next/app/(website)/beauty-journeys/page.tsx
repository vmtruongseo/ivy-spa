import React from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { PreFooterCTA } from '@/components/layout/PreFooterCTA';
import { Container } from '@/components/ui/container';
import { BEAUTY_JOURNEYS } from '@/data/beauty-journeys';
import { ArrowRight, Calendar, CheckCircle2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getPayloadClient } from '@/lib/payload';
import { BeautyJourney } from '@/types/beauty-journey';

export const metadata: Metadata = {
  title: 'Hành Trình Sắc Đẹp | IVY Beauty & Spa',
  description: 'Khám phá những câu chuyện thay đổi ngoạn mục của khách hàng tại IVY Beauty & Spa. Hình ảnh thực tế, kết quả đã được kiểm chứng.',
};

export default async function BeautyJourneysPage() {
  let journeys: BeautyJourney[] = [];

  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: 'beauty-journeys',
      depth: 2,
      limit: 100,
      locale: 'all',
      where: {
        // For development/demo, we might want to show even if not public if we are admin, 
        // but for public website, strictly follow isPublic.
        // However, since our seed data sets isPublic=false for safety, 
        // we might see nothing unless we manually approve them or change query for dev.
        // For now, let's keep it strict: only public journeys.
        // You must manually set isPublic=true in Admin Panel after verifying consent.
        isPublic: {
          equals: true,
        },
      },
    });

    // If no docs found from CMS (because they are private), fall back to static data for demo purposes
    if (docs.length === 0) {
        console.log("No public Beauty Journeys found in CMS. Falling back to static data.");
        journeys = BEAUTY_JOURNEYS.map(j => ({
            id: j.journey_id.toString(),
            customer: {
              name: j.customer.name,
              avatar: j.customer.avatar,
            },
            title: j.title,
            summary: j.summary,
            beforeImage: j.media_gallery.before_photo,
            afterImage: j.media_gallery.after_photo,
            duration: j.duration_months.toString(),
            totalTreatments: j.total_treatments,
            keyResults: j.key_results,
            services: [], 
            expert: {
              name: j.expert.name,
              title: j.expert.title,
            },
            featured: j.featured,
          }));
    } else {
      journeys = docs.map((doc: any) => ({
        id: doc.id,
        customer: {
          name: doc.customerName,
          avatar: doc.customerAvatar?.url || '/images/avatars/default.jpg',
        },
        title: typeof doc.title === 'object' ? doc.title.vi : doc.title,
        summary: typeof doc.summary === 'object' ? doc.summary.vi : doc.summary,
        beforeImage: doc.beforeImage?.url || '',
        afterImage: doc.afterImage?.url || '',
        duration: doc.duration || '0',
        totalTreatments: doc.totalTreatments || 0,
        keyResults: doc.keyResults?.map((r: any) => typeof r.result === 'object' ? r.result.vi : r.result) || [],
        services: doc.service?.map((s: any) => s.name) || [],
        expert: doc.expert ? {
          name: doc.expert.name,
          title: doc.expert.role || 'Specialist',
        } : undefined,
        featured: doc.featured,
      }));
    }
  } catch (error) {
    console.error('Failed to fetch beauty journeys:', error);
    // Fallback
    journeys = BEAUTY_JOURNEYS.map(j => ({
      id: j.journey_id.toString(),
      customer: {
        name: j.customer.name,
        avatar: j.customer.avatar,
      },
      title: j.title,
      summary: j.summary,
      beforeImage: j.media_gallery.before_photo,
      afterImage: j.media_gallery.after_photo,
      duration: j.duration_months.toString(),
      totalTreatments: j.total_treatments,
      keyResults: j.key_results,
      services: [],
      expert: {
        name: j.expert.name,
        title: j.expert.title,
      },
      featured: j.featured,
    }));
  }

  return (
    <main className="min-h-screen bg-white pt-20">
      {/* Hero Section */}
      <section className="relative bg-ivy-primary/5 py-20 mb-12">
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold font-playfair text-gray-900">
              Hành Trình Sắc Đẹp
            </h1>
            <p className="text-lg text-gray-600 font-futura leading-relaxed">
              Mỗi khách hàng là một câu chuyện đầy cảm hứng. Cùng xem lại hành trình thay đổi nhan sắc và lấy lại sự tự tin của họ.
            </p>
          </div>
        </Container>
      </section>

      {/* Journeys List */}
      <section className="pb-20">
        <Container>
          <div className="space-y-16">
            {journeys.map((journey, idx) => (
              <div key={journey.id} className={`flex flex-col lg:flex-row gap-12 items-center ${idx % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}>
                {/* Images */}
                <div className="w-full lg:w-1/2 relative">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-lg">
                      <Image
                        src={journey.beforeImage}
                        alt="Before"
                        fill
                        className="object-cover"
                      />
                      <div className="absolute top-4 left-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm font-medium backdrop-blur-sm">
                        Trước
                      </div>
                    </div>
                    <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-lg mt-8">
                      <Image
                        src={journey.afterImage}
                        alt="After"
                        fill
                        className="object-cover"
                      />
                      <div className="absolute top-4 left-4 bg-ivy-primary text-white px-3 py-1 rounded-full text-sm font-medium shadow-md">
                        Sau
                      </div>
                    </div>
                  </div>
                  {/* Decorative circle */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-white rounded-full shadow-xl flex items-center justify-center z-10">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-ivy-primary">{journey.duration}</div>
                      <div className="text-xs text-gray-500 uppercase font-medium">Tháng</div>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="w-full lg:w-1/2 space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-ivy-primary/20">
                      <Image
                        src={journey.customer.avatar}
                        alt={journey.customer.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-ivy-ink">{journey.customer.name}</h3>
                      <p className="text-sm text-gray-500">{journey.title}</p>
                    </div>
                  </div>

                  <h2 className="text-3xl font-playfair font-bold text-ivy-ink">
                    {journey.title}
                  </h2>
                  
                  <p className="text-gray-600 leading-relaxed">
                    {journey.summary}
                  </p>

                  <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                    <h4 className="font-bold text-ivy-ink mb-4 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-ivy-primary" />
                      Kết Quả Đạt Được
                    </h4>
                    <ul className="space-y-3">
                      {journey.keyResults.map((result, i) => (
                        <li key={i} className="flex items-start gap-3 text-gray-600 text-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-ivy-primary mt-2 flex-shrink-0" />
                          {result}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center gap-6 pt-4">
                    {journey.expert && (
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <User className="w-4 h-4" />
                        <span>Chuyên gia: {journey.expert.name}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Calendar className="w-4 h-4" />
                      <span>{journey.totalTreatments} buổi điều trị</span>
                    </div>
                  </div>

                  <Button className="rounded-full px-8">
                    Xem Chi Tiết <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <PreFooterCTA />
    </main>
  );
}
