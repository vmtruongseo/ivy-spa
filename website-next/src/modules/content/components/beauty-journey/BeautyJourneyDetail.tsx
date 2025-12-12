'use client';

import React from 'react';
import { Container } from '@/components/ui/container';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Star, Camera, User, CheckCircle, Activity, ArrowRight } from 'lucide-react';
import { BeautyJourney } from '@/payload-types';
import { cn } from '@/lib/utils';

export const BeautyJourneyDetail = ({ journey }: { journey: BeautyJourney }) => {
  const {
    title,
    customerName,
    customerAvatar,
    summary,
    duration,
    totalTreatments,
    expert,
    steps,
    beforeImage,
    afterImage,
    keyResults,
  } = journey;

  return (
    <div className="bg-background min-h-screen pb-20">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 bg-accent/5">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Customer Profile & Title */}
            <div className="lg:col-span-2 space-y-8">
              <div className="flex items-center gap-6">
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg">
                  <ImageWithFallback
                    src={typeof customerAvatar === 'object' && customerAvatar?.url ? customerAvatar.url : '/images/placeholder-avatar.jpg'}
                    fallbackSrc="/images/placeholder-avatar.jpg"
                    alt={customerName}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <div className="flex gap-2 mb-2">
                    <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">
                      Member
                    </Badge>
                    {journey.featured && (
                      <Badge className="bg-yellow-500 hover:bg-yellow-600">
                        <Star className="w-3 h-3 mr-1 fill-current" /> Featured
                      </Badge>
                    )}
                  </div>
                  <h1 className="font-playfair text-3xl md:text-4xl font-bold mb-2">
                    {title}
                  </h1>
                  <p className="text-lg text-muted-foreground font-medium">
                    Khách hàng: {customerName}
                  </p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-border/50">
                  <Clock className="w-6 h-6 text-primary mb-2" />
                  <div className="text-2xl font-bold font-playfair">{duration || 'N/A'}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Thời gian</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-border/50">
                  <Activity className="w-6 h-6 text-primary mb-2" />
                  <div className="text-2xl font-bold font-playfair">{totalTreatments || 0}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Liệu trình</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-border/50">
                  <Star className="w-6 h-6 text-primary mb-2" />
                  <div className="text-2xl font-bold font-playfair">5.0</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Đánh giá</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-border/50">
                  <Camera className="w-6 h-6 text-primary mb-2" />
                  <div className="text-2xl font-bold font-playfair">{steps?.length || 0}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Giai đoạn</div>
                </div>
              </div>

              {/* Overview */}
              <div className="prose max-w-none">
                <h3 className="font-playfair text-xl font-bold mb-4">Tổng quan hành trình</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {summary}
                </p>
              </div>
            </div>

            {/* Expert Profile */}
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-border/50 sticky top-24">
                <div className="flex items-center gap-2 mb-6 text-primary font-medium">
                  <CheckCircle className="w-5 h-5" />
                  <span>Chuyên gia đồng hành</span>
                </div>
                
                {expert && typeof expert === 'object' ? (
                  <div className="text-center">
                    <div className="relative w-32 h-32 mx-auto rounded-full overflow-hidden mb-4 border-4 border-accent/10">
                      <ImageWithFallback
                        // @ts-ignore
                        src={expert.image?.url || '/images/placeholder-expert.jpg'}
                        fallbackSrc="/images/placeholder-expert.jpg"
                        // @ts-ignore
                        alt={expert.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    {/* @ts-ignore */}
                    <h3 className="font-playfair text-xl font-bold mb-1">{expert.name}</h3>
                    {/* @ts-ignore */}
                    <p className="text-muted-foreground text-sm mb-4">{expert.title || 'Chuyên gia da liễu'}</p>
                    <button className="w-full py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors">
                      Đặt lịch tư vấn
                    </button>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground">
                    Thông tin chuyên gia đang cập nhật
                  </div>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Before / After Section */}
      {(beforeImage || afterImage) && (
        <section className="py-20">
          <Container>
            <div className="text-center mb-12">
              <h2 className="font-playfair text-3xl font-bold mb-4">Kết Quả Thực Tế</h2>
              <p className="text-muted-foreground">So sánh sự thay đổi trước và sau liệu trình</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="space-y-4">
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-lg">
                  <div className="absolute top-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm font-medium z-10">
                    Before
                  </div>
                  <ImageWithFallback
                    src={typeof beforeImage === 'object' && beforeImage?.url ? beforeImage.url : '/images/placeholder-before.jpg'}
                    fallbackSrc="/images/placeholder-before.jpg"
                    alt="Before"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-lg">
                  <div className="absolute top-4 left-4 bg-primary text-white px-3 py-1 rounded-full text-sm font-medium z-10">
                    After
                  </div>
                  <ImageWithFallback
                    src={typeof afterImage === 'object' && afterImage?.url ? afterImage.url : '/images/placeholder-after.jpg'}
                    fallbackSrc="/images/placeholder-after.jpg"
                    alt="After"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Key Results */}
            {keyResults && keyResults.length > 0 && (
              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                {keyResults.map((item, index) => (
                  <div key={index} className="bg-accent/10 p-4 rounded-xl text-center">
                    <CheckCircle className="w-6 h-6 text-primary mx-auto mb-2" />
                    <p className="font-medium">{item.result}</p>
                  </div>
                ))}
              </div>
            )}
          </Container>
        </section>
      )}

      {/* Timeline Section */}
      {steps && steps.length > 0 && (
        <section className="py-20 bg-accent/5">
          <Container>
            <div className="text-center mb-16">
              <h2 className="font-playfair text-3xl font-bold mb-4">Hành Trình Chi Tiết</h2>
              <p className="text-muted-foreground">Theo dõi từng bước tiến triển</p>
            </div>

            <div className="max-w-3xl mx-auto relative">
              {/* Vertical Line */}
              <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-primary/20 -translate-x-1/2 hidden md:block"></div>
              <div className="absolute left-4 top-0 bottom-0 w-px bg-primary/20 md:hidden"></div>

              <div className="space-y-12">
                {steps.map((step, index) => (
                  <div key={index} className={cn(
                    "relative flex flex-col md:flex-row gap-8",
                    index % 2 === 0 ? "md:flex-row-reverse" : ""
                  )}>
                    {/* Timeline Dot */}
                    <div className="absolute left-4 md:left-1/2 w-4 h-4 bg-primary rounded-full border-4 border-white shadow-sm -translate-x-[calc(50%-0.5px)] mt-6 z-10"></div>

                    {/* Content */}
                    <div className="ml-12 md:ml-0 md:w-1/2">
                      <div className={cn(
                        "bg-white p-6 rounded-xl shadow-sm border border-border/50 relative",
                        index % 2 === 0 ? "md:mr-8" : "md:ml-8"
                      )}>
                        {/* Arrow */}
                        <div className={cn(
                          "hidden md:block absolute top-8 w-4 h-4 bg-white border-t border-r border-border/50 rotate-45",
                          index % 2 === 0 ? "-right-2 border-l-0 border-b-0" : "-left-2 border-t-0 border-r-0 border-b border-l"
                        )}></div>

                        <div className="flex items-center gap-2 text-sm text-primary font-medium mb-2">
                          <Calendar className="w-4 h-4" />
                          {new Date(step.date).toLocaleDateString('vi-VN')}
                        </div>
                        <h3 className="font-playfair text-xl font-bold mb-2">{step.title}</h3>
                        <p className="text-muted-foreground text-sm mb-4">{step.description}</p>
                        {step.image && (
                          <div className="relative aspect-video rounded-lg overflow-hidden">
                            <ImageWithFallback
                              src={typeof step.image === 'object' && step.image?.url ? step.image.url : '/images/placeholder-step.jpg'}
                              fallbackSrc="/images/placeholder-step.jpg"
                              alt={step.title || ''}
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Empty space for the other side */}
                    <div className="hidden md:block md:w-1/2"></div>
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </section>
      )}
    </div>
  );
};
