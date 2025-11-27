"use client";

import React, { useState } from "react";
import Image from "next/image";
import { PlayCircle, Image as ImageIcon, ZoomIn, Calendar, ArrowRightLeft, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BeforeAfterItem, VideoItem, FacilityItem } from "@/types/gallery";

const TABS = [
  { id: "before-after", label: "Hình Ảnh Trước/Sau", icon: ArrowRightLeft },
  { id: "videos", label: "Video Quy Trình", icon: PlayCircle },
  { id: "facilities", label: "Không Gian Spa", icon: ImageIcon },
];

const BEFORE_AFTER_CATEGORIES = [
  { id: "all", label: "Tất cả" },
  { id: "facial", label: "Chăm sóc da mặt" },
  { id: "medical-treatment", label: "Điều trị y khoa" },
  { id: "lash-brow", label: "Mi & Chân Mày" },
];

const DEFAULT_BEFORE_AFTER_ITEMS: BeforeAfterItem[] = [
  {
    id: 1,
    category: "facial",
    before: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=600&q=80",
    after: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=600&q=80&sat=50", // Mocking 'after' with saturation change
    title: "Trị Mụn Chuyên Sâu",
    description: "Kết quả sau 1 liệu trình 6 buổi"
  },
  {
    id: 2,
    category: "medical-treatment",
    before: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=600&q=80",
    after: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=600&q=80&sat=50",
    title: "Trị Nám Laser Pico",
    description: "Mờ nám 90% sau 3 buổi"
  },
  {
    id: 3,
    category: "lash-brow",
    before: "https://images.unsplash.com/photo-1588510701259-2c3436529345?w=600&q=80",
    after: "https://images.unsplash.com/photo-1588510701259-2c3436529345?w=600&q=80&sat=50",
    title: "Điêu Khắc Chân Mày 6D",
    description: "Dáng mày tự nhiên, sợi siêu thực"
  }
];

const DEFAULT_VIDEOS: VideoItem[] = [
  {
    id: 1,
    thumbnail: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&h=400&q=80&fit=crop",
    title: "Quy Trình Điêu Khắc Chân Mày 6D",
    duration: "3:45",
    views: "45K",
    likes: "1.2K"
  },
  {
    id: 2,
    thumbnail: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=400&q=80&fit=crop",
    title: "Trị Nám Bằng Pico Laser",
    duration: "5:12",
    views: "32K",
    likes: "890"
  },
  {
    id: 3,
    thumbnail: "https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=600&h=400&q=80&fit=crop",
    title: "Tour Không Gian IVY Beauty Spa",
    duration: "2:30",
    views: "28K",
    likes: "720"
  }
];

const DEFAULT_FACILITIES: FacilityItem[] = [
  { id: 1, image: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=800&h=600&q=80&fit=crop", title: "Khu Vực Tiếp Tân" },
  { id: 2, image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&h=600&q=80&fit=crop", title: "Phòng Điều Trị" },
  { id: 3, image: "https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=800&h=600&q=80&fit=crop", title: "Phòng VIP" },
  { id: 4, image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&h=600&q=80&fit=crop", title: "Trang Thiết Bị" },
  { id: 5, image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&h=600&q=80&fit=crop", title: "Khu Thư Giãn" },
  { id: 6, image: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&h=600&q=80&fit=crop", title: "Khu Vực Vệ Sinh" }
];

interface MediaGalleryProps {
  beforeAfterItems?: BeforeAfterItem[];
  videos?: VideoItem[];
  facilities?: FacilityItem[];
}

export default function MediaGallery({
  beforeAfterItems = DEFAULT_BEFORE_AFTER_ITEMS,
  videos = DEFAULT_VIDEOS,
  facilities = DEFAULT_FACILITIES
}: MediaGalleryProps) {
  const [activeTab, setActiveTab] = useState("before-after");
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredBeforeAfter = activeCategory === "all" 
    ? beforeAfterItems 
    : beforeAfterItems.filter(item => item.category === activeCategory);

  return (
    <section className="py-20 bg-white dark:bg-ivy-surface">
      <div className="container mx-auto px-6 max-w-[1200px]">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 bg-[rgba(10,186,181,0.1)] text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest rounded-full mb-4">
            Thư Viện Hình Ảnh
          </span>
          <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-ivy-ink-dark mb-4">
            Kết Quả <span className="text-ivy-primary">Thực Tế</span> Từ IVY
          </h2>
          <p className="font-futura text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Xem hình ảnh trước và sau điều trị, video quy trình, và không gian spa cao cấp của chúng tôi
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-full font-montserrat font-semibold transition-all duration-300",
                activeTab === tab.id
                  ? "bg-ivy-primary text-white shadow-lg scale-105"
                  : "bg-gray-100 dark:bg-[#262929] text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#333]"
              )}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="min-h-[400px]">
          {/* Before/After Tab */}
          {activeTab === "before-after" && (
            <div className="animate-in fade-in duration-500">
              {/* Categories */}
              <div className="flex flex-wrap justify-center gap-2 mb-8">
                {BEFORE_AFTER_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={cn(
                      "px-4 py-1.5 rounded-full text-sm font-medium transition-all",
                      activeCategory === cat.id
                        ? "bg-ivy-primary/10 text-ivy-primary border border-ivy-primary/20"
                        : "text-gray-500 hover:text-ivy-primary hover:bg-gray-50 dark:hover:bg-[#262929]"
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredBeforeAfter.map((item) => (
                  <div key={item.id} className="group relative bg-white dark:bg-[#262929] rounded-2xl overflow-hidden shadow-lg border border-gray-100 dark:border-gray-800">
                    <div className="relative h-[250px] flex">
                      <div className="w-1/2 relative border-r border-white/20">
                        <Image 
                          src={item.before} 
                          alt="Before" 
                          fill 
                          className="object-cover"
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
                          quality={90}
                        />
                        <span className="absolute top-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">Trước</span>
                      </div>
                      <div className="w-1/2 relative">
                        <Image 
                          src={item.after} 
                          alt="After" 
                          fill 
                          className="object-cover"
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
                          quality={90}
                        />
                        <span className="absolute top-2 right-2 bg-ivy-primary/80 text-white text-xs px-2 py-1 rounded">Sau</span>
                      </div>
                    </div>
                    <div className="p-6 text-center">
                      <h3 className="font-montserrat text-lg font-bold text-ivy-ink dark:text-white mb-2">{item.title}</h3>
                      <p className="font-futura text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Videos Tab */}
          {activeTab === "videos" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
              {videos.map((video) => (
                <div key={video.id} className="group relative rounded-2xl overflow-hidden shadow-lg cursor-pointer">
                  <div className="relative h-[250px]">
                    <Image 
                      src={video.thumbnail} 
                      alt={video.title} 
                      fill 
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      quality={90}
                    />
                    <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                        <Play className="w-8 h-8 text-white fill-current" />
                      </div>
                    </div>
                    <span className="absolute bottom-3 right-3 bg-black/70 text-white text-xs px-2 py-1 rounded font-mono">
                      {video.duration}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-[#262929] p-5">
                    <h3 className="font-montserrat text-lg font-bold text-ivy-ink dark:text-white mb-2 line-clamp-2">
                      {video.title}
                    </h3>
                    <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 font-futura">
                      <span>{video.views} views</span>
                      <span>{video.likes} likes</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Facilities Tab */}
          {activeTab === "facilities" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
              {facilities.map((item) => (
                <div key={item.id} className="group relative h-[250px] rounded-2xl overflow-hidden cursor-pointer">
                  <Image 
                    src={item.image} 
                    alt={item.title} 
                    fill 
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    quality={90}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                    <h3 className="text-white font-montserrat font-bold text-lg translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      {item.title}
                    </h3>
                    <button className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 scale-50 group-hover:scale-100 transition-all duration-300 delay-100">
                      <ZoomIn className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center bg-ivy-primary/5 dark:bg-white/5 rounded-3xl p-8 md:p-12">
          <h3 className="font-playfair text-2xl md:text-3xl font-bold text-ivy-ink dark:text-white mb-4">
            Đến IVY để trải nghiệm tận mắt
          </h3>
          <p className="font-futura text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Đặt lịch ngay để được tư vấn miễn phí và trải nghiệm dịch vụ chất lượng 5 sao
          </p>
          <button className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-ivy-primary text-white font-montserrat font-semibold hover:bg-ivy-primary-hover transition-all shadow-lg hover:shadow-xl hover:-translate-y-1">
            <Calendar className="w-5 h-5" />
            Đặt Lịch Tư Vấn Miễn Phí
          </button>
        </div>
      </div>
    </section>
  );
}
