'use client';

import React from 'react';
import Image from 'next/image';
import { Trophy, Award, Flame, Star, Calendar, Handshake, ShieldCheck, Lightbulb, Leaf, CheckCircle2 } from 'lucide-react';

const stats = [
  { icon: Trophy, number: '15+', label: 'Giải Thưởng' },
  { icon: Award, number: '8', label: 'Chứng Nhận Quốc Tế' },
  { icon: Flame, number: '20K+', label: 'Khách Hàng Hài Lòng' },
  { icon: Star, number: '4.9/5', label: 'Đánh Giá Trung Bình' }
];

const awards = [
  {
    title: 'Chứng Nhận ISO 9001:2015',
    organization: 'Tổ Chức Tiêu Chuẩn Quốc Tế',
    year: '2021',
    description: 'Công nhận hệ thống quản lý chất lượng đạt tiêu chuẩn quốc tế, đảm bảo quy trình dịch vụ chuyên nghiệp và an toàn.',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=600&q=80&fit=crop',
    badge: { icon: Award, text: 'Quốc Tế', color: 'bg-ivy-primary' }
  },
  {
    title: 'Top 10 Spa Uy Tín Hải Phòng',
    organization: 'Hiệp Hội Làm Đẹp Việt Nam',
    year: '2021, 2022, 2023',
    description: '3 năm liên tiếp được bình chọn vào Top 10 spa uy tín nhất Hải Phòng dựa trên chất lượng dịch vụ và sự hài lòng của khách hàng.',
    image: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=500&h=600&q=80&fit=crop',
    badge: { icon: Trophy, text: 'Top 10', color: 'bg-ivy-gold' },
    featured: true
  },
  {
    title: 'Đối Tác Chính Thức Công Nghệ Hàn',
    organization: 'K-Beauty Association Korea',
    year: '2020',
    description: 'Đối tác độc quyền phân phối và sử dụng công nghệ làm đẹp tiên tiến từ Hàn Quốc tại khu vực miền Bắc.',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=600&q=80&fit=crop',
    badge: { icon: Handshake, text: 'Đối Tác', color: 'bg-ivy-primary' }
  },
  {
    title: 'Chứng Nhận An Toàn Y Tế',
    organization: 'Sở Y Tế Hải Phòng',
    year: '2019 - 2024',
    description: 'Đạt chuẩn an toàn vệ sinh dịch vụ làm đẹp với quy trình khử khuẩn nghiêm ngặt và thiết bị y tế hiện đại.',
    image: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?w=500&h=600&q=80&fit=crop',
    badge: { icon: ShieldCheck, text: 'An Toàn', color: 'bg-ivy-primary' }
  }
];

export default function AwardsShowcase() {
  return (
    <section className="py-24 bg-ivy-bg">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest mb-4 block">
            Thành Tựu & Chứng Nhận
          </span>
          <h2 className="text-4xl md:text-5xl font-playfair font-bold text-ivy-text mb-6">
            Giải Thưởng <span className="text-ivy-gold">Danh Giá</span>
          </h2>
          <p className="text-lg text-gray-600 font-futura">
            IVY tự hào là đơn vị được ghi nhận bởi các tổ chức uy tín trong và ngoài nước 
            với tiêu chuẩn chất lượng cao và cam kết phát triển bền vững.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="bg-white p-8 rounded-2xl shadow-sm text-center hover:shadow-md transition-shadow">
                <div className="w-12 h-12 mx-auto bg-ivy-primary/10 rounded-full flex items-center justify-center text-ivy-primary mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="text-3xl font-bold text-ivy-text font-playfair mb-2">{stat.number}</div>
                <div className="text-sm text-gray-500 font-montserrat uppercase tracking-wide">{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* Awards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {awards.map((award, index) => {
            const BadgeIcon = award.badge.icon;
            return (
              <div 
                key={index} 
                className={`bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 group ${
                  award.featured ? 'ring-2 ring-ivy-gold transform md:-translate-y-4' : ''
                }`}
              >
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src={award.image}
                    alt={award.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className={`absolute top-4 right-4 ${award.badge.color} text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center gap-1 shadow-lg`}>
                    <BadgeIcon className="w-3 h-3" />
                    {award.badge.text}
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-playfair font-bold text-ivy-text mb-2 line-clamp-2 h-14">
                    {award.title}
                  </h3>
                  <p className="text-ivy-primary text-sm font-semibold mb-4">{award.organization}</p>
                  
                  <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
                    <Calendar className="w-4 h-4" />
                    <span>{award.year}</span>
                  </div>
                  
                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-4 font-futura">
                    {award.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
