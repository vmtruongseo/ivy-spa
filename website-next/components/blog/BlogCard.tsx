"use client";

import Link from "next/link";
import Image from "next/image";
import { BlogPost, BlogCategory } from "@/types/blog";
import { Calendar, Clock, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { getBlogImage, DEFAULT_IMAGES } from "@/lib/image-fallback";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";

interface BlogCardProps {
  post: BlogPost;
  category?: BlogCategory;
  lang?: "vi" | "en";
  className?: string;
}

export function BlogCard({ post, category, lang = "vi", className }: BlogCardProps) {
  const imageSrc = getBlogImage(post);

  return (
    <article className={cn("group flex flex-col h-full bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100", className)}>
      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <Link href={`/blog/${post.slug}`}>
          <ImageWithFallback
            src={imageSrc}
            fallbackSrc={DEFAULT_IMAGES.blog}
            alt={post.title[lang]}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
        </Link>
        
        {/* Category Badge */}
        {category && (
          <div className="absolute top-4 left-4">
            <span 
              className="inline-block px-3 py-1 text-xs font-semibold tracking-wider text-white uppercase rounded-full shadow-sm"
              style={{ backgroundColor: category.color }}
            >
              {category.name[lang]}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-grow p-6">
        {/* Meta Info */}
        <div className="flex items-center gap-4 text-xs text-gray-500 mb-3 font-medium">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <time dateTime={post.publishedDate}>
              {new Date(post.publishedDate).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </time>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>{post.readTime} {lang === 'vi' ? 'phút' : 'min'}</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 font-playfair group-hover:text-ivy-primary transition-colors">
          <Link href={`/blog/${post.slug}`}>
            {post.title[lang]}
          </Link>
        </h3>

        {/* Excerpt */}
        <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3 flex-grow font-futura">
          {post.excerpt[lang]}
        </p>

        {/* Author & Read More */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
              <User className="w-4 h-4" />
            </div>
            <span className="text-xs font-medium text-gray-700">
              {post.author.name}
            </span>
          </div>
          
          <Link 
            href={`/blog/${post.slug}`}
            className="text-sm font-semibold text-ivy-primary hover:text-ivy-gold transition-colors flex items-center gap-1"
          >
            {lang === 'vi' ? 'Đọc tiếp' : 'Read more'} &rarr;
          </Link>
        </div>
      </div>
    </article>
  );
}
