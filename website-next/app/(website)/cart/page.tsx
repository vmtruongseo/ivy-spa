'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/components/features/cart/CartContext';
import { cn } from '@/lib/utils';

export default function CartPage() {
  const { items, removeItem, total, addItem } = useCart();

  const updateQuantity = (id: string, currentQuantity: number, change: number) => {
    const item = items.find(i => i.id === id);
    if (!item) return;

    if (currentQuantity + change < 1) {
      removeItem(id);
    } else {
      // Since addItem adds to existing quantity, we need to calculate the difference
      // Actually, the current context implementation is a bit limited for direct setQuantity
      // But addItem adds to existing. 
      // Let's look at addItem implementation:
      // return current.map(item => item.id === newItem.id ? { ...item, quantity: item.quantity + newItem.quantity } : item);
      
      // So to increase by 1: addItem({ ...item, quantity: 1 })
      // To decrease by 1: addItem({ ...item, quantity: -1 })
      
      addItem({ ...item, quantity: change });
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center container mx-auto px-4 py-20">
        <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-12 h-12 text-gray-300" />
        </div>
        <h1 className="text-3xl font-playfair font-bold text-ivy-text-primary mb-4">Giỏ hàng trống</h1>
        <p className="text-gray-500 mb-8 text-center max-w-md">
          Có vẻ như bạn chưa thêm sản phẩm nào vào giỏ hàng. 
          Hãy khám phá các sản phẩm chăm sóc sắc đẹp của chúng tôi.
        </p>
        <Link href="/products">
          <Button className="bg-ivy-primary hover:bg-ivy-primary-hover text-white px-8 py-6 text-lg">
            Tiếp tục mua sắm
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFAFB] min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 mb-8 text-sm text-gray-500">
          <Link href="/" className="hover:text-ivy-primary">Trang chủ</Link>
          <span>/</span>
          <span className="text-ivy-text-primary font-medium">Giỏ hàng</span>
        </div>

        <h1 className="text-3xl md:text-4xl font-playfair font-bold text-ivy-text-primary mb-8">
          Giỏ Hàng Của Bạn <span className="text-xl font-sans font-normal text-gray-500">({items.length} sản phẩm)</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b border-gray-100 text-sm font-medium text-gray-500">
                <div className="col-span-6">Sản phẩm</div>
                <div className="col-span-2 text-center">Đơn giá</div>
                <div className="col-span-2 text-center">Số lượng</div>
                <div className="col-span-2 text-right">Thành tiền</div>
              </div>

              <div className="divide-y divide-gray-100">
                {items.map((item) => (
                  <div key={item.id} className="p-4 md:p-6 group transition-colors hover:bg-gray-50/50">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      {/* Product Info */}
                      <div className="col-span-1 md:col-span-6 flex gap-4">
                        <div className="relative w-20 h-20 md:w-24 md:h-24 bg-gray-100 rounded-lg overflow-hidden shrink-0 border border-gray-100">
                          <Image 
                            src={item.image} 
                            alt={item.name} 
                            fill 
                            className="object-cover"
                          />
                        </div>
                        <div className="flex flex-col justify-center">
                          <Link href={`/products/${item.id}`} className="font-medium text-ivy-text-primary hover:text-ivy-primary transition-colors line-clamp-2 mb-1">
                            {item.name}
                          </Link>
                          
                          {/* Package Items Display */}
                          {item.type === 'package' && item.includedItems && item.includedItems.length > 0 && (
                            <div className="mt-1 text-xs text-gray-500 bg-gray-50 p-2 rounded border border-gray-100 w-fit">
                              <p className="font-medium mb-1 text-gray-700">Bao gồm:</p>
                              <ul className="list-disc list-inside space-y-0.5">
                                {item.includedItems.map((subItem, idx) => (
                                  <li key={idx} className="line-clamp-1">
                                    {subItem.quantity}x {subItem.name}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <button 
                            onClick={() => removeItem(item.id)}
                            className="text-sm text-red-400 hover:text-red-600 flex items-center gap-1 w-fit md:hidden mt-2"
                          >
                            <Trash2 className="w-3 h-3" /> Xóa
                          </button>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="col-span-1 md:col-span-2 text-left md:text-center">
                        <span className="md:hidden text-sm text-gray-500 mr-2">Đơn giá:</span>
                        <span className="font-medium text-gray-900">
                          {item.price.toLocaleString('vi-VN')}đ
                        </span>
                      </div>

                      {/* Quantity */}
                      <div className="col-span-1 md:col-span-2 flex justify-start md:justify-center">
                        <div className="flex items-center border border-gray-200 rounded-lg bg-white">
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity, -1)}
                            className="p-2 hover:bg-gray-50 text-gray-500 hover:text-ivy-primary transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity, 1)}
                            className="p-2 hover:bg-gray-50 text-gray-500 hover:text-ivy-primary transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Total */}
                      <div className="col-span-1 md:col-span-2 flex justify-between md:justify-end items-center">
                        <span className="md:hidden text-sm text-gray-500">Thành tiền:</span>
                        <div className="text-right">
                          <span className="block font-bold text-ivy-primary">
                            {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                          </span>
                          <button 
                            onClick={() => removeItem(item.id)}
                            className="hidden md:inline-flex text-xs text-gray-400 hover:text-red-500 mt-1 items-center gap-1 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" /> Xóa
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center pt-4">
              <Link href="/products" className="text-ivy-primary hover:text-ivy-primary-hover flex items-center gap-2 font-medium transition-colors">
                <ArrowLeft className="w-4 h-4" /> Tiếp tục mua sắm
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h2 className="font-playfair text-xl font-bold text-ivy-text-primary mb-6 pb-4 border-b border-gray-100">
                Tổng Đơn Hàng
              </h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Tạm tính</span>
                  <span className="font-medium">{total.toLocaleString('vi-VN')}đ</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Phí vận chuyển</span>
                  <span className="text-green-600 font-medium">Miễn phí</span>
                </div>
                <div className="pt-4 border-t border-gray-100 flex justify-between items-end">
                  <span className="font-bold text-lg text-ivy-text-primary">Tổng cộng</span>
                  <div className="text-right">
                    <span className="block text-2xl font-bold text-ivy-primary">
                      {total.toLocaleString('vi-VN')}đ
                    </span>
                    <span className="text-xs text-gray-500">(Đã bao gồm VAT)</span>
                  </div>
                </div>
              </div>

              <Link href="/checkout" className="block w-full">
                <Button className="w-full bg-ivy-primary hover:bg-ivy-primary-hover text-white py-6 text-lg shadow-lg shadow-ivy-primary/20">
                  Tiến Hành Thanh Toán
                </Button>
              </Link>

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <ShieldCheck className="w-5 h-5 text-green-500" />
                  <span>Bảo mật thanh toán 100%</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <ShoppingBag className="w-5 h-5 text-ivy-primary" />
                  <span>Đổi trả trong vòng 7 ngày</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Footer */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-[0_-4px_16px_rgba(0,0,0,0.1)] z-50 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-between mb-3">
          <span className="text-gray-600 font-medium">Tổng cộng</span>
          <span className="text-xl font-bold text-ivy-primary">{total.toLocaleString('vi-VN')}đ</span>
        </div>
        <Link href="/checkout" className="block w-full">
          <Button className="w-full bg-ivy-primary hover:bg-ivy-primary-hover text-white py-3 text-base shadow-lg shadow-ivy-primary/20">
            Thanh Toán Ngay
          </Button>
        </Link>
      </div>
    </div>
  );
}
