import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { Play } from 'lucide-react';

interface VideoGalleryBlockProps {
  heading?: string;
  videos?: any[];
}

export const VideoGalleryBlock: React.FC<VideoGalleryBlockProps> = async ({ heading, videos }) => {
  // If videos are IDs, we might need to fetch them, but usually Payload populates them if configured.
  // Assuming populated for now.

  return (
    <section className="py-12 bg-gray-50">
      <div className="container mx-auto px-4">
        {heading && (
          <h2 className="text-3xl font-playfair font-bold text-ivy-ink mb-8 text-center">
            {heading}
          </h2>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos?.map((video: any, index: number) => (
            <div key={index} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all">
              <div className="aspect-video relative bg-black group cursor-pointer">
                {/* Placeholder for video thumbnail or iframe */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 text-white fill-current" />
                  </div>
                </div>
                {/* If we had a thumbnail field, we'd use it here */}
              </div>
              <div className="p-4">
                <h3 className="font-bold text-ivy-ink mb-2">{video.title || 'Video Title'}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{video.description || ''}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
