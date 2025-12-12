import React from 'react';
import { Star } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export type ReviewSummary = {
  average: number;
  total: number;
  breakdown: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
};

export const ReviewSummaryStats = ({ summary }: { summary: ReviewSummary }) => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-border/50">
      <div className="text-center mb-6">
        <div className="text-5xl font-bold text-primary mb-2">{summary.average}</div>
        <div className="flex justify-center gap-1 mb-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`w-5 h-5 ${
                star <= Math.round(summary.average)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-gray-300'
              }`}
            />
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Dựa trên {summary.total.toLocaleString()} đánh giá
        </p>
      </div>

      <div className="space-y-3">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = summary.breakdown[star as keyof typeof summary.breakdown];
          const percentage = (count / summary.total) * 100;
          
          return (
            <div key={star} className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1 w-12">
                <span className="font-medium">{star}</span>
                <Star className="w-3 h-3 fill-gray-400 text-gray-400" />
              </div>
              <Progress value={percentage} className="h-2" />
              <div className="w-12 text-right text-muted-foreground">
                {count}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
