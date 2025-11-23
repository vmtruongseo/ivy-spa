"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BlogPost } from "@/types/blog";
import { getBlogImage, DEFAULT_IMAGES } from "@/lib/image-fallback";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";

const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: "1",
    title: {
      vi: "Bí quyết chăm sóc da mùa hè để tránh mụn và sạm nám",
      en: "Summer Skincare Secrets to Avoid Acne and Pigmentation"
    },
    excerpt: {
      vi: "Mùa hè là thời điểm da dễ bị tổn thương nhất do ánh nắng và mồ hôi. Hãy cùng IVY tìm hiểu quy trình skincare chuẩn...",
      en: "Summer is when skin is most vulnerable due to sun and sweat. Let's explore the standard skincare routine with IVY..."
    },
    featuredImage: "https://images.unsplash.com/photo-1556228552-523cd13b0331?w=600&q=80",
    publishedDate: "20/05/2025",
    author: {
      staffId: "sarah-nguyen",
      name: "Dr. Sarah Nguyen",
      role: "Dermatologist"
    },
    category: "Kien Thuc",
    slug: "bi-quyet-cham-soc-da-mua-he",
    readTime: 5,
    tags: [],
    featured: false,
    content: { vi: "", en: "" },
    seo: {
      metaTitle: { vi: "", en: "" },
      metaDescription: { vi: "", en: "" },
      keywords: []
    },
    relatedPosts: []
  },
  {
    id: "2",
    title: {
      vi: "Công nghệ Pico Laser - Giải pháp vàng cho làn da nám",
      en: "Pico Laser Technology - The Golden Solution for Pigmentation"
    },
    excerpt: {
      vi: "Pico Laser là công nghệ tiên tiến nhất hiện nay trong điều trị sắc tố da. Hiệu quả nhanh chóng, không đau, không nghỉ dưỡng...",
      en: "Pico Laser is the most advanced technology for pigmentation treatment. Fast results, painless, no downtime..."
    },
    featuredImage: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=600&q=80",
    publishedDate: "18/05/2025",
    author: {
      staffId: "john-smith",
      name: "Dr. John Smith",
      role: "Specialist"
    },
    category: "Cong Nghe",
    slug: "cong-nghe-pico-laser",
    readTime: 5,
    tags: [],
    featured: false,
    content: { vi: "", en: "" },
    seo: {
      metaTitle: { vi: "", en: "" },
      metaDescription: { vi: "", en: "" },
      keywords: []
    },
    relatedPosts: []
  },
  {
    id: "3",
    title: {
      vi: "Top 5 xu hướng thẩm mỹ không xâm lấn năm 2025",
      en: "Top 5 Non-Invasive Aesthetic Trends in 2025"
    },
    excerpt: {
      vi: "Xu hướng làm đẹp tự nhiên, an toàn và hiệu quả đang lên ngôi. Cập nhật ngay những phương pháp làm đẹp hot nhất...",
      en: "Natural, safe, and effective beauty trends are on the rise. Update yourself with the hottest beauty methods..."
    },
    featuredImage: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&q=80",
    publishedDate: "15/05/2025",
    author: {
      staffId: "ivy-team",
      name: "IVY Team",
      role: "Editor"
    },
    category: "Xu Huong",
    slug: "xu-huong-tham-my-2025",
    readTime: 5,
    tags: [],
    featured: false,
    content: { vi: "", en: "" },
    seo: {
      metaTitle: { vi: "", en: "" },
      metaDescription: { vi: "", en: "" },
      keywords: []
    },
    relatedPosts: []
  }
];

interface BlogPreviewProps {
  posts?: BlogPost[];
}

export default function BlogPreview({ posts = [] }: BlogPreviewProps) {
  const displayPosts = posts.length > 0 ? posts : DEFAULT_BLOG_POSTS;

  return (
    <section className="py-20 bg-white dark:bg-ivy-body-dark">
      <div className="container mx-auto px-6 max-w-[1200px]">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div className="max-w-2xl">
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-white mb-4">
              Kiến Thức & Tin Tức
            </h2>
            <p className="font-futura text-lg text-gray-600 dark:text-gray-300">
              Cập nhật những xu hướng làm đẹp mới nhất và lời khuyên từ chuyên gia
            </p>
          </div>
          <Link href="/blog">
            <Button variant="outline" className="hidden md:flex group">
              Xem Tất Cả
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {displayPosts.map((post) => (
            <Link 
              key={post.id} 
              href={`/blog/${post.slug}`}
              className="group flex flex-col h-full bg-white dark:bg-[#262929] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-800"
            >
              {/* Image */}
              <div className="relative h-60 overflow-hidden">
                <ImageWithFallback
                  src={getBlogImage(post)}
                  fallbackSrc={DEFAULT_IMAGES.blog}
                  alt={post.title.vi}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-ivy-primary uppercase tracking-wider">
                  {post.category}
                </div>
              </div>

              {/* Content */}
              <div className="flex flex-col flex-grow p-6">
                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mb-3 font-futura">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {post.publishedDate}
                  </div>
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {post.author.name}
                  </div>
                </div>

                <h3 className="font-playfair text-xl font-bold text-ivy-ink dark:text-white mb-3 line-clamp-2 group-hover:text-ivy-primary transition-colors">
                  {post.title.vi}
                </h3>
                
                <p className="font-futura text-sm text-gray-600 dark:text-gray-300 line-clamp-3 mb-6 flex-grow">
                  {post.excerpt.vi}
                </p>

                <div className="flex items-center text-ivy-primary font-bold text-sm group/link">
                  Đọc Thêm
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/link:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile Button */}
        <div className="mt-8 text-center md:hidden">
          <Link href="/blog">
            <Button variant="outline" className="w-full group">
              Xem Tất Cả
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
