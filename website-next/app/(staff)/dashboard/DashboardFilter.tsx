'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function DashboardFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentPeriod = searchParams.get('period') || 'today';

  const handleValueChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('period', value);
    router.push(`/dashboard?${params.toString()}`);
  };

  return (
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
      </SelectContent>
    </Select>
  );
}
