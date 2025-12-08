'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CreditCard, Truck, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useCart } from '@/components/features/cart/CartContext';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState('');
  const [selectedShipping, setSelectedShipping] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [config, setConfig] = useState<{
    paymentMethods: any[];
    shippingMethods: any[];
  }>({ paymentMethods: [], shippingMethods: [] });
  const [loadingConfig, setLoadingConfig] = useState(true);
  
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    note: ''
  });

  const shippingCost = React.useMemo(() => {
    if (!selectedShipping) return 0;
    const method = config.shippingMethods.find(m => m.id === selectedShipping);
    return method ? (method.rate || 0) : 0;
  }, [selectedShipping, config.shippingMethods]);

  const finalTotal = total + shippingCost;

  React.useEffect(() => {
    fetch('/api/checkout/config')
      .then(res => res.json())
      .then(data => {
        setConfig(data);
        if (data.paymentMethods?.length > 0) setPaymentMethod(data.paymentMethods[0].id);
        if (data.shippingMethods?.length > 0) setSelectedShipping(data.shippingMethods[0].id);
        setLoadingConfig(false);
      })
      .catch(err => {
        console.error('Failed to load checkout config:', err);
        setLoadingConfig(false);
      });
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.fullName || !formData.phone || !formData.address) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc (*)');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: items.map(item => ({
            type: item.type || 'product',
            id: item.id,
            quantity: item.quantity,
            price: item.price
          })),
          customerInfo: formData,
          total: finalTotal, // Note: Backend should recalculate total with shipping
          source: 'customer',
          paymentMethod: paymentMethod,
          shippingMethod: selectedShipping
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Có lỗi xảy ra khi đặt hàng');
      }

      // Success
      toast.success('Đặt hàng thành công!');
      clearCart();
      router.push(`/checkout/confirmation?orderId=${data.id}`);
      
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'Có lỗi xảy ra, vui lòng thử lại');
    } finally {
      setIsSubmitting(false);
    }
  };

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
                  <Input 
                    id="fullName" 
                    placeholder="Nguyễn Văn A" 
                    value={formData.fullName}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Số điện thoại <span className="text-red-500">*</span></Label>
                  <Input 
                    id="phone" 
                    placeholder="0912 345 678" 
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="email@example.com" 
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Địa chỉ nhận hàng <span className="text-red-500">*</span></Label>
                  <Input 
                    id="address" 
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố" 
                    value={formData.address}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="note">Ghi chú đơn hàng</Label>
                  <Textarea 
                    id="note" 
                    placeholder="Ví dụ: Giao hàng giờ hành chính, gọi trước khi giao..." 
                    value={formData.note}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>

            {/* Shipping Method */}
            {config.shippingMethods.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                  <div className="w-8 h-8 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary font-bold">2</div>
                  <h2 className="font-playfair text-xl font-bold text-ivy-text-primary">Phương Thức Vận Chuyển</h2>
                </div>

                <RadioGroup value={selectedShipping} onValueChange={setSelectedShipping} className="space-y-4">
                  {config.shippingMethods.map((method) => (
                    <div key={method.id} className={cn(
                      "flex items-start space-x-4 border rounded-lg p-4 cursor-pointer transition-all",
                      selectedShipping === method.id ? "border-ivy-primary bg-ivy-primary/5 ring-1 ring-ivy-primary" : "border-gray-200 hover:border-gray-300"
                    )}>
                      <RadioGroupItem value={method.id} id={method.id} className="mt-1" />
                      <div className="flex-1">
                        <Label htmlFor={method.id} className="font-medium text-gray-900 cursor-pointer block mb-1">
                          {method.name}
                        </Label>
                        <p className="text-sm text-gray-500">{method.description}</p>
                      </div>
                      <div className="font-medium text-ivy-primary">
                        {method.rate === 0 ? 'Miễn phí' : `${(method.rate || 0).toLocaleString('vi-VN')}đ`}
                      </div>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            )}

            {/* Payment Method */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                <div className="w-8 h-8 rounded-full bg-ivy-primary/10 flex items-center justify-center text-ivy-primary font-bold">{config.shippingMethods.length > 0 ? 3 : 2}</div>
                <h2 className="font-playfair text-xl font-bold text-ivy-text-primary">Phương Thức Thanh Toán</h2>
              </div>

              {loadingConfig ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-ivy-primary" />
                </div>
              ) : (
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                  {config.paymentMethods.map((method) => (
                    <div key={method.id} className={cn(
                      "flex items-start space-x-4 border rounded-lg p-4 cursor-pointer transition-all",
                      paymentMethod === method.id ? "border-ivy-primary bg-ivy-primary/5 ring-1 ring-ivy-primary" : "border-gray-200 hover:border-gray-300"
                    )}>
                      <RadioGroupItem value={method.id} id={method.id} className="mt-1" />
                      <div className="flex-1">
                        <Label htmlFor={method.id} className="font-medium text-gray-900 cursor-pointer block mb-1">
                          {method.name}
                        </Label>
                        <p className="text-sm text-gray-500">{method.description}</p>
                        
                        {method.type === 'bank_transfer' && paymentMethod === method.id && method.instructions && (
                          <div className="mt-4 p-4 bg-white rounded border border-gray-200 text-sm" dangerouslySetInnerHTML={{ __html: method.instructions }} />
                        )}
                      </div>
                      {method.type === 'cod' && <Truck className="w-6 h-6 text-gray-400" />}
                      {method.type === 'bank_transfer' && <CreditCard className="w-6 h-6 text-gray-400" />}
                    </div>
                  ))}
                </RadioGroup>
              )}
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
                  <span className={shippingCost === 0 ? "text-green-600 font-medium" : "font-medium"}>
                    {shippingCost === 0 ? 'Miễn phí' : `${shippingCost.toLocaleString('vi-VN')}đ`}
                  </span>
                </div>
                <div className="flex justify-between items-end pt-2">
                  <span className="font-bold text-lg text-ivy-text-primary">Tổng cộng</span>
                  <span className="block text-2xl font-bold text-ivy-primary">
                    {finalTotal.toLocaleString('vi-VN')}đ
                  </span>
                </div>
              </div>

              <Button 
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full mt-8 bg-ivy-primary hover:bg-ivy-primary-hover text-white py-6 text-lg shadow-lg shadow-ivy-primary/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Đang xử lý...
                  </>
                ) : (
                  'Đặt Hàng Ngay'
                )}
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
