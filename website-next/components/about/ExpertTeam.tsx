'use client';

import React from 'react';
import Image from 'next/image';
import { Calendar, Award, Quote, MapPin, Phone } from 'lucide-react';

export interface StaffMember {
  id: string;
  name: string;
  title: string;
  role: string;
  avatar: string;
  bio: string;
  specialties: string[];
  experience?: string;
  education?: string;
  quote?: string;
  featured?: boolean;
}

// Data from staff.json (Fallback)
const defaultStaffData: StaffMember[] = [
  {
    id: "ivy-nguyen",
    name: "Ivy Nguyễn",
    title: "Founder & CEO",
    role: "Founder & CEO",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=1000&q=80&fit=crop", // Placeholder
    bio: "19 năm kinh nghiệm trong ngành làm đẹp. Khởi nghiệp từ hai bàn tay trắng với đam mê mãnh liệt, Miss Ivy đã xây dựng Ivy Beauty & Spa thành thương hiệu uy tín trong cộng đồng phụ nữ Việt tại Canada.",
    specialties: [
      "Phân tích da chuyên sâu",
      "Phun xăm thẩm mỹ",
      "Chăm sóc da cao cấp",
      "Tư vấn làm đẹp toàn diện"
    ],
    experience: "19 năm",
    education: "Chuyên gia Thẩm Mỹ Y Khoa",
    quote: "Vẻ đẹp của bạn là niềm tự hào của chúng tôi.",
    featured: true
  },
  {
    id: "thanh-phan",
    name: "Thanh Phan",
    title: "Brand Director",
    role: "Giám Đốc Thương Hiệu",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=800&h=1000&q=80&fit=crop", // Placeholder
    bio: "Tác giả cuốn 'The Next Level'. 27 năm kinh nghiệm trong ngành làm đẹp, 21 năm tại các tập đoàn mỹ phẩm hàng đầu thế giới.",
    specialties: [
      "Thẩm mỹ y khoa",
      "Chiến lược thương hiệu",
      "Chăm sóc da cao cấp"
    ],
    experience: "27 năm",
    education: "Medical Aesthetics (Honors)",
    featured: true
  },
  {
    id: "johnny-nguyen",
    name: "Dr. Johnny Nguyễn",
    title: "Medical Director",
    role: "Giám Đốc Y Khoa",
    avatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=800&h=1000&q=80&fit=crop", // Placeholder
    bio: "Bác sĩ người Canada gốc Việt. Điều hành Restoration Medical Woodbridge và Restoration Medical Thornhill. Chuyên gia y tế kết hợp thẩm mỹ y khoa.",
    specialties: [
      "Thẩm mỹ y khoa",
      "Điều trị da chuyên sâu",
      "Y học thẩm mỹ"
    ],
    experience: "10+ năm",
    education: "Doctor of Medicine (MD)",
    featured: true
  }
];

interface ExpertTeamProps {
  staff?: StaffMember[];
}

const getImageSrc = (src: string) => {
  let finalSrc = src;
  if (!src.startsWith('http') && !src.startsWith('/')) {
    finalSrc = `/${src}`;
  }
  
  // Fix incorrect path pointing to assets/images/mock for JPGs (which are in images/mock)
  if (finalSrc.includes('/assets/images/mock/') && finalSrc.endsWith('.jpg')) {
    finalSrc = finalSrc.replace('/assets/images/mock/', '/images/mock/');
  }
  
  return finalSrc;
};

export default function ExpertTeam({ staff }: ExpertTeamProps) {
  const staffList = staff && staff.length > 0 ? staff : defaultStaffData;
  
  // Find founder - check for role/title containing "Founder" or fallback to ID
  const founder = staffList.find(s => 
    s.role.toLowerCase().includes('founder') || 
    s.title.toLowerCase().includes('founder') || 
    s.id === 'ivy-nguyen'
  );
  
  const directors = staffList.filter(s => s.id !== founder?.id);

  return (
    <section className="py-24 bg-gradient-to-b from-ivy-bg to-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest mb-4 block">
            Đội Ngũ Chuyên Gia
          </span>
          <h2 className="text-4xl md:text-5xl font-playfair font-bold text-ivy-text mb-6">
            Bàn Tay <span className="text-ivy-gold">Vàng</span> Của IVY
          </h2>
          <p className="text-lg text-gray-600 font-futura">
            Đội ngũ lãnh đạo và chuyên viên giàu kinh nghiệm, được đào tạo bài bản với 
            tiêu chuẩn quốc tế và công nghệ làm đẹp tiên tiến.
          </p>
        </div>

        {/* Founder Spotlight */}
        {founder && (
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-20">
            <div className="grid md:grid-cols-2 gap-0">
              <div className="relative h-[500px] md:h-auto">
                <Image
                  src={getImageSrc(founder.avatar)}
                  alt={founder.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-8 left-0 bg-ivy-gold/95 text-white py-3 px-6 flex items-center gap-2 font-montserrat font-bold uppercase tracking-wide shadow-lg">
                  <Award className="w-5 h-5" />
                  <span>Founder</span>
                </div>
              </div>
              <div className="p-8 md:p-16 flex flex-col justify-center">
                <h3 className="text-4xl font-playfair font-bold text-ivy-text mb-2">{founder.name}</h3>
                <p className="text-ivy-primary font-montserrat font-semibold text-lg mb-8">{founder.title}</p>
                
                <div className="space-y-6 mb-8">
                  <div>
                    <h4 className="font-bold text-gray-900 mb-2 font-montserrat">Kinh Nghiệm & Học Vấn</h4>
                    <p className="text-gray-600">{founder.experience} - {founder.education}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-bold text-gray-900 mb-2 font-montserrat">Chuyên Môn</h4>
                    <div className="flex flex-wrap gap-2">
                      {founder.specialties.map((spec, idx) => (
                        <span key={idx} className="bg-ivy-bg px-3 py-1 rounded-full text-sm text-gray-700 border border-gray-100">
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 leading-relaxed mb-8 font-futura">
                  {founder.bio}
                </p>

                {founder.quote && (
                  <div className="bg-ivy-primary/5 border-l-4 border-ivy-primary p-6 rounded-r-lg relative">
                    <Quote className="absolute top-4 left-4 w-8 h-8 text-ivy-primary/20" />
                    <p className="font-playfair italic text-lg text-ivy-text relative z-10 pl-2">
                      "{founder.quote}"
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Directors Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {directors.map((director) => (
            <div key={director.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 group">
              <div className="flex flex-col md:flex-row h-full">
                <div className="relative w-full md:w-2/5 h-64 md:h-auto overflow-hidden">
                  <Image
                    src={getImageSrc(director.avatar)}
                    alt={director.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-8 md:w-3/5 flex flex-col justify-center">
                  <h3 className="text-2xl font-playfair font-bold text-ivy-text mb-1">{director.name}</h3>
                  <p className="text-ivy-primary font-montserrat font-medium text-sm mb-4">{director.title}</p>
                  
                  <p className="text-gray-600 text-sm mb-6 line-clamp-3 font-futura">
                    {director.bio}
                  </p>
                  
                  <div className="mt-auto">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Chuyên Môn</h4>
                    <div className="flex flex-wrap gap-2">
                      {director.specialties.slice(0, 2).map((spec, idx) => (
                        <span key={idx} className="text-xs bg-gray-50 px-2 py-1 rounded text-gray-600 border border-gray-100">
                          {spec}
                        </span>
                      ))}
                      {director.specialties.length > 2 && (
                        <span className="text-xs bg-gray-50 px-2 py-1 rounded text-gray-600 border border-gray-100">
                          +{director.specialties.length - 2}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <p className="text-lg text-gray-600 mb-6 font-playfair italic">Đặt lịch để được tư vấn trực tiếp từ chuyên viên</p>
          <button className="inline-flex items-center gap-2 bg-ivy-primary text-white px-8 py-4 rounded-full font-montserrat font-semibold hover:bg-ivy-primary-hover transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1">
            <Calendar className="w-5 h-5" />
            Đặt Lịch Tư Vấn
          </button>
        </div>
      </div>
    </section>
  );
}
