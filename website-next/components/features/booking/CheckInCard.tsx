"use client";

import React, { useEffect, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Calendar, MapPin, User, Scissors } from 'lucide-react';
import { LOCATIONS } from '@/data/locations';
import { SERVICES } from '@/data/services';

interface CheckInCardProps {
  bookingId: string;
}

export function CheckInCard({ bookingId }: CheckInCardProps) {
  // Mock data simulation
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    // Simulate API fetch
    // In a real app, this would fetch from /api/bookings/${bookingId}
    setTimeout(() => {
      setData({
        id: bookingId,
        status: 'confirmed',
        customer: {
          name: 'Nguyễn Văn A', // Mock data
          phone: '090 123 4567',
          email: 'nguyenvana@example.com'
        },
        booking: {
          date: new Date(),
          time: '14:30',
          locationId: 'ivy-center', // Mock location
          serviceIds: ['sv-001', 'sv-002'] // Mock services
        }
      });
      setLoading(false);
    }, 1000);
  }, [bookingId]);

  if (loading) {
    return (
      <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ivy-primary mx-auto mb-4"></div>
        <p className="text-gray-500">Đang tải thông tin...</p>
      </div>
    );
  }

  const location = LOCATIONS.find(l => l.id === data.booking.locationId) || LOCATIONS[0];
  const services = SERVICES.filter(s => data.booking.serviceIds.includes(s.id));
  // Fallback if no services match mock IDs
  const displayServices = services.length > 0 ? services : [SERVICES[0], SERVICES[1]];

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
      <div className="bg-ivy-primary p-6 text-center text-white">
        <h1 className="text-2xl font-playfair font-bold mb-2">Phiếu Xác Nhận</h1>
        <p className="opacity-90">IVY Beauty & Spa</p>
      </div>
      
      <div className="p-6 space-y-6">
        <div className="text-center">
          <p className="text-sm text-gray-500 mb-1">Mã đặt lịch</p>
          <p className="text-2xl font-mono font-bold text-gray-900">#{bookingId}</p>
          <div className="mt-2 inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
            Đã xác nhận
          </div>
        </div>

        <div className="flex justify-center">
           <div className="p-2 bg-white border border-gray-200 rounded-lg">
            <QRCodeCanvas 
                value={typeof window !== 'undefined' ? window.location.href : ''}
                size={160}
            />
           </div>
        </div>

        <div className="space-y-4 border-t border-gray-100 pt-6">
            <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                    <p className="text-sm text-gray-500">Khách hàng</p>
                    <p className="font-medium text-gray-900">{data.customer.name}</p>
                    <p className="text-sm text-gray-600">{data.customer.phone}</p>
                </div>
            </div>

            <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                    <p className="text-sm text-gray-500">Thời gian</p>
                    <p className="font-medium text-gray-900">
                        {data.booking.time}, {new Date(data.booking.date).toLocaleDateString('vi-VN')}
                    </p>
                </div>
            </div>

            <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                    <p className="text-sm text-gray-500">Địa điểm</p>
                    <p className="font-medium text-gray-900">
                        {typeof location.name === 'string' ? location.name : location.name.vi}
                    </p>
                    <p className="text-sm text-gray-600">
                        {getLocationAddress(location)}
                    </p>
                </div>
            </div>

            <div className="flex items-start gap-3">
                <Scissors className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                    <p className="text-sm text-gray-500">Dịch vụ ({displayServices.length})</p>
                    <ul className="list-disc list-inside text-sm text-gray-900 mt-1">
                        {displayServices.map((s: any) => (
                            <li key={s.id}>{typeof s.name === 'string' ? s.name : s.name.vi}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
      </div>
      
      <div className="bg-gray-50 p-4 text-center text-xs text-gray-500">
        Vui lòng đưa mã này cho nhân viên lễ tân khi đến check-in.
      </div>
    </div>
  );
}

function getLocationAddress(location: any) {
    if (!location) return "";
    if (typeof location.address === 'string') return location.address;
    if (location.address && typeof location.address === 'object') {
      if ('full' in location.address && location.address.full?.vi) return location.address.full.vi;
      if ('vi' in location.address) return location.address.vi;
    }
    return "";
}
