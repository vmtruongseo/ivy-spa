'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, ArrowRight, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function OrderConfirmationPage() {
  // In a real app, we would fetch order details using a query param like ?orderId=...
  const orderId = "IVY-" + Math.floor(100000 + Math.random() * 900000);

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#FFFAFB] py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 text-center">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          
          <h1 className="text-3xl md:text-4xl font-playfair font-bold text-ivy-text-primary mb-4">
            Đặt Hàng Thành Công!
          </h1>
          
          <p className="text-gray-500 text-lg mb-8">
            Cảm ơn bạn đã tin tưởng và mua sắm tại IVY Beauty & Spa. <br className="hidden md:block" />
            Đơn hàng của bạn đang được xử lý.
          </p>

          <div className="bg-gray-50 rounded-xl p-6 mb-8 text-left max-w-md mx-auto">
            <div className="flex justify-between mb-2">
              <span className="text-gray-500">Mã đơn hàng:</span>
              <span className="font-bold text-ivy-text-primary">{orderId}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-gray-500">Ngày đặt:</span>
              <span className="font-medium text-gray-900">{new Date().toLocaleDateString('vi-VN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Phương thức:</span>
              <span className="font-medium text-gray-900">Thanh toán khi nhận hàng (COD)</span>
            </div>
          </div>

          <p className="text-sm text-gray-500 mb-8">
            Một email xác nhận đã được gửi đến hộp thư của bạn. <br />
            Chúng tôi sẽ liên hệ sớm nhất để xác nhận thông tin giao hàng.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/products">
              <Button className="w-full sm:w-auto bg-ivy-primary hover:bg-ivy-primary-hover text-white px-8 py-6">
                <ShoppingBag className="w-4 h-4 mr-2" /> Tiếp Tục Mua Sắm
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="w-full sm:w-auto px-8 py-6">
                Về Trang Chủ <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
