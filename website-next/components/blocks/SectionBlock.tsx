'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';
// import { RenderBlocks } from './RenderBlocks'; // CIRCULAR DEPENDENCY FIX
const RenderBlocks = dynamic(() => import('./RenderBlocks').then(mod => mod.RenderBlocks));

interface SectionBlockProps {
    block: {
        layout?: '1' | '2' | '3' | '4' | '1-2' | '2-1';
        columns?: { content: any[] }[];
        settings?: {
            padding?: 'none' | 'sm' | 'md' | 'lg';
            backgroundColor?: 'transparent' | 'white' | 'gray' | 'black';
            id?: string;
            className?: string;
        };
    };
}

export const SectionBlock: React.FC<SectionBlockProps> = ({ block }) => {
    const { layout = '1', columns = [], settings } = block;

    const getGridClass = () => {
        // Default to mobile-first stack, then apply layout on medium screens
        switch (layout) {
            case '2': return 'grid-cols-1 md:grid-cols-2';
            case '3': return 'grid-cols-1 md:grid-cols-3';
            case '4': return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
            case '1-2': return 'grid-cols-1 md:grid-cols-[1fr_2fr]';
            case '2-1': return 'grid-cols-1 md:grid-cols-[2fr_1fr]';
            default: return 'grid-cols-1';
        }
    };

    const getPaddingClass = () => {
        switch (settings?.padding) {
            case 'none': return 'py-0';
            case 'sm': return 'py-8';
            case 'lg': return 'py-24';
            default: return 'py-16'; // md
        }
    };

    const getBgClass = () => {
        switch (settings?.backgroundColor) {
            case 'white': return 'bg-white';
            case 'gray': return 'bg-gray-50';
            case 'black': return 'bg-gray-950 text-white';
            default: return 'bg-transparent';
        }
    };

    return (
        <section
            id={settings?.id}
            className={cn(
                "w-full relative",
                getPaddingClass(),
                getBgClass(),
                settings?.className
            )}
        >
            <div className="container mx-auto px-4">
                <div className={cn("grid gap-6 md:gap-8 w-full", getGridClass())}>
                    {columns.map((col, index) => (
                        <div key={index} className="flex flex-col gap-6 h-full">
                            {col.content && col.content.length > 0 ? (
                                <RenderBlocks blocks={col.content} />
                            ) : (
                                <div className="border border-dashed border-gray-200 p-8 rounded-lg text-center text-sm text-gray-400 bg-white/50 flex items-center justify-center min-h-[100px]">
                                    Empty Column
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
