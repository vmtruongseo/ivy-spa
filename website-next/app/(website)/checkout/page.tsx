'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CreditCard, Truck, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useCart } from '@/components/features/cart/CartContext';
import { cn } from '@/lib/utils';

export default function CheckoutPage() {
  const { items, total } = useCart();
  const [paymentMethod, setPaymentMethod] = useState('cod');

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFAFB]">
        <div className="text-center">
          <h1 className="text-2xl font-playfair font-bold mb-4">Giỏ hàng trống</h1>
          <Link href="/products">
            <Button>Quay lại mua sắm</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFAFB] min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 mb-8 text-sm text-gray-500">
          <Link href="/cart" className="hover:text-ivy-primary flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Quay lại giỏ hàng
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Shipping & Payment */}
          <div className="lg:col-span-7 space-y-8">
            {/* Shipping Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                <div className="w-8 h-8 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary font-bold">1</div>
                <h2 className="font-playfair text-xl font-bold text-ivy-text-primary">Thông Tin Giao Hàng</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Họ và tên <span className="text-red-500">*</span></Label>
                  <Input id="fullName" placeholder="Nguyễn Văn A" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Số điện thoại <span className="text-red-500">*</span></Label>
                  <Input id="phone" placeholder="0912 345 678" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="email@example.com" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Địa chỉ nhận hàng <span className="text-red-500">*</span></Label>
                  <Input id="address" placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="note">Ghi chú đơn hàng</Label>
                  <Textarea id="note" placeholder="Ví dụ: Giao hàng giờ hành chính, gọi trước khi giao..." />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                <div className="w-8 h-8 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary font-bold">2</div>
                <h2 className="font-playfair text-xl font-bold text-ivy-text-primary">Phương Thức Thanh Toán</h2>
              </div>

              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                <div className={cn(
                  "flex items-start space-x-4 border rounded-lg p-4 cursor-pointer transition-all",
                  paymentMethod === 'cod' ? "border-ivy-primary bg-ivy-primary/5 ring-1 ring-ivy-primary" : "border-gray-200 hover:border-gray-300"
                )}>
                  <RadioGroupItem value="cod" id="cod" className="mt-1" />
                  <div className="flex-1">
                    <Label htmlFor="cod" className="font-medium text-gray-900 cursor-pointer block mb-1">
                      Thanh toán khi nhận hàng (COD)
                    </Label>
                    <p className="text-sm text-gray-500">Thanh toán bằng tiền mặt khi nhân viên giao hàng đến.</p>
                  </div>
                  <Truck className="w-6 h-6 text-gray-400" />
                </div>

                <div className={cn(
                  "flex items-start space-x-4 border rounded-lg p-4 cursor-pointer transition-all",
                  paymentMethod === 'banking' ? "border-ivy-primary bg-ivy-primary/5 ring-1 ring-ivy-primary" : "border-gray-200 hover:border-gray-300"
                )}>
                  <RadioGroupItem value="banking" id="banking" className="mt-1" />
                  <div className="flex-1">
                    <Label htmlFor="banking" className="font-medium text-gray-900 cursor-pointer block mb-1">
                      Chuyển khoản ngân hàng
                    </Label>
                    <p className="text-sm text-gray-500">Quét mã QR hoặc chuyển khoản trực tiếp.</p>
                    
                    {paymentMethod === 'banking' && (
                      <div className="mt-4 p-4 bg-white rounded border border-gray-200 text-sm">
                        <p className="font-medium mb-2">Thông tin chuyển khoản:</p>
                        <ul className="space-y-1 text-gray-600">
                          <li>Ngân hàng: <strong>Vietcombank</strong></li>
                          <li>Số tài khoản: <strong>1234 5678 9999</strong></li>
                          <li>Chủ tài khoản: <strong>IVY BEAUTY SPA</strong></li>
                          <li>Nội dung: <strong>[SĐT] - Thanh toan don hang</strong></li>
                        </ul>
                      </div>
                    )}
                  </div>
                  <CreditCard className="w-6 h-6 text-gray-400" />
                </div>
              </RadioGroup>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8 sticky top-24">
              <h2 className="font-playfair text-xl font-bold text-ivy-text-primary mb-6 pb-4 border-b border-gray-100">
                Đơn Hàng Của Bạn
              </h2>

              <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="relative w-16 h-16 bg-gray-100 rounded-md overflow-hidden shrink-0 border border-gray-100">
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                      <div className="absolute top-0 right-0 bg-gray-900/50 text-white text-[10px] px-1.5 py-0.5 rounded-bl-md">
                        x{item.quantity}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900 line-clamp-2">{item.name}</h3>
                      <p className="text-sm text-ivy-primary font-medium mt-1">
                        {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-gray-600">
                  <span>Tạm tính</span>
                  <span className="font-medium">{total.toLocaleString('vi-VN')}đ</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Phí vận chuyển</span>
                  <span className="text-green-600 font-medium">Miễn phí</span>
                </div>
                <div className="flex justify-between items-end pt-2">
                  <span className="font-bold text-lg text-ivy-text-primary">Tổng cộng</span>
                  <span className="block text-2xl font-bold text-ivy-primary">
                    {total.toLocaleString('vi-VN')}đ
                  </span>
                </div>
              </div>

              <Button className="w-full mt-8 bg-ivy-primary hover:bg-ivy-primary-hover text-white py-6 text-lg shadow-lg shadow-ivy-primary/20">
                Đặt Hàng Ngay
              </Button>

              <p className="text-xs text-center text-gray-500 mt-4">
                Bằng cách đặt hàng, bạn đồng ý với <Link href="/legal/terms" className="underline hover:text-ivy-primary">Điều khoản sử dụng</Link> của chúng tôi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
