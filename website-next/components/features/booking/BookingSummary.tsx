"use client";

import React from "react";
import { MapPin, Calendar, Clock, CheckCircle2 } from "lucide-react";
import { BookingData } from "@/types/booking";
import { LOCATIONS } from "@/data/locations";
import { Service } from "@/data/services";
import { cn, formatCurrency } from "@/lib/utils";
import useSWR from "swr";

interface BookingSummaryProps {
  data: BookingData;
  className?: string;
  services?: Service[];
  locations?: any[];
}

export function BookingSummary({ data, className, services = [], locations = LOCATIONS }: BookingSummaryProps) {
  const { data: financeSettings } = useSWR('/api/globals/finance-settings', async (url) => {
    const res = await fetch(url);
    return res.json();
  });

  const currency = (typeof financeSettings?.currency === 'string') 
      ? financeSettings.currency 
      : (financeSettings?.currency?.code || 'CAD');

  const location = locations.find((l) => l.id === data.locationId);
  const selectedServices = services.filter((s) => data.serviceIds.includes(s.id));
  
  const totalPrice = selectedServices.reduce((sum, s) => {
    return sum + (typeof s.price === 'number' ? s.price : 0);
  }, 0);

  const formatDate = (date: Date | null) => {
    if (!date) return "Chưa chọn ngày";
    return new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  };

  return (
    <div className={cn("bg-gray-50 rounded-xl p-6 space-y-6", className)}>
      <h4 className="font-playfair font-bold text-lg text-gray-900 border-b border-gray-200 pb-2">
        Thông Tin Đặt Lịch
      </h4>

      <div className="space-y-4">
        {/* Location */}
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-ivy-primary flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-gray-900">
              {location ? (typeof location.name === 'string' ? location.name : location.name?.vi || "Unknown Location") : "Chưa chọn chi nhánh"}
            </p>
            {location && (
              <p className="text-xs text-gray-500 mt-0.5">
                {typeof location.address === 'string' ? location.address : location.address?.full?.vi || location.address?.street || ""}
              </p>
            )}
          </div>
        </div>

        {/* Date & Time */}
        <div className="flex items-start gap-3">
          <Calendar className="w-5 h-5 text-ivy-primary flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-gray-900">
              {formatDate(data.date)}
            </p>
            {data.time && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                <Clock className="w-3 h-3" />
                <span>{data.time}</span>
              </div>
            )}
          </div>
        </div>

        {/* Services */}
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-ivy-primary flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 mb-1">
              Dịch vụ đã chọn ({selectedServices.length})
            </p>
            {selectedServices.length > 0 ? (
              <ul className="space-y-2">
                {selectedServices.map((s) => (
                  <li key={s.id} className="flex justify-between text-xs">
                    <span className="text-gray-600 truncate pr-2 flex-1">
                      {typeof s.name === 'string' ? s.name : s.name?.vi || "Unknown Service"}
                    </span>
                    <span className="font-medium text-gray-900 whitespace-nowrap">
                      {typeof s.price === 'number' ? formatCurrency(s.price, currency) : s.price}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-gray-500">Chưa chọn dịch vụ</p>
            )}
          </div>
        </div>

        {/* Total */}
        {selectedServices.length > 0 && (
          <div className="pt-4 border-t border-gray-200 flex justify-between items-center">
            <span className="font-bold text-gray-900">Tổng cộng</span>
            <span className="font-bold text-ivy-primary text-lg">
              {formatCurrency(totalPrice, currency)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
