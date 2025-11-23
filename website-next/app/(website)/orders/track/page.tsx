'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Package, Truck, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function OrderTrackingPage() {
  const [orderId, setOrderId] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setIsSearching(true);
    
    // Simulate API call
    setTimeout(() => {
      setResult({
        id: orderId,
        status: 'shipping',
        date: '20/11/2025',
        items: 2,
        total: 1500000
      });
      setIsSearching(false);
    }, 1000);
  };

  return (
    <div className="min-h-[70vh] bg-[#FFFAFB] py-12 md:py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-playfair font-bold text-ivy-text-primary mb-4">
              Tra Cứu Đơn Hàng
            </h1>
            <p className="text-gray-500">
              Nhập mã đơn hàng của bạn để kiểm tra trạng thái vận chuyển
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8 mb-8">
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="orderId">Mã đơn hàng</Label>
                <div className="relative">
                  <Input 
                    id="orderId" 
                    placeholder="Ví dụ: IVY-123456" 
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    className="pl-10 py-6"
                  />
                  <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                </div>
              </div>
              <Button 
                type="submit" 
                disabled={isSearching || !orderId}
                className="w-full bg-ivy-primary hover:bg-ivy-primary-hover text-white py-6 text-lg"
              >
                {isSearching ? 'Đang tìm kiếm...' : 'Tra Cứu'}
              </Button>
            </form>
          </div>

          {result && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-between items-start mb-6 pb-6 border-b border-gray-100">
                <div>
                  <h3 className="font-bold text-lg text-ivy-text-primary">Đơn hàng #{result.id}</h3>
                  <p className="text-sm text-gray-500">Đặt ngày: {result.date}</p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-50 text-blue-700">
                    <Truck className="w-3 h-3 mr-1" /> Đang giao hàng
                  </span>
                </div>
              </div>

              <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
                <div className="relative">
                  <div className="absolute -left-8 w-6 h-6 rounded-full bg-green-100 border-2 border-white flex items-center justify-center z-10">
                    <CheckCircle2 className="w-3 h-3 text-green-600" />
                  </div>
                  <h4 className="font-medium text-gray-900">Đã xác nhận</h4>
                  <p className="text-sm text-gray-500">20/11/2025 - 09:30</p>
                </div>

                <div className="relative">
                  <div className="absolute -left-8 w-6 h-6 rounded-full bg-green-100 border-2 border-white flex items-center justify-center z-10">
                    <Package className="w-3 h-3 text-green-600" />
                  </div>
                  <h4 className="font-medium text-gray-900">Đã đóng gói</h4>
                  <p className="text-sm text-gray-500">20/11/2025 - 14:15</p>
                </div>

                <div className="relative">
                  <div className="absolute -left-8 w-6 h-6 rounded-full bg-blue-100 border-2 border-blue-500 flex items-center justify-center z-10 shadow-[0_0_0_4px_rgba(59,130,246,0.1)]">
                    <Truck className="w-3 h-3 text-blue-600" />
                  </div>
                  <h4 className="font-medium text-blue-700">Đang giao hàng</h4>
                  <p className="text-sm text-gray-500">21/11/2025 - 08:00</p>
                  <p className="text-sm text-gray-600 mt-1 bg-gray-50 p-2 rounded">
                    Đơn hàng đang được giao bởi đối tác vận chuyển. Dự kiến giao trong hôm nay.
                  </p>
                </div>

                <div className="relative opacity-50">
                  <div className="absolute -left-8 w-6 h-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center z-10">
                    <CheckCircle2 className="w-3 h-3 text-gray-400" />
                  </div>
                  <h4 className="font-medium text-gray-900">Giao thành công</h4>
                  <p className="text-sm text-gray-500">Dự kiến: 21/11/2025</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
