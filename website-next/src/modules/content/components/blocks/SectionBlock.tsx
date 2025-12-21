import React from 'react';
import { cn } from '@/lib/utils';

// Import RenderBlocks from parent level - this is a Server Component so it's safe
import { RenderBlocks } from '../RenderBlocks';

interface SectionBlockProps {
    layout?: '1' | '2' | '3' | '4' | '1-2' | '2-1';
    columns?: { content: any[] }[];
    settings?: {
        padding?: 'none' | 'sm' | 'md' | 'lg';
        backgroundColor?: 'transparent' | 'white' | 'gray' | 'black';
        id?: string;
        className?: string;
    };
}

const getGridClass = (layout: string) => {
    switch (layout) {
        case '2': return 'grid-cols-1 md:grid-cols-2';
        case '3': return 'grid-cols-1 md:grid-cols-3';
        case '4': return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
        case '1-2': return 'grid-cols-1 md:grid-cols-[1fr_2fr]';
        case '2-1': return 'grid-cols-1 md:grid-cols-[2fr_1fr]';
        default: return 'grid-cols-1';
    }
};

const getPaddingClass = (padding?: string) => {
    switch (padding) {
        case 'none': return 'py-0';
        case 'sm': return 'py-8';
        case 'lg': return 'py-24';
        default: return 'py-16';
    }
};

const getBgClass = (bg?: string) => {
    switch (bg) {
        case 'white': return 'bg-white';
        case 'gray': return 'bg-gray-50';
        case 'black': return 'bg-gray-950 text-white';
        default: return 'bg-transparent';
    }
};

export const SectionBlock: React.FC<SectionBlockProps> = (props) => {
    const { layout = '1', columns = [], settings } = props;

    return (
        <section
            id={settings?.id}
            className={cn(
                "w-full relative",
                getPaddingClass(settings?.padding),
                getBgClass(settings?.backgroundColor),
                settings?.className
            )}
        >
            <div className="container mx-auto px-4">
                <div className={cn("grid gap-6 md:gap-8 w-full", getGridClass(layout))}>
                    {columns.map((col, index) => (
                        <div key={index} className="flex flex-col gap-6 h-full">
                            {col.content && col.content.length > 0 ? (
                                <RenderBlocks layout={col.content} />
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
