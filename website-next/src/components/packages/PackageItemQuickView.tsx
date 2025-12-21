"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';
import Image from 'next/image';
import { formatCurrency } from '@/lib/utils';

interface PackageItemQuickViewProps {
    item: any;
    type: 'product' | 'service';
}

export function PackageItemQuickView({ item, type }: PackageItemQuickViewProps) {
    const [open, setOpen] = useState(false);

    if (!item) return null;

    const name = typeof item.name === 'string' ? item.name : (item.name?.vi || item.name?.en || 'Item');
    const description = typeof item.description === 'string'
        ? item.description
        : (item.description?.vi || item.description?.en || '');

    const imageUrl = item.image?.url || (typeof item.image === 'string' ? item.image : null);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-full hover:bg-gray-100">
                    <Eye className="w-4 h-4 text-gray-400" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="font-playfair text-xl">{name}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    {imageUrl && (
                        <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100">
                            <Image
                                src={imageUrl}
                                alt={name}
                                fill
                                className="object-cover"
                            />
                        </div>
                    )}

                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                                {type}
                            </span>
                            {item.price && (
                                <span className="font-bold text-ivy-primary">
                                    {formatCurrency(item.price)}
                                </span>
                            )}
                        </div>
                        <div className="text-sm text-gray-600 leading-relaxed">
                            {description || 'No description available for this item.'}
                        </div>
                    </div>

                    {item.highlights && item.highlights.length > 0 && (
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <h4 className="font-bold text-sm mb-2">Highlights</h4>
                            <ul className="list-disc pl-4 space-y-1">
                                {item.highlights.map((h: any, idx: number) => (
                                    <li key={idx} className="text-xs text-gray-600">
                                        {h.text || h.title || h}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
