'use client';

import React, { useState } from 'react';
import { Phone, Mail, MapPin, Facebook, Instagram, Send, User, MessageSquare, CheckCircle2, Info } from 'lucide-react';

export default function ContactSection() {
  const [formState, setFormState] = useState<'idle' | 'submitting' | 'success'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormState('submitting');
    // Simulate API call
    setTimeout(() => {
      setFormState('success');
    }, 1500);
  };

  return (
    <section className="py-24 bg-ivy-bg">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Contact Info */}
          <div>
            <div className="mb-12">
              <span className="text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest mb-4 block">
                Liên Hệ
              </span>
              <h2 className="text-4xl md:text-5xl font-playfair font-bold text-ivy-text mb-6">
                Gửi Tin Nhắn <span className="text-ivy-gold">Cho IVY</span>
              </h2>
              <p className="text-lg text-gray-600 font-futura leading-relaxed">
                Đội ngũ tư vấn viên của IVY sẵn sàng giải đáp mọi thắc mắc 
                và hỗ trợ bạn 24/7. Hãy để lại thông tin, chúng tôi sẽ phản hồi 
                trong vòng 15 phút.
              </p>
            </div>

            <div className="space-y-8 mb-12">
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-ivy-primary flex-shrink-0">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-ivy-text font-montserrat mb-1">Hotline Mississauga</h4>
                  <a href="tel:905-232-7899" className="text-xl text-ivy-primary font-bold hover:text-ivy-primary-hover transition-colors block mb-1">
                    905-232-7899
                  </a>
                  <p className="text-sm text-gray-500">10:00 AM – 7:30 PM (Mon-Fri)</p>
                </div>
              </div>

              <div className="flex items-start gap-6">
                <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-ivy-primary flex-shrink-0">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-ivy-text font-montserrat mb-1">Email</h4>
                  <a href="mailto:IvyBeautyAndSpa@gmail.com" className="text-lg text-gray-700 hover:text-ivy-primary transition-colors block mb-1">
                    IvyBeautyAndSpa@gmail.com
                  </a>
                  <p className="text-sm text-gray-500">Phản hồi trong 2 giờ</p>
                </div>
              </div>

              <div className="flex items-start gap-6">
                <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-ivy-primary flex-shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-ivy-text font-montserrat mb-1">Địa Chỉ Mississauga</h4>
                  <p className="text-gray-700 mb-2">800 Dundas Street E., Unit 101<br/>Mississauga ON, L4Y 2B6</p>
                  <a href="https://share.google/P80XnOBnzqinbWUqz" target="_blank" rel="noopener noreferrer" className="text-ivy-primary font-semibold hover:underline text-sm inline-flex items-center gap-1">
                    Xem bản đồ <span className="text-xs">→</span>
                  </a>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Kết Nối Với IVY</p>
              <div className="flex gap-4">
                <a href="https://www.facebook.com/ivybeautyspainc" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-600 hover:text-blue-600 hover:shadow-md transition-all">
                  <Facebook className="w-5 h-5" />
                </a>
                <a href="https://www.instagram.com/ivybeautyspainc/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-600 hover:text-pink-600 hover:shadow-md transition-all">
                  <Instagram className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
            {formState === 'success' ? (
              <div className="text-center py-12 animate-fadeIn">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-playfair font-bold text-ivy-text mb-4">Gửi Tin Nhắn Thành Công!</h3>
                <p className="text-gray-600 mb-8">
                  Cảm ơn bạn đã liên hệ với IVY. Chúng tôi sẽ phản hồi trong thời gian sớm nhất.
                </p>
                <button 
                  onClick={() => setFormState('idle')}
                  className="text-ivy-primary font-semibold hover:underline"
                >
                  Gửi Tin Nhắn Khác
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <User className="w-4 h-4 text-ivy-primary" />
                    Họ và Tên *
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    placeholder="Nguyễn Văn A"
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="phone" className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-ivy-primary" />
                      Số Điện Thoại *
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      required
                      placeholder="090 123 4567"
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-ivy-primary" />
                      Email *
                    </label>
                    <input
                      type="email"
                      id="email"
                      required
                      placeholder="email@example.com"
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="service" className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-ivy-primary" />
                    Dịch Vụ Quan Tâm *
                  </label>
                  <select
                    id="service"
                    required
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all bg-white"
                  >
                    <option value="">-- Chọn dịch vụ --</option>
                    <option value="facial-care">Chăm Sóc Da Mặt</option>
                    <option value="skin-treatment">Điều Trị Da</option>
                    <option value="body-care">Chăm Sóc Body</option>
                    <option value="permanent-makeup">Phun Xăm Thẩm Mỹ</option>
                    <option value="lash-extensions">Nối Mi</option>
                    <option value="relaxation">Thư Giãn</option>
                    <option value="consultation">Tư Vấn Chung</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-ivy-primary" />
                    Nội Dung Tin Nhắn *
                  </label>
                  <textarea
                    id="message"
                    required
                    rows={5}
                    placeholder="Mô tả chi tiết nhu cầu của bạn..."
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-ivy-primary focus:ring-2 focus:ring-ivy-primary/20 outline-none transition-all resize-none"
                  ></textarea>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={formState === 'submitting'}
                    className="w-full bg-ivy-primary text-white py-4 rounded-lg font-montserrat font-bold hover:bg-ivy-primary-hover transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {formState === 'submitting' ? (
                      <>Đang Gửi...</>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Gửi Tin Nhắn
                      </>
                    )}
                  </button>
                  <p className="text-center text-xs text-gray-500 mt-4 flex items-center justify-center gap-1">
                    <Info className="w-3 h-3" />
                    Chúng tôi sẽ phản hồi trong vòng 15 phút
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
