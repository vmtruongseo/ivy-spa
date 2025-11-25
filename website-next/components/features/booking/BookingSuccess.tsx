"use client";

import React from "react";
import { CheckCircle2, Calendar, MapPin, Download, ExternalLink, Share2, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingData } from "@/types/booking";
import { Location } from "@/types/location";
import { QRCodeCanvas } from "qrcode.react";

interface BookingSuccessProps {
  data: BookingData;
  location?: Location;
  services?: any[];
  onClose: () => void;
}

export function BookingSuccess({ data, location, services = [], onClose }: BookingSuccessProps) {
  // Use real booking ID if available, otherwise fallback to random (only for visual demo if API fails)
  const bookingId = React.useMemo(() => {
    return data.id || Math.random().toString(36).substr(2, 8).toUpperCase();
  }, [data.id]);

  // Helper to get service names
  const getServiceNames = () => {
    if (!services.length || !data.serviceIds.length) return `${data.serviceIds.length} dịch vụ`;
    return services
      .filter(s => data.serviceIds.includes(s.id))
      .map(s => typeof s.name === 'string' ? s.name : s.name.vi)
      .join(', ');
  };

  // Helper to get location string safely
  const getLocationString = () => {
    if (!location) return "";
    
    // If location is just an ID (edge case from CMS payload issues)
    if (typeof location === 'string') return "";

    // Handle address object
    if (location.address) {
      if (typeof location.address === 'string') return location.address;
      
      // Check for full address object structure
      if (typeof location.address === 'object') {
        // @ts-ignore - Handle potential type mismatch
        if (location.address.full?.vi) return location.address.full.vi;
        // @ts-ignore
        if (location.address.vi) return location.address.vi;
        // @ts-ignore
        if (location.address.street) {
            const addr = location.address;
            return [addr.street, addr.city, addr.province].filter(Boolean).join(", ");
        }
      }
    }
    
    // Fallback to name if address is missing
    if (location.name) {
        return typeof location.name === 'string' ? location.name : location.name.vi;
    }

    return "";
  };

  // Helper to format date for Google Calendar (YYYYMMDDTHHMMSSZ)
  const getGoogleCalendarUrl = () => {
    if (!data.date || !data.time) return "#";
    
    const [hours, minutes] = data.time.split(':').map(Number);
    const startDate = new Date(data.date);
    startDate.setHours(hours, minutes);
    
    const endDate = new Date(startDate);
    endDate.setHours(hours + 1); // Assume 1 hour duration
    
    const format = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, "");
    
    const title = encodeURIComponent("Hẹn tại IVY Beauty & Spa");
    const details = encodeURIComponent(`Mã đặt lịch: ${bookingId}\nDịch vụ: ${getServiceNames()}\nKhách hàng: ${data.name}\nSĐT: ${data.phone}`);
    const loc = encodeURIComponent(getLocationString());
    
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${format(startDate)}/${format(endDate)}&details=${details}&location=${loc}`;
  };

  const downloadICal = () => {
    if (!data.date || !data.time) return;
    
    const [hours, minutes] = data.time.split(':').map(Number);
    const startDate = new Date(data.date);
    startDate.setHours(hours, minutes);
    
    const endDate = new Date(startDate);
    endDate.setHours(hours + 1);
    
    const format = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, "");
    
    // Escape special characters for ICS
    const escapeICS = (str: string) => str.replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");
    
    const locationStr = escapeICS(getLocationString());
    const descriptionStr = escapeICS(`Mã đặt lịch: ${bookingId}\nDịch vụ: ${getServiceNames()}\nKhách hàng: ${data.name}\nSĐT: ${data.phone}`);

    const content = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//IVY Beauty Spa//Booking//EN",
      "BEGIN:VEVENT",
      `UID:${bookingId}@ivybeautyspa.com`,
      `DTSTAMP:${format(new Date())}`,
      `DTSTART:${format(startDate)}`,
      `DTEND:${format(endDate)}`,
      "SUMMARY:Hẹn tại IVY Beauty & Spa",
      `DESCRIPTION:${descriptionStr}`,
      `LOCATION:${locationStr}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n"); // ICS prefers CRLF
    
    const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.download = `booking-${bookingId}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveQR = () => {
    const canvas = document.getElementById('booking-qr') as HTMLCanvasElement;
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `ivy-booking-${bookingId}.png`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' 
      ? `${window.location.origin}/booking/${bookingId}/checkin`
      : `https://ivybeautyspa.com/booking/${bookingId}/checkin`;

    const shareData = {
      title: 'IVY Beauty & Spa Booking',
      text: `Lịch hẹn của ${data.name} tại IVY Beauty & Spa vào lúc ${data.time} ngày ${data.date ? new Date(data.date).toLocaleDateString('vi-VN') : ''}`,
      url: shareUrl
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback to copy text
      const text = `${shareData.title}\n${shareData.text}\nXem chi tiết: ${shareUrl}`;
      navigator.clipboard.writeText(text);
      alert('Đã sao chép thông tin đặt lịch!');
    }
  };

  // Generate QR URL
  const qrUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/booking/${bookingId}/checkin`
    : `https://ivybeautyspa.com/booking/${bookingId}/checkin`;

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-6 overflow-y-auto">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
        <CheckCircle2 className="w-8 h-8 text-green-600" />
      </div>

      <div className="space-y-2">
        <h3 className="text-2xl font-playfair font-bold text-gray-900">
          Đặt Lịch Thành Công!
        </h3>
        <p className="text-gray-500 max-w-md text-sm">
          Mã đặt lịch của bạn là <span className="font-mono font-bold text-gray-900">#{bookingId}</span>
        </p>
      </div>

      {/* QR Code */}
      <div className="flex flex-col items-center gap-3">
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
          <QRCodeCanvas 
            id="booking-qr"
            value={qrUrl} 
            size={160}
            level="M"
            includeMargin={true}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={handleSaveQR} className="text-xs gap-1 h-8">
            <Download className="w-3 h-3" /> Lưu QR
          </Button>
          <Button variant="ghost" size="sm" onClick={handleShare} className="text-xs gap-1 h-8">
            <Share2 className="w-3 h-3" /> Chia sẻ
          </Button>
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl p-6 w-full max-w-md space-y-4 text-left">
        <div className="flex items-start gap-3">
          <Calendar className="w-5 h-5 text-ivy-primary mt-0.5" />
          <div>
            <p className="font-medium text-gray-900">Thời gian hẹn</p>
            <p className="text-sm text-gray-600">
              {data.time}, {data.date ? new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }).format(data.date) : ''}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-ivy-primary mt-0.5" />
          <div>
            <p className="font-medium text-gray-900">Địa điểm</p>
            <p className="text-sm text-gray-600">
              {location ? (typeof location.name === 'string' ? location.name : location.name.vi) : ''}
            </p>
            <p className="text-xs text-gray-500">
              {getLocationString()}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
        <Button 
          variant="outline" 
          className="flex-1 gap-2"
          onClick={() => window.open(getGoogleCalendarUrl(), '_blank')}
        >
          <ExternalLink className="w-4 h-4" />
          Google Calendar
        </Button>
        <Button 
          variant="outline" 
          className="flex-1 gap-2"
          onClick={downloadICal}
        >
          <Download className="w-4 h-4" />
          Tải iCal
        </Button>
      </div>

      <div className="pt-2">
        <Button 
          onClick={onClose}
          className="bg-ivy-primary hover:bg-ivy-primary/90 text-white min-w-[200px]"
        >
          Hoàn Tất
        </Button>
      </div>
    </div>
  );
}
