"use client";

import React, { useState, useMemo } from "react";
import { Calendar as CalendarIcon, Clock, User, Star, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Staff } from "@/types/staff";
import { Service } from "@/data/services";
import Image from "next/image";
import { DEFAULT_IMAGES } from "@/lib/image-fallback";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface StepDateTimeProps {
  date: Date | null;
  time: string;
  onDateChange: (date: Date) => void;
  onTimeChange: (time: string) => void;
  staff?: any[]; // Using any[] to handle data/staff vs types/staff mismatch
  selectedStaffId?: string;
  onStaffSelect?: (id: string) => void;
  selectedServiceIds?: string[];
  services?: Service[];
  companionCount?: number;
  onCompanionCountChange?: (count: number) => void;
  availableSlots?: string[];
}

const DEFAULT_TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
  "18:00", "18:30", "19:00"
];

export function StepDateTime({ 
  date, 
  time, 
  onDateChange, 
  onTimeChange,
  staff = [],
  selectedStaffId,
  onStaffSelect,
  selectedServiceIds = [],
  services = [],
  companionCount = 0,
  onCompanionCountChange,
  availableSlots
}: StepDateTimeProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const timeSlots = availableSlots || DEFAULT_TIME_SLOTS;
  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  const formatDate = (d: Date) => {
    return new Intl.DateTimeFormat('vi-VN', { weekday: 'short', day: 'numeric', month: 'numeric' }).format(d);
  };

  const isSameDay = (d1: Date | null, d2: Date) => {
    if (!d1) return false;
    return d1.getDate() === d2.getDate() && 
           d1.getMonth() === d2.getMonth() && 
           d1.getFullYear() === d2.getFullYear();
  };

  // Filter staff logic
  const filteredStaff = useMemo(() => {
    // First, filter out "Any/Random" staff from DB to avoid duplicates with hardcoded button
    const cleanStaff = staff.filter(s => {
      const name = typeof s.name === 'string' ? s.name : s.name?.vi || '';
      const id = s.id?.toString().toLowerCase();
      return id !== 'any' && 
             id !== 'random' && 
             !name.toLowerCase().includes('ngẫu nhiên') && 
             !name.toLowerCase().includes('random');
    });

    if (!selectedServiceIds.length || !services.length) return cleanStaff;

    const selectedServices = services.filter(s => selectedServiceIds.includes(s.id));
    if (!selectedServices.length) return cleanStaff;

    const matches = cleanStaff.filter(s => {
      if (!s.specialties || s.specialties.length === 0) return true;
      return selectedServices.some(service => {
        const serviceName = typeof service.name === 'string' ? service.name : service.name.vi;
        return s.specialties.some((specialty: any) => {
          if (typeof specialty !== 'string') return false;
          return serviceName.toLowerCase().includes(specialty.toLowerCase()) ||
                 specialty.toLowerCase().includes(serviceName.toLowerCase());
        });
      });
    });

    return matches.length > 0 ? matches : cleanStaff;
  }, [staff, selectedServiceIds, services]);

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h3 className="text-xl font-playfair font-bold text-gray-900 mb-2">
          Chọn Thời Gian & Chuyên Viên
        </h3>
        <p className="text-gray-500">
          Vui lòng chọn ngày, giờ và chuyên viên (nếu có)
        </p>
      </div>

      {/* Companion Count */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between max-w-md mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900">Số lượng khách</h4>
            <p className="text-sm text-gray-500">Bao gồm cả bạn</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onCompanionCountChange?.(Math.max(0, (companionCount || 0) - 1))}
            disabled={!companionCount || companionCount <= 0}
            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            -
          </button>
          <span className="w-8 text-center font-medium text-gray-900">
            {(companionCount || 0) + 1}
          </span>
          <button
            onClick={() => onCompanionCountChange?.((companionCount || 0) + 1)}
            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
          >
            +
          </button>
        </div>
      </div>

      {/* Staff Selection */}
      {staff.length > 0 && onStaffSelect && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-900 font-medium">
              <User className="w-5 h-5 text-ivy-primary" />
              <span>Chọn Chuyên Viên (Tùy chọn)</span>
            </div>
          </div>
          
          <div className="px-8">
            <Carousel 
                opts={{
                    align: "start",
                    loop: true,
                }}
                className="w-full"
            >
                <CarouselContent className="-ml-2 md:-ml-4">
                    {/* Random Option */}
                    <CarouselItem className="pl-2 md:pl-4 basis-full sm:basis-1/2 md:basis-1/2 lg:basis-1/3">
                        <button
                        onClick={() => onStaffSelect("")}
                        className={cn(
                            "flex items-center gap-4 p-3 rounded-xl border transition-all text-left group w-full h-full",
                            !selectedStaffId
                            ? "border-ivy-primary bg-ivy-primary/5"
                            : "border-gray-200 hover:border-ivy-primary/50 bg-white"
                        )}
                        >
                        <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                            <User className="w-6 h-6 text-gray-400" />
                        </div>
                        <div>
                            <span className="font-medium block text-gray-900">Ngẫu nhiên</span>
                            <span className="text-xs text-gray-500">Spa sẽ chọn chuyên viên phù hợp nhất cho bạn</span>
                        </div>
                        </button>
                    </CarouselItem>

                    {/* Staff List */}
                    {filteredStaff.map((s) => {
                    const staffName = typeof s.name === 'string' ? s.name : s.name.vi;
                    let staffImage = s.image?.url || s.avatar || s.imageUrl || DEFAULT_IMAGES.avatar;
                    
                    // Fix relative paths from DB that might be missing leading slash
                    if (staffImage && !staffImage.startsWith('http') && !staffImage.startsWith('/')) {
                        staffImage = `/${staffImage}`;
                    }

                    // Fix incorrect path pointing to assets/images/mock for JPGs (which are in images/mock)
                    if (staffImage && staffImage.includes('/assets/images/mock/') && staffImage.endsWith('.jpg')) {
                        staffImage = staffImage.replace('/assets/images/mock/', '/images/mock/');
                    }
                    
                    return (
                        <CarouselItem key={s.id} className="pl-2 md:pl-4 basis-full sm:basis-1/2 md:basis-1/2 lg:basis-1/3">
                            <button
                            onClick={() => onStaffSelect(s.id)}
                            className={cn(
                                "flex items-center gap-4 p-3 rounded-xl border transition-all text-left group w-full h-full",
                                selectedStaffId === s.id
                                ? "border-ivy-primary bg-ivy-primary/5"
                                : "border-gray-200 hover:border-ivy-primary/50 bg-white"
                            )}
                            >
                            <div className="relative w-14 h-14 rounded-full overflow-hidden flex-shrink-0 bg-gray-100 border border-gray-100">
                                <Image
                                src={staffImage}
                                alt={staffName}
                                fill
                                className="object-cover"
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    // Prevent loop by checking if we're already using fallback
                                    if (target.src.includes(DEFAULT_IMAGES.avatar)) return;
                                    target.src = DEFAULT_IMAGES.avatar;
                                    target.srcset = DEFAULT_IMAGES.avatar;
                                }}
                                />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-0.5">
                                <span className="font-medium text-gray-900 truncate pr-2">
                                    {staffName}
                                </span>
                                <div className="flex items-center gap-0.5 bg-amber-50 px-1.5 py-0.5 rounded text-[10px] text-amber-600 font-medium">
                                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                    <span>5.0</span>
                                </div>
                                </div>
                                <div className="text-xs text-ivy-primary font-medium mb-1">
                                {s.title?.vi || s.title?.en || s.title || (typeof s.role === 'string' ? s.role : s.role?.vi || 'Specialist')}
                                </div>
                                {s.specialties && s.specialties.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                    {s.specialties.slice(0, 2).map((spec: any, idx: number) => (
                                    <span key={idx} className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded">
                                        {typeof spec === 'string' ? spec : spec.specialty}
                                    </span>
                                    ))}
                                    {s.specialties.length > 2 && (
                                    <span className="text-[10px] px-1.5 py-0.5 bg-gray-50 text-gray-400 rounded">
                                        +{s.specialties.length - 2}
                                    </span>
                                    )}
                                </div>
                                )}
                            </div>
                            </button>
                        </CarouselItem>
                    );
                    })}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
            </Carousel>
          </div>
        </div>
      )}

      <div className="h-px bg-gray-100" />

      <div className="grid md:grid-cols-2 gap-8">
        {/* Date Selection */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-ivy-primary font-medium mb-2">
            <CalendarIcon className="w-5 h-5" />
            <span>Chọn Ngày</span>
          </div>
          
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[300px] overflow-y-auto pr-2">
            {dates.map((d) => (
              <button
                key={d.toISOString()}
                onClick={() => onDateChange(d)}
                className={cn(
                  "p-3 rounded-lg text-sm border transition-all text-center flex flex-col items-center gap-1",
                  isSameDay(date, d)
                    ? "bg-ivy-primary text-white border-ivy-primary shadow-md"
                    : "bg-white text-gray-700 border-gray-100 hover:border-ivy-primary/50 hover:bg-gray-50"
                )}
              >
                <span className={cn(
                  "text-xs uppercase font-semibold",
                  isSameDay(date, d) ? "text-white/80" : "text-gray-400"
                )}>
                  {new Intl.DateTimeFormat('vi-VN', { weekday: 'short' }).format(d)}
                </span>
                <span className="text-lg font-bold font-montserrat">
                  {d.getDate()}/{d.getMonth() + 1}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Time Selection */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-ivy-primary font-medium mb-2">
            <Clock className="w-5 h-5" />
            <span>Chọn Giờ</span>
          </div>

          {!date ? (
            <div className="h-[200px] flex items-center justify-center border-2 border-dashed border-gray-100 rounded-xl bg-gray-50 text-gray-400 text-sm">
              Vui lòng chọn ngày trước
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  onClick={() => onTimeChange(slot)}
                  className={cn(
                    "py-2 px-1 rounded-lg text-sm font-medium border transition-all",
                    time === slot
                      ? "bg-ivy-primary text-white border-ivy-primary shadow-md"
                      : "bg-white text-gray-700 border-gray-100 hover:border-ivy-primary/50 hover:bg-gray-50"
                  )}
                >
                  {slot}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
