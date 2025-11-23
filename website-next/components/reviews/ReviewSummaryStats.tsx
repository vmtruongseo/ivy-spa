import { Star } from 'lucide-react';
import { ReviewSummary } from '@/types/review';
import { cn } from '@/lib/utils';

interface ReviewSummaryProps {
  summary: ReviewSummary;
  lang?: 'vi' | 'en';
}

export function ReviewSummaryStats({ summary, lang = 'vi' }: ReviewSummaryProps) {
  const total = summary.totalReviews;
  
  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left: Big Rating */}
        <div className="md:col-span-4 text-center md:text-left md:border-r border-gray-100 md:pr-8">
          <div className="text-5xl md:text-6xl font-playfair font-bold text-gray-900 mb-2">
            {summary.averageRating}
          </div>
          <div className="flex justify-center md:justify-start text-yellow-400 mb-3 gap-1">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className={cn("w-6 h-6", i < Math.round(summary.averageRating) ? "fill-current" : "text-gray-300 fill-gray-300")} 
              />
            ))}
          </div>
          <p className="text-gray-500 text-sm">
            {lang === 'vi' ? 'Dựa trên' : 'Based on'} <span className="font-semibold text-gray-900">{summary.totalReviews.toLocaleString()}</span> {lang === 'vi' ? 'đánh giá' : 'reviews'}
          </p>
        </div>

        {/* Middle: Rating Bars */}
        <div className="md:col-span-8">
          <div className="space-y-3">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = summary.ratingDistribution[String(star) as keyof typeof summary.ratingDistribution] || 0;
              const percent = (count / total) * 100;
              
              return (
                <div key={star} className="flex items-center gap-3 text-sm">
                  <div className="flex items-center gap-1 w-12 flex-shrink-0">
                    <span className="font-medium text-gray-700">{star}</span>
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-current" />
                  </div>
                  <div className="flex-grow h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-yellow-400 rounded-full transition-all duration-500 ease-out" 
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="w-12 text-right text-gray-500 text-xs tabular-nums">
                    {count.toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
