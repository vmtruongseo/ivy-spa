'use client';

import React, { useState, useEffect } from 'react';
import { Container } from '@/components/ui/container';
import { cn } from '@/lib/utils';
import { ReviewSummaryStats } from '@/components/reviews/ReviewSummaryStats';
import { ReviewsList } from '@/components/reviews/ReviewsList';
import { BeforeAfterGallery } from '@/components/reviews/BeforeAfterGallery';
import { BeautyJourneysGrid } from '@/components/reviews/BeautyJourneysGrid';
import { TestimonialsGrid } from '@/components/reviews/TestimonialsGrid';
import { ReviewsFilter } from '@/components/reviews/ReviewsFilter';
import { ReviewsSort } from '@/components/reviews/ReviewsSort';
import { ReviewsPagination } from '@/components/reviews/ReviewsPagination';
import { getReviews } from '../../actions/getReviews';

type ReviewsHubClientProps = {
  heading?: string;
  subheading?: string;
  tabs?: {
    reviewsLabel?: string;
    galleryLabel?: string;
    storiesLabel?: string;
    testimonialsLabel?: string;
  };
  reviews?: any[];
  reviewSummary?: any;
  galleryItems?: any[];
  journeys?: any[];
  testimonials?: any[];
  services?: { id: string; name: string }[];
  staff?: { id: string; name: string }[];
};

export const ReviewsHubClient: React.FC<ReviewsHubClientProps> = ({
  heading,
  subheading,
  tabs,
  reviews: initialReviews = [],
  reviewSummary,
  galleryItems = [],
  journeys = [],
  testimonials = [],
  services = [],
  staff = [],
}) => {
  const [activeTab, setActiveTab] = useState('reviews');
  
  // Reviews State
  const [reviews, setReviews] = useState(initialReviews);
  const [totalReviews, setTotalReviews] = useState(reviewSummary?.totalReviews || 0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // Filter State
  const [filters, setFilters] = useState({
    rating: null,
    service: null,
    staff: null,
    withPhotos: false,
  });
  const [sort, setSort] = useState('newest');

  // Fetch Reviews Effect
  useEffect(() => {
    const fetchReviews = async () => {
      setIsLoading(true);
      try {
        const result = await getReviews({
          page: currentPage,
          limit: 10,
          ...filters,
          sort,
        });
        setReviews(result.reviews);
        setTotalReviews(result.totalDocs);
        setTotalPages(result.totalPages);
      } catch (error) {
        console.error('Failed to fetch reviews:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReviews();
  }, [currentPage, filters, sort]);

  const handleFilterChange = (newFilters: any) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleSortChange = (newSort: string) => {
    setSort(newSort);
    setCurrentPage(1);
  };

  return (
    <section className="py-20 bg-background">
      <Container>
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="font-playfair text-3xl md:text-4xl font-bold mb-4">
            {heading || 'Khách Hàng Đánh Giá'}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {subheading || '4.9/5 sao từ 2,450+ khách hàng đã trải nghiệm dịch vụ tại IVY Beauty & Spa'}
          </p>
        </div>

        {/* Tabs Navigation */}
        <div className="flex flex-wrap justify-center gap-4 mb-12 border-b pb-4">
          <button
            onClick={() => setActiveTab('reviews')}
            className={cn(
              "px-6 py-3 font-montserrat font-medium transition-all border-b-2",
              activeTab === 'reviews'
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="mr-2">★</span>
            {tabs?.reviewsLabel || 'Đánh Giá & Nhận Xét'}
          </button>
          <button
            onClick={() => setActiveTab('gallery')}
            className={cn(
              "px-6 py-3 font-montserrat font-medium transition-all border-b-2",
              activeTab === 'gallery'
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="mr-2">📷</span>
            {tabs?.galleryLabel || 'Thư Viện Before/After'}
          </button>
          <button
            onClick={() => setActiveTab('stories')}
            className={cn(
              "px-6 py-3 font-montserrat font-medium transition-all border-b-2",
              activeTab === 'stories'
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="mr-2">📈</span>
            {tabs?.storiesLabel || 'Hành Trình Làm Đẹp'}
          </button>
          <button
            onClick={() => setActiveTab('testimonials')}
            className={cn(
              "px-6 py-3 font-montserrat font-medium transition-all border-b-2",
              activeTab === 'testimonials'
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="mr-2">💬</span>
            {tabs?.testimonialsLabel || 'Câu Chuyện Khách Hàng'}
          </button>
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {activeTab === 'reviews' && (
            <>
              {/* Stats Overview - Full Width */}
              {reviewSummary && <ReviewSummaryStats summary={reviewSummary} />}

              <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-10 items-start mt-12">
                {/* Sidebar */}
                <ReviewsFilter 
                  services={services} 
                  staff={staff} 
                  onFilterChange={handleFilterChange}
                  className="hidden lg:block"
                />

                {/* Main Content */}
                <div className="space-y-8">
                  <ReviewsSort 
                    totalCount={totalReviews} 
                    onSortChange={handleSortChange} 
                  />

                  <div className={cn("transition-opacity duration-300", isLoading ? "opacity-50" : "opacity-100")}>
                    <ReviewsList reviews={reviews} />
                  </div>

                  <ReviewsPagination 
                    currentPage={currentPage} 
                    totalPages={totalPages} 
                    onPageChange={setCurrentPage} 
                  />
                </div>
              </div>
            </>
          )}

          {activeTab === 'gallery' && (
            <BeforeAfterGallery items={galleryItems} />
          )}

          {activeTab === 'stories' && (
            <BeautyJourneysGrid items={journeys} />
          )}

          {activeTab === 'testimonials' && (
            <TestimonialsGrid items={testimonials} />
          )}
        </div>
      </Container>
    </section>
  );
};
