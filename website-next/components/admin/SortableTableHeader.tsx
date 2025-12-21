'use client'

import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';

interface SortableTableHeaderProps {
    field: string;
    label: string;
    className?: string;
    align?: 'left' | 'center' | 'right';
}

export default function SortableTableHeader({
    field,
    label,
    className,
    align = 'left',
}: SortableTableHeaderProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const currentSort = searchParams.get('sort') || '';

    const isActive = currentSort === field || currentSort === `-${field}`;
    const isDesc = currentSort === `-${field}`;
    const isAsc = currentSort === field;

    const handleSort = () => {
        const params = new URLSearchParams(searchParams.toString());

        if (isAsc) {
            params.set('sort', `-${field}`);
        } else if (isDesc) {
            params.delete('sort');
        } else {
            params.set('sort', field);
        }

        router.push(`?${params.toString()}`);
    };

    const SortIcon = isAsc ? ArrowUp : isDesc ? ArrowDown : ArrowUpDown;

    const alignmentClasses = {
        left: 'justify-start',
        center: 'justify-center',
        right: 'justify-end',
    };

    return (
        <button
            onClick={handleSort}
            className={cn(
                "flex items-center gap-1 hover:text-primary transition-colors w-full",
                alignmentClasses[align],
                isActive ? "text-primary font-medium" : "text-muted-foreground",
                className
            )}
        >
            {label}
            <SortIcon className={cn(
                "h-3 w-3",
                isActive ? "text-primary" : "text-muted-foreground/50"
            )} />
        </button>
    );
}
