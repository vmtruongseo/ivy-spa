'use client';

import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar as CalendarIcon } from 'lucide-react';
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays, subWeeks, subMonths, format } from 'date-fns';
import { cn } from '@/lib/utils';

export type DateRangePreset = 'today' | 'yesterday' | 'thisWeek' | 'lastWeek' | 'thisMonth' | 'lastMonth' | 'custom';

interface DateRangeFilterProps {
    onFilterChange: (start: Date, end: Date, label: string) => void;
    className?: string;
}

export default function DateRangeFilter({ onFilterChange, className }: DateRangeFilterProps) {
    const [preset, setPreset] = useState<DateRangePreset>('today');
    const [customStart, setCustomStart] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
    const [customEnd, setCustomEnd] = useState<string>(format(new Date(), 'yyyy-MM-dd'));

    const applyFilter = (selectedPreset: DateRangePreset, start?: Date, end?: Date) => {
        const now = new Date();
        let s = start || now;
        let e = end || now;
        let label = '';

        switch (selectedPreset) {
            case 'today':
                s = startOfDay(now);
                e = endOfDay(now);
                label = 'Today';
                break;
            case 'yesterday':
                const yesterday = subDays(now, 1);
                s = startOfDay(yesterday);
                e = endOfDay(yesterday);
                label = 'Yesterday';
                break;
            case 'thisWeek':
                s = startOfWeek(now, { weekStartsOn: 1 });
                e = endOfWeek(now, { weekStartsOn: 1 });
                label = 'This Week';
                break;
            case 'lastWeek':
                const lastWeek = subWeeks(now, 1);
                s = startOfWeek(lastWeek, { weekStartsOn: 1 });
                e = endOfWeek(lastWeek, { weekStartsOn: 1 });
                label = 'Last Week';
                break;
            case 'thisMonth':
                s = startOfMonth(now);
                e = endOfMonth(now);
                label = 'This Month';
                break;
            case 'lastMonth':
                const lastMonth = subMonths(now, 1);
                s = startOfMonth(lastMonth);
                e = endOfMonth(lastMonth);
                label = 'Last Month';
                break;
            case 'custom':
                if (start && end) {
                    s = startOfDay(start);
                    e = endOfDay(end);
                    label = `${format(s, 'MMM d')} - ${format(e, 'MMM d')}`;
                }
                break;
        }

        onFilterChange(s, e, label);
    };

    // Initial load
    useEffect(() => {
        applyFilter('today');
    }, []);

    const handlePresetChange = (value: string) => {
        const newPreset = value as DateRangePreset;
        setPreset(newPreset);
        if (newPreset !== 'custom') {
            applyFilter(newPreset);
        }
    };

    const handleCustomDateChange = () => {
        if (customStart && customEnd) {
            applyFilter('custom', new Date(customStart), new Date(customEnd));
        }
    };

    return (
        <div className={cn("flex items-center gap-2", className)}>
            <div className="w-[180px]">
                <Select value={preset} onValueChange={handlePresetChange}>
                    <SelectTrigger className="bg-white border-gray-200">
                        <CalendarIcon className="w-4 h-4 mr-2 text-gray-500" />
                        <SelectValue placeholder="Select range" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                        <SelectItem value="today">Today</SelectItem>
                        <SelectItem value="yesterday">Yesterday</SelectItem>
                        <SelectItem value="thisWeek">This Week</SelectItem>
                        <SelectItem value="lastWeek">Last Week</SelectItem>
                        <SelectItem value="thisMonth">This Month</SelectItem>
                        <SelectItem value="lastMonth">Last Month</SelectItem>
                        <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {preset === 'custom' && (
                <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-200">
                    <Input 
                        type="date" 
                        value={customStart}
                        onChange={(e) => {
                            setCustomStart(e.target.value);
                            if (customEnd) applyFilter('custom', new Date(e.target.value), new Date(customEnd));
                        }}
                        className="w-auto bg-white"
                    />
                    <span className="text-gray-400">-</span>
                    <Input 
                        type="date" 
                        value={customEnd}
                        onChange={(e) => {
                            setCustomEnd(e.target.value);
                            if (customStart) applyFilter('custom', new Date(customStart), new Date(e.target.value));
                        }}
                        className="w-auto bg-white"
                    />
                </div>
            )}
        </div>
    );
}
