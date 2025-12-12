"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Send, Loader2, Download, Share } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";
import { Location } from "@/types/location";

interface ContactFormProps {
  locations?: Location[];
  categories?: any[];
}

export default function ContactForm({ locations = [], categories = [] }: ContactFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);
  const { deferredPrompt, isIOS, isStandalone, promptInstall } = useInstallPrompt();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      message: formData.get('message'),
      location: formData.get('location'),
      service: formData.get('service'),
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error('Failed to send message');

      toast.success('Tin nhắn đã được gửi thành công!');
      setShowThankYou(true);
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      console.error(error);
      toast.error('Có lỗi xảy ra. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
        <h2 className="font-playfair text-3xl font-bold text-ivy-ink mb-2">Gửi Tin Nhắn</h2>
        <p className="text-gray-500 font-futura text-sm mb-8">
          Điền thông tin bên dưới và chúng tôi sẽ phản hồi trong vòng 24 giờ
        </p>
        <form className="space-y-6" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium text-gray-700">Họ và tên</label>
            <input 
              type="text" 
              id="name" 
              name="name"
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all"
              placeholder="Nhập họ tên của bạn"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium text-gray-700">Số điện thoại</label>
            <input 
              type="tel" 
              id="phone" 
              name="phone"
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all"
              placeholder="Nhập số điện thoại"
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-gray-700">Email</label>
          <input 
            type="email" 
            id="email" 
            name="email"
            required
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all"
            placeholder="Nhập địa chỉ email"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="location" className="text-sm font-medium text-gray-700">Chi nhánh</label>
            <Select name="location">
              <SelectTrigger className="w-full px-4 py-3 h-[50px] rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all">
                <SelectValue placeholder="Chọn chi nhánh" />
              </SelectTrigger>
              <SelectContent>
                {locations.map((loc) => (
                  <SelectItem key={loc.id} value={loc.id}>
                    {typeof loc.name === 'string' ? loc.name : loc.name?.vi}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label htmlFor="service" className="text-sm font-medium text-gray-700">Dịch vụ quan tâm</label>
            <Select name="service">
              <SelectTrigger className="w-full px-4 py-3 h-[50px] rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all">
                <SelectValue placeholder="Chọn dịch vụ" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {typeof cat.name === 'string' ? cat.name : cat.name?.vi || 'Dịch vụ'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="message" className="text-sm font-medium text-gray-700">Nội dung</label>
          <textarea 
            id="message" 
            name="message"
            required
            rows={5}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all resize-none"
            placeholder="Bạn cần tư vấn về dịch vụ nào?"
          ></textarea>
        </div>

        <Button 
          type="submit" 
          disabled={isLoading}
          className="w-full py-6 text-lg shadow-lg shadow-ivy-primary/20 group"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Đang gửi...
            </>
          ) : (
            <>
              Gửi Tin Nhắn
              <Send className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </Button>
      </form>
    </div>

    <Dialog open={showThankYou} onOpenChange={setShowThankYou}>
      <DialogContent className="sm:max-w-md bg-white">
        <DialogHeader>
          <DialogTitle className="text-center font-playfair text-2xl text-ivy-primary">
            Cảm ơn bạn đã liên hệ!
          </DialogTitle>
          <DialogDescription className="text-center font-futura pt-2">
            Chúng tôi đã nhận được tin nhắn và sẽ phản hồi trong vòng 24 giờ.
          </DialogDescription>
        </DialogHeader>
        
        {!isStandalone && (deferredPrompt || isIOS) && (
          <div className="bg-gray-50 p-4 rounded-lg mt-4 border border-gray-100">
            <h4 className="font-medium text-ivy-ink mb-2 text-center">
              Cài đặt ứng dụng IVY Spa
            </h4>
            <p className="text-xs text-gray-500 text-center mb-4">
              Nhận thông báo phản hồi nhanh hơn và ưu đãi độc quyền
            </p>
            
            <div className="flex justify-center">
               {isIOS ? (
                 <div className="text-sm text-gray-500 text-center">
                    Nhấn nút <strong>Chia sẻ</strong> <Share className="inline w-4 h-4"/> sau đó chọn <strong>Thêm vào MH chính</strong>
                 </div>
               ) : (
                 <Button onClick={promptInstall} className="bg-ivy-primary hover:bg-ivy-primary-dark text-white w-full">
                   <Download className="w-4 h-4 mr-2" />
                   Cài Đặt Ngay
                 </Button>
               )}
            </div>
          </div>
        )}

        <DialogFooter className="sm:justify-center mt-4">
          <Button type="button" variant="secondary" onClick={() => setShowThankYou(false)}>
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
