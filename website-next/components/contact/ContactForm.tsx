"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"; // Assuming you have this or will use standard input
import { Textarea } from "@/components/ui/textarea"; // Assuming you have this or will use standard textarea
import { Send } from "lucide-react";

export default function ContactForm() {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
      <h2 className="font-playfair text-3xl font-bold text-ivy-ink mb-6">Gửi Tin Nhắn</h2>
      <form className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium text-gray-700">Họ và tên</label>
            <input 
              type="text" 
              id="name" 
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all"
              placeholder="Nhập họ tên của bạn"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium text-gray-700">Số điện thoại</label>
            <input 
              type="tel" 
              id="phone" 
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
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all"
            placeholder="Nhập địa chỉ email"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="message" className="text-sm font-medium text-gray-700">Nội dung</label>
          <textarea 
            id="message" 
            rows={5}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all resize-none"
            placeholder="Bạn cần tư vấn về dịch vụ nào?"
          ></textarea>
        </div>

        <Button className="w-full py-6 text-lg shadow-lg shadow-ivy-primary/20 group">
          Gửi Tin Nhắn
          <Send className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>
      </form>
    </div>
  );
}
