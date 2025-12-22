'use client';

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Staff } from '@/payload-types';

interface TeamBlockProps {
    block: {
        title?: string;
        groups?: {
            title?: string;
            members?: Staff[] | string[]; // Can be IDs or objects
            layout?: '1' | '2' | '3' | '4' | '5' | '6';
        }[];
    };
}

export const TeamBlock: React.FC<TeamBlockProps> = ({ block }) => {
    const { groups = [] } = block;

    const getGridClass = (layout: string = '4') => {
        switch (layout) {
            case '1': return 'grid-cols-1';
            case '2': return 'grid-cols-1 md:grid-cols-2';
            case '3': return 'grid-cols-1 md:grid-cols-3';
            case '4': return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
            case '5': return 'grid-cols-1 md:grid-cols-3 lg:grid-cols-5';
            case '6': return 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6';
            default: return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
        }
    };

    return (
        <section className="py-16 bg-white">
            <div className="container mx-auto px-4 space-y-16">
                {groups.map((group, groupIdx) => (
                    <div key={groupIdx} className="space-y-8">
                        {group.title && (
                            <h3 className="text-2xl font-bold text-center text-gray-900 border-b pb-4 border-gray-100">
                                {group.title}
                            </h3>
                        )}

                        <div className={cn("grid gap-8", getGridClass(group.layout))}>
                            {(group.members || []).map((member: any, memberIdx) => {
                                // Handle both populated object and ID rendering fallback
                                const name = typeof member === 'string' ? 'Loading...' : member.name;
                                const position = typeof member === 'string' ? '' : member.position;
                                const image = typeof member === 'string' ? null : member.avatar?.url;

                                return (
                                    <div key={member.id || memberIdx} className="group relative">
                                        <div className="aspect-[3/4] relative overflow-hidden rounded-lg bg-gray-100 mb-4">
                                            {image ? (
                                                <Image
                                                    src={image}
                                                    alt={name}
                                                    fill
                                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                    No Image
                                                </div>
                                            )}
                                        </div>
                                        <div className="text-center">
                                            <h4 className="font-semibold text-lg text-gray-900">{name}</h4>
                                            {position && (
                                                <p className="text-sm text-primary font-medium">{position}</p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};
