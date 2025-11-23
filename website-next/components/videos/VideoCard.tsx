'use client';

import React from 'react';
import Image from 'next/image';
import { Play, Clock, Eye } from 'lucide-react';
import { Video } from '@/types/video';
import { cn } from '@/lib/utils';

interface VideoCardProps {
  video: Video;
  onClick: (video: Video) => void;
}

export function VideoCard({ video, onClick }: VideoCardProps) {
  return (
    <div 
      className="group cursor-pointer bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100"
      onClick={() => onClick(video)}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        <Image
          src={video.thumbnail}
          alt={video.title.vi}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center text-spa-primary shadow-lg transform group-hover:scale-110 transition-transform duration-300">
            <Play className="w-5 h-5 fill-current ml-1" />
          </div>
        </div>
        <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/70 rounded text-xs font-medium text-white">
          {video.duration}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="text-xs font-bold text-spa-primary uppercase tracking-wider mb-2">
          {video.category}
        </div>
        <h3 className="font-playfair font-bold text-lg text-spa-ink mb-3 line-clamp-2 group-hover:text-spa-primary transition-colors">
          {video.title.vi}
        </h3>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            {video.views}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {video.publishedDate}
          </div>
        </div>
      </div>
    </div>
  );
}
