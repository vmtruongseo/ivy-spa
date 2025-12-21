'use client';

import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { ArrowRight, Calendar, CheckCircle2, User } from 'lucide-react';
import { BeautyJourney } from '@/types/beauty-journey';
import Link from 'next/link';

interface QuickViewModalProps {
    isOpen: boolean;
    onClose: () => void;
    journey: BeautyJourney | null;
}

export function BeautyJourneyQuickViewModal({ isOpen, onClose, journey }: QuickViewModalProps) {
    if (!journey) return null;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 gap-0">
                <DialogHeader className="sr-only">
                    <DialogTitle>{journey.title}</DialogTitle>
                </DialogHeader>

                <div className="flex flex-col md:flex-row h-full">
                    {/* Images Column */}
                    <div className="w-full md:w-1/2 bg-gray-50 p-6 flex flex-col gap-4">
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden shadow-sm">
                            <ImageWithFallback src={journey.beforeImage} fallbackSrc='/images/placeholder-image.jpg' alt="Before" fill className="object-cover" />
                            <div className="absolute top-3 left-3 bg-black/60 text-white px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm">Trước</div>
                        </div>
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden shadow-sm">
                            <ImageWithFallback src={journey.afterImage} fallbackSrc='/images/placeholder-image.jpg' alt="After" fill className="object-cover" />
                            <div className="absolute top-3 left-3 bg-ivy-primary text-white px-3 py-1 rounded-full text-xs font-bold shadow-md">Sau</div>
                        </div>
                    </div>

                    {/* Content Column */}
                    <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="relative w-12 h-12 rounded-full overflow-hidden border border-gray-100">
                                <ImageWithFallback src={journey.customer.avatar} fallbackSrc='/images/placeholder-user.jpg' alt={journey.customer.name} fill className="object-cover" />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">{journey.customer.name}</h4>
                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                    <Calendar className="w-3 h-3" />
                                    <span>{journey.duration} tháng</span>
                                    <span>•</span>
                                    <span>{journey.totalTreatments} buổi</span>
                                </div>
                            </div>
                        </div>

                        <h2 className="font-playfair text-2xl font-bold mb-4">{journey.title}</h2>
                        <p className="text-gray-600 text-sm mb-6 leading-relaxed line-clamp-4">{journey.summary}</p>

                        <div className="bg-primary/5 rounded-lg p-4 mb-6">
                            <h5 className="font-bold text-sm mb-3 flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-ivy-primary" />
                                Kết quả chính
                            </h5>
                            <ul className="space-y-2">
                                {journey.keyResults.slice(0, 3).map((item, i) => (
                                    <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                        <span className="w-1 h-1 rounded-full bg-ivy-primary mt-1.5 shrink-0"></span>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="mt-auto">
                            <Link href={`/beauty-journeys/${journey.id}`} onClick={onClose} className="w-full block">
                                <Button className="w-full rounded-full bg-ivy-primary hover:bg-ivy-primary/90 text-white h-12">
                                    Xem chi tiết hành trình <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
