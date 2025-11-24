'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from 'react';

export default function DashboardFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentPeriod = searchParams.get('period') || 'today';
  
  const [isCustom, setIsCustom] = useState(currentPeriod === 'custom');
  const [startDate, setStartDate] = useState(searchParams.get('startDate') || '');
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || '');

  useEffect(() => {
    setIsCustom(currentPeriod === 'custom');
    if (currentPeriod !== 'custom') {
        setStartDate('');
        setEndDate('');
    } else {
        setStartDate(searchParams.get('startDate') || '');
        setEndDate(searchParams.get('endDate') || '');
    }
  }, [currentPeriod, searchParams]);

  const handleValueChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('period', value);
    
    if (value !== 'custom') {
        params.delete('startDate');
        params.delete('endDate');
        router.push(`/dashboard?${params.toString()}`);
    } else {
        setIsCustom(true);
    }
  };

  const applyCustomRange = () => {
    if (startDate && endDate) {
        const params = new URLSearchParams(searchParams);
        params.set('period', 'custom');
        params.set('startDate', startDate);
        params.set('endDate', endDate);
        router.push(`/dashboard?${params.toString()}`);
    }
  };

  return (
    <div className="flex items-center gap-2">
        <Select value={currentPeriod} onValueChange={handleValueChange}>
        <SelectTrigger className="w-[180px] bg-white">
            <SelectValue placeholder="Select period" />
        </SelectTrigger>
        <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="yesterday">Yesterday</SelectItem>
            <SelectItem value="this_week">This Week</SelectItem>
            <SelectItem value="last_week">Last Week</SelectItem>
            <SelectItem value="this_month">This Month</SelectItem>
            <SelectItem value="last_month">Last Month</SelectItem>
            <SelectItem value="custom">Custom Range</SelectItem>
        </SelectContent>
        </Select>

        {isCustom && (
            <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-4">
                <Input 
                    type="date" 
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-auto bg-white"
                />
                <span className="text-gray-500">-</span>
                <Input 
                    type="date" 
                    value={endDate} 
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-auto bg-white"
                />
                <Button onClick={applyCustomRange} size="sm" variant="outline">
                    Apply
                </Button>
            </div>
        )}
    </div>
  );
}
