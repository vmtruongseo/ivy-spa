"use client";

import React, { useEffect, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Calendar, MapPin, User, Scissors } from 'lucide-react';

interface CheckInCardProps {
  bookingId: string;
}

export function CheckInCard({ bookingId }: CheckInCardProps) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBooking() {
      try {
        const res = await fetch(`/api/bookings/${bookingId}`);
        if (!res.ok) {
          throw new Error('Booking not found');
        }
        const booking = await res.json();
        setData(booking);
      } catch (err) {
        console.error(err);
        setError('Không tìm thấy thông tin đặt lịch');
      } finally {
        setLoading(false);
      }
    }

    if (bookingId) {
      fetchBooking();
    }
  }, [bookingId]);

  if (loading) {
    return (
      <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ivy-primary mx-auto mb-4"></div>
        <p className="text-gray-500">Đang tải thông tin...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="text-red-500 mb-4">⚠️</div>
        <p className="text-gray-500">{error || 'Không tìm thấy thông tin'}</p>
      </div>
    );
  }

  const bookingDate = new Date(data.startTime);
  const timeString = bookingDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const dateString = bookingDate.toLocaleDateString('vi-VN');

  // Handle location data (populated or ID)
  const locationName = typeof data.location?.name === 'object' ? data.location?.name?.vi : data.location?.name || 'IVY Spa';
  
  let locationAddress = '';
  if (data.location?.address) {
    const addr = data.location.address;
    if (typeof addr === 'string') {
      locationAddress = addr;
    } else if (addr.full) {
      locationAddress = typeof addr.full === 'object' ? addr.full.vi : addr.full;
    } else {
      locationAddress = [addr.street, addr.city].filter(Boolean).join(', ');
    }
  }

  // Handle service data
  const services = Array.isArray(data.service) ? data.service : (data.service ? [data.service] : []);
  const serviceNames = services.map((s: any) => {
      if (!s) return 'Dịch vụ';
      // Handle case where service is just an ID string (not populated)
      if (typeof s === 'string') return 'Dịch vụ (ID: ' + s.slice(-4) + ')';
      
      return typeof s.name === 'object' ? s.name?.vi : s.name || 'Dịch vụ';
  });

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
      <div className="bg-ivy-primary p-6 text-center text-white">
        <h1 className="text-2xl font-playfair font-bold mb-2">Phiếu Xác Nhận</h1>
        <p className="opacity-90">IVY Beauty & Spa</p>
      </div>
      
      <div className="p-6 space-y-6">
        <div className="text-center">
          <p className="text-sm text-gray-500 mb-1">Mã đặt lịch</p>
          <p className="text-2xl font-mono font-bold text-gray-900">#{bookingId.slice(-6).toUpperCase()}</p>
          <div className="mt-2 inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
            {data.status === 'confirmed' ? 'Đã xác nhận' : data.status === 'pending' ? 'Chờ xác nhận' : data.status}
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
                    <p className="font-medium text-gray-900">{data.customer?.name || 'Khách hàng'}</p>
                    <p className="text-sm text-gray-600">{data.customer?.phone || ''}</p>
                </div>
            </div>

            <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                    <p className="text-sm text-gray-500">Thời gian</p>
                    <p className="font-medium text-gray-900">
                        {timeString}, {dateString}
                    </p>
                </div>
            </div>

            <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                    <p className="text-sm text-gray-500">Địa điểm</p>
                    <p className="font-medium text-gray-900">
                        {locationName}
                    </p>
                    <p className="text-sm text-gray-600">
                        {locationAddress}
                    </p>
                </div>
            </div>

            <div className="flex items-start gap-3">
                <Scissors className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                    <p className="text-sm text-gray-500">Dịch vụ</p>
                    <ul className="list-disc list-inside text-sm text-gray-900 mt-1">
                        {serviceNames.length > 0 ? (
                            serviceNames.map((name: string, index: number) => (
                                <li key={index}>{name}</li>
                            ))
                        ) : (
                            <li>Chưa chọn dịch vụ</li>
                        )}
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

