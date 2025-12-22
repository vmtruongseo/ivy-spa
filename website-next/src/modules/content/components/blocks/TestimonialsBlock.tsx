import React from 'react';
import Testimonials from '@/components/home/Testimonials';
import { Review } from '@/types/review';
import { Media } from '@/payload-types';

type TestimonialsBlockProps = {
  title: string;
  subtitle?: string;
  reviews: {
    relationTo: 'reviews';
    value: any;
  }[];
};

export const TestimonialsBlock: React.FC<TestimonialsBlockProps> = (props) => {
  const { reviews } = props;

  if (!reviews || !Array.isArray(reviews)) {
    return null;
  }

  const mappedReviews: Review[] = reviews.map((item) => {
    const review = item.value;
    if (typeof review !== 'object') return null;

    return {
      id: review.id,
      reviewerId: review.id, // Using ID as reviewerId for now
      reviewerName: {
        vi: review.reviewerName,
        en: review.reviewerName,
      },
      reviewerAvatar: typeof review.reviewerAvatar === 'object' ? review.reviewerAvatar?.url : review.reviewerAvatar,
      rating: review.rating,
      serviceName: {
        vi: typeof review.service === 'object' ? review.service?.title : 'Service',
        en: typeof review.service === 'object' ? review.service?.title : 'Service',
      },
      title: {
        vi: review.title || '',
        en: review.title || '',
      },
      content: {
        vi: review.content || '',
        en: review.content || '',
      },
      verified: true,
      helpful: 0,
      date: review.createdAt,
    };
  }).filter(Boolean) as Review[];

  return <Testimonials reviews={mappedReviews} title={props.title} subtitle={props.subtitle} />;
};
