import { Review } from '@/types/review';
import { ReviewCard } from './ReviewCard';

interface ReviewsListProps {
  reviews: Review[];
  lang?: 'vi' | 'en';
}

export function ReviewsList({ reviews, lang = 'vi' }: ReviewsListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {reviews.map((review) => (
        <ReviewCard key={review.id} review={review} lang={lang} />
      ))}
    </div>
  );
}
