'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { 
  format, startOfWeek, addDays, isSameDay, parseISO, startOfDay, endOfDay, 
  addWeeks, subWeeks
} from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, User, Save, Plus } from 'lucide-react';
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Staff {
  id: string;
  name: string | { vi: string; en: string };
  email: string;
}

interface Roster {
  id?: string;
  staff: string | Staff;
  date: string;
  shift: 'morning' | 'afternoon' | 'evening' | 'full_day';
  status: 'scheduled' | 'present' | 'absent' | 'leave';
}

interface RosterCalendarProps {
  staffList: Staff[];
  rosters: Roster[];
  currentDate: Date;
}

const SHIFTS = [
  { value: 'morning', label: 'Morning (8-12)', color: 'bg-blue-100 text-blue-800' },
  { value: 'afternoon', label: 'Afternoon (13-17)', color: 'bg-orange-100 text-orange-800' },
  { value: 'evening', label: 'Evening (17-21)', color: 'bg-purple-100 text-purple-800' },
  { value: 'full_day', label: 'Full Day', color: 'bg-green-100 text-green-800' },
];

export default function RosterCalendar({ staffList, rosters, currentDate }: RosterCalendarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const [selectedDate, setSelectedDate] = useState(currentDate);
  const startDate = startOfWeek(selectedDate, { weekStartsOn: 1 }); // Monday start
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));

  const handlePrevWeek = () => {
    const newDate = subWeeks(selectedDate, 1);
    setSelectedDate(newDate);
    updateUrl(newDate);
  };

  const handleNextWeek = () => {
    const newDate = addWeeks(selectedDate, 1);
    setSelectedDate(newDate);
    updateUrl(newDate);
  };

  const updateUrl = (date: Date) => {
    const params = new URLSearchParams(searchParams);
    params.set('date', format(date, 'yyyy-MM-dd'));
    router.push(`${pathname}?${params.toString()}`);
  };

  const getRosterForCell = (staffId: string, date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return rosters.find(r => {
      const rStaffId = typeof r.staff === 'string' ? r.staff : r.staff.id;
      return rStaffId === staffId && r.date.startsWith(dateStr);
    });
  };

  const getStaffName = (staff: Staff) => {
    if (typeof staff.name === 'string') return staff.name;
    return staff.name?.en || staff.email;
  };

  return (
    <div className="space-y-4">
      {/* Header Controls */}
      <div className="flex items-center justify-between bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-gray-500" />
            {format(startDate, 'MMMM yyyy')}
          </h2>
          <div className="flex items-center border rounded-md">
            <Button variant="ghost" size="icon" onClick={handlePrevWeek}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="px-4 text-sm font-medium">
              Week {format(startDate, 'w')}
            </span>
            <Button variant="ghost" size="icon" onClick={handleNextWeek}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline">Auto-Fill</Button>
          <Button className="bg-ivy-primary text-white">Publish Roster</Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-lg border shadow-sm overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="p-4 text-left font-medium text-gray-500 w-[200px]">Staff Member</th>
              {weekDays.map(day => (
                <th key={day.toString()} className="p-4 text-center font-medium text-gray-500 min-w-[120px]">
                  <div className={cn(
                    "flex flex-col items-center",
                    isSameDay(day, new Date()) && "text-ivy-primary font-bold"
                  )}>
                    <span className="text-xs uppercase">{format(day, 'EEE')}</span>
                    <span className="text-lg">{format(day, 'd')}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {staffList.map(staff => (
              <tr key={staff.id} className="hover:bg-gray-50/50">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                      <User className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">{getStaffName(staff)}</div>
                      <div className="text-xs text-gray-500 truncate max-w-[150px]">{staff.email}</div>
                    </div>
                  </div>
                </td>
                {weekDays.map(day => {
                  const roster = getRosterForCell(staff.id, day);
                  const shiftConfig = roster ? SHIFTS.find(s => s.value === roster.shift) : null;

                  return (
                    <td key={day.toString()} className="p-2 border-l">
                      <div className="h-full min-h-[60px] flex items-center justify-center">
                        {roster ? (
                          <div className={cn(
                            "w-full p-2 rounded text-xs font-medium text-center cursor-pointer transition-colors",
                            shiftConfig?.color || "bg-gray-100 text-gray-800"
                          )}>
                            {shiftConfig?.label || roster.shift}
                          </div>
                        ) : (
                          <div className="w-full h-full min-h-[40px] rounded hover:bg-gray-100 cursor-pointer flex items-center justify-center text-gray-300 text-xs">
                            <Plus className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
