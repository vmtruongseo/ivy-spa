'use client';

import { X, Minus, Plus, ShoppingBag, Info, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from './CartContext';
import { cn } from '@/lib/utils';
import { DEFAULT_IMAGES } from '@/lib/image-fallback';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { useRouter } from 'next/navigation';

export function CartSidebar() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, total } = useCart();
  const router = useRouter();

  const handleCheckout = () => {
    closeCart();
    router.push('/checkout');
  };

  const handleViewCart = () => {
    closeCart();
    router.push('/cart');
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998] transition-opacity duration-300",
          isOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
        )}
        onClick={closeCart}
      />
      
      {/* Sidebar */}
      <div className={cn(
        "fixed top-0 right-0 h-full w-full max-w-[420px] bg-[#FFFAFB] shadow-[-4px_0_24px_rgba(0,0,0,0.15)] z-[9999] transform transition-transform duration-400 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] flex flex-col",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-6 h-6 text-ivy-primary" />
            <h2 className="font-playfair text-xl font-bold text-ivy-text-primary flex items-center gap-2">
              Giỏ Hàng
              <span className="text-base font-normal text-gray-500 font-sans">({items.length})</span>
            </h2>
          </div>
          <button 
            onClick={closeCart} 
            className="p-2 -mr-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Items Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <ShoppingBag className="w-10 h-10 opacity-30" />
              </div>
              <p className="text-lg font-medium text-gray-900 mb-1">Giỏ hàng trống</p>
              <p className="text-sm">Chưa có sản phẩm nào trong giỏ hàng của bạn</p>
              <Button 
                onClick={closeCart}
                className="mt-6 bg-ivy-primary hover:bg-ivy-primary-hover text-white"
              >
                Tiếp tục mua sắm
              </Button>
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} className="flex gap-4 group">
                <div className="relative w-24 h-24 bg-gray-100 rounded-lg overflow-hidden shrink-0 border border-gray-100">
                  <ImageWithFallback 
                    src={item.image} 
                    fallbackSrc={DEFAULT_IMAGES.product}
                    alt={item.name} 
                    fill 
                    className="object-cover" 
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between py-1">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-medium text-ivy-text-primary line-clamp-2 group-hover:text-ivy-primary transition-colors">
                        {item.name}
                      </h3>
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="text-gray-300 hover:text-red-500 transition-colors p-1 -mr-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-ivy-primary font-bold mt-1">
                      {item.price.toLocaleString('vi-VN')} VNĐ
                    </p>
                    
                    {/* Package Items Display */}
                    {item.type === 'package' && item.includedItems && item.includedItems.length > 0 && (
                      <div className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded border border-gray-100">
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
                  </div>
                  
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center border border-gray-200 rounded-md bg-white">
                      <button 
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-1.5 hover:bg-gray-50 text-gray-500 hover:text-ivy-primary transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-1.5 hover:bg-gray-50 text-gray-500 hover:text-ivy-primary transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-6 bg-white border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center text-lg font-bold text-ivy-text-primary">
                <span>Tạm tính:</span>
                <span className="text-ivy-primary text-xl">{total.toLocaleString('vi-VN')} VNĐ</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 bg-blue-50 p-2 rounded text-blue-600">
                <Info className="w-4 h-4 shrink-0" />
                <span>Phí vận chuyển sẽ được tính khi thanh toán</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <Button 
                variant="outline" 
                className="h-12 border-gray-200 hover:border-ivy-primary hover:text-ivy-primary"
                onClick={handleViewCart}
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                Xem Giỏ Hàng
              </Button>
              <Button 
                className="h-12 bg-ivy-primary hover:bg-ivy-primary-hover text-white shadow-lg shadow-ivy-primary/20"
                onClick={handleCheckout}
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Thanh Toán
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
