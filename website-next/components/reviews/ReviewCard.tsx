import Image from 'next/image';
import { Star, ThumbsUp, CheckCircle, MessageCircle } from 'lucide-react';
import { Review } from '@/types/review';
import { cn } from '@/lib/utils';

interface ReviewCardProps {
  review: Review;
  lang?: 'vi' | 'en';
}

export function ReviewCard({ review, lang = 'vi' }: ReviewCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Fix relative paths from DB that might be missing leading slash
  let avatarSrc = review.reviewerAvatar;
  if (avatarSrc && !avatarSrc.startsWith('http') && !avatarSrc.startsWith('/')) {
    avatarSrc = `/${avatarSrc}`;
  }
  
  // Fix incorrect path pointing to assets/images/mock for JPGs (which are in images/mock)
  if (avatarSrc && avatarSrc.includes('/assets/images/mock/') && avatarSrc.endsWith('.jpg')) {
    avatarSrc = avatarSrc.replace('/assets/images/mock/', '/images/mock/');
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300 h-full flex flex-col">
      {/* Header: Avatar, Name, Rating, Date */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
            {avatarSrc ? (
              <Image 
                src={avatarSrc} 
                alt={review.reviewerName[lang]} 
                fill 
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-ivy-primary/10 text-ivy-primary font-bold text-xl">
                {review.reviewerName[lang].charAt(0)}
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-montserrat font-semibold text-gray-900 text-base">
                {review.reviewerName[lang]}
              </h3>
              {review.verified && (
                <span className="text-green-500 flex-shrink-0" title={lang === 'vi' ? 'Đã xác thực' : 'Verified'}>
                  <CheckCircle className="w-4 h-4 fill-green-500 text-white" />
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mt-0.5">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={cn("w-3.5 h-3.5", i < review.rating ? "fill-current" : "text-gray-300 fill-gray-300")} 
                  />
                ))}
              </div>
              <span>•</span>
              <time>{formatDate(review.date)}</time>
            </div>
          </div>
        </div>
      </div>

      {/* Service Tag */}
      {review.serviceName && (
        <div className="mb-3">
          <span className="inline-block px-3 py-1 bg-gray-50 text-gray-600 text-xs rounded-full font-medium border border-gray-100">
            {review.serviceName[lang]}
          </span>
        </div>
      )}

      {/* Content */}
      <div className="mb-4 flex-grow">
        <h4 className="font-bold text-gray-900 mb-2 text-sm">{review.title[lang]}</h4>
        <p className="text-gray-600 leading-relaxed text-sm">
          {review.content[lang]}
        </p>
      </div>

      {/* Photos */}
      {review.photos && review.photos.length > 0 && (
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
          {review.photos.map((photo, index) => (
            <div key={index} className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border border-gray-100">
              <Image 
                src={photo} 
                alt={`Review photo ${index + 1}`} 
                fill 
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* Response */}
      {review.response && (
        <div className="bg-gray-50 p-3 rounded-xl mb-4 border-l-2 border-ivy-primary">
          <div className="flex items-center gap-2 mb-1">
            <MessageCircle className="w-3.5 h-3.5 text-ivy-primary" />
            <span className="font-semibold text-xs text-gray-900">
              {lang === 'vi' ? 'IVY Spa' : 'IVY Spa'}
            </span>
            <span className="text-[10px] text-gray-400">• {formatDate(review.response.date)}</span>
          </div>
          <p className="text-xs text-gray-600 italic line-clamp-3">
            "{review.response.content[lang]}"
          </p>
        </div>
      )}

      {/* Footer: Helpful */}
      <div className="flex items-center gap-4 pt-3 border-t border-gray-100 mt-auto">
        <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-ivy-primary transition-colors group">
          <ThumbsUp className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
          <span>{lang === 'vi' ? 'Hữu ích' : 'Helpful'} ({review.helpful})</span>
        </button>
      </div>
    </div>
  );
}
