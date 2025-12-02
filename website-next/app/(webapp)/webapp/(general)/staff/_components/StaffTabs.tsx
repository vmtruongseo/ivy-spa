'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function StaffTabs() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab') || 'staff';

  const handleTabChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('tab', value);
    params.delete('page'); // Reset page when switching tabs
    router.push(`?${params.toString()}`);
  };

  return (
    <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full mb-6">
      <TabsList>
        <TabsTrigger value="staff">Staff Directory</TabsTrigger>
        <TabsTrigger value="attendance">Attendance Logs</TabsTrigger>
        <TabsTrigger value="roster">Shift Roster</TabsTrigger>
        <TabsTrigger value="leave">Leave Requests</TabsTrigger>
        <TabsTrigger value="payroll">Payroll</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
