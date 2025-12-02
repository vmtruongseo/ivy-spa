"use client";

import React from 'react';
import { Star, User } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';
import { DEFAULT_IMAGES } from '@/lib/image-fallback';

interface Review {
  id: string;
  reviewerName: string;
  rating: number;
  content: string;
  date: string;
  avatar?: { url: string } | string;
  source?: string;
}

interface ServiceReviewsProps {
  reviews: Review[];
}

const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'default-1',
    reviewerName: 'Nguyễn Thị Hương',
    rating: 5,
    content: 'Dịch vụ rất tuyệt vời, nhân viên nhiệt tình và chuyên nghiệp. Da mình cải thiện rõ rệt sau liệu trình đầu tiên.',
    date: new Date().toISOString(),
    avatar: DEFAULT_IMAGES.avatar,
    source: 'Google Review'
  },
  {
    id: 'default-2',
    reviewerName: 'Trần Minh Anh',
    rating: 5,
    content: 'Không gian sang trọng, thư giãn. Bác sĩ tư vấn rất kỹ và có tâm. Sẽ quay lại ủng hộ dài dài.',
    date: new Date().toISOString(),
    avatar: DEFAULT_IMAGES.avatar,
    source: 'Facebook Review'
  },
  {
    id: 'default-3',
    reviewerName: 'Sarah Johnson',
    rating: 5,
    content: 'Amazing experience! The staff is so friendly and the treatment was very effective. Highly recommend.',
    date: new Date().toISOString(),
    avatar: DEFAULT_IMAGES.avatar,
    source: 'Google Review'
  }
];

export function ServiceReviews({ reviews }: ServiceReviewsProps) {
  const { language } = useLanguage();

  const displayReviews = (reviews && reviews.length > 0) ? reviews : DEFAULT_REVIEWS;

  return (
    <section className="py-20 bg-gray-50" id="serviceReviews">
      <Container>
        <div className="text-center mb-12">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold text-spa-ink mb-4">
            {language === 'vi' ? 'Khách Hàng Nói Gì' : 'Client Testimonials'}
          </h2>
          <p className="font-futura text-lg text-gray-600">
            {language === 'vi' 
              ? 'Những chia sẻ chân thực từ khách hàng đã trải nghiệm dịch vụ'
              : 'Real feedback from our valued clients'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {displayReviews.map((review) => (
            <div key={review.id} className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4 mb-6">
                <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-100">
                  {review.avatar ? (
                    <ImageWithFallback
                      src={typeof review.avatar === 'string' ? review.avatar : review.avatar.url}
                      fallbackSrc={DEFAULT_IMAGES.avatar}
                      alt={review.reviewerName}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <User className="w-6 h-6" />
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-montserrat font-bold text-spa-ink">{review.reviewerName}</h4>
                  <div className="flex text-spa-gold">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={`w-3 h-3 ${i < review.rating ? 'fill-current' : 'text-gray-300'}`} 
                      />
                    ))}
                  </div>
                </div>
              </div>
              
              <p className="font-futura text-gray-600 italic leading-relaxed">
                "{review.content}"
              </p>
              
              <div className="mt-4 text-xs text-gray-400 font-medium uppercase tracking-wider">
                {new Date(review.date).toLocaleDateString(language === 'vi' ? 'vi-VN' : 'en-US')}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
