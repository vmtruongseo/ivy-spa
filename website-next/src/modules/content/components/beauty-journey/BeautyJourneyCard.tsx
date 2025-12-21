'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Calendar, CheckCircle2, User, Eye } from 'lucide-react';
import { BeautyJourney } from '@/types/beauty-journey';
import { BeautyJourneyQuickViewModal } from './BeautyJourneyQuickViewModal';

interface BeautyJourneyCardProps {
    journey: BeautyJourney;
    reversed: boolean;
}

export function BeautyJourneyCard({ journey, reversed }: BeautyJourneyCardProps) {
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

    return (
        <>
            <div className={`flex flex-col lg:flex-row gap-12 items-center ${reversed ? 'lg:flex-row-reverse' : ''}`}>
                {/* Images */}
                <div className="w-full lg:w-1/2 relative group">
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

                    {/* Decorative circle with duration */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-white rounded-full shadow-xl flex items-center justify-center z-10">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-ivy-primary">{journey.duration}</div>
                            <div className="text-xs text-gray-500 uppercase font-medium">Tháng</div>
                        </div>
                    </div>

                    {/* Quick View Button Overlay */}
                    <div className="absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex items-center justify-center">
                        <Button
                            onClick={() => setIsQuickViewOpen(true)}
                            className="pointer-events-auto rounded-full px-6 shadow-xl bg-white text-gray-900 hover:bg-gray-50 hover:text-primary transition-all transform scale-90 group-hover:scale-100"
                        >
                            <Eye className="w-4 h-4 mr-2" />
                            Xem nhanh
                        </Button>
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

                    {journey.id ? (
                        <Link href={`/beauty-journeys/${journey.id}`}>
                            <Button className="rounded-full px-8 bg-ivy-primary hover:bg-ivy-primary/90">
                                Xem Chi Tiết <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </Link>
                    ) : (
                        <Button disabled className="rounded-full px-8 bg-gray-300 cursor-not-allowed">
                            Xem Chi Tiết <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    )}
                </div>
            </div>

            <BeautyJourneyQuickViewModal
                isOpen={isQuickViewOpen}
                onClose={() => setIsQuickViewOpen(false)}
                journey={journey}
            />
        </>
    );
}
