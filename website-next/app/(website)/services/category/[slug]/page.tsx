import { Metadata } from 'next';
import { Container } from '@/components/ui/container';
import { ReviewSummaryStats } from '@/components/reviews/ReviewSummaryStats';
import { ReviewsList } from '@/components/reviews/ReviewsList';
import { REVIEWS, REVIEW_SUMMARY } from '@/data/reviews';
import { getPayloadClient } from '@/lib/payload';
import { Review, ReviewSummary } from '@/types/review';
import { RenderBlocks } from '@/modules/content/components/RenderBlocks';

export const metadata: Metadata = {
  title: 'Khách Hàng Nói Gì Về IVY | IVY Beauty & Spa',
  description: 'Đọc những đánh giá chân thực từ khách hàng đã trải nghiệm dịch vụ tại IVY Beauty & Spa. Chúng tôi tự hào với 98% khách hàng hài lòng.',
};

export default async function ReviewsPage() {
  const payload = await getPayloadClient();

  // 1. Try to fetch Reviews Page from 'Pages' collection
  let cmsPage: any = null;
  try {
    const result = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'reviews',
        },
      },
      depth: 2,
    });
    if (result.docs.length > 0) {
      cmsPage = result.docs[0];
    }
  } catch (error) {
    console.error("Error fetching reviews page from Pages collection:", error);
  }

  // If we have a layout from CMS, use it
  if (cmsPage && cmsPage.layout && cmsPage.layout.length > 0) {
    return (
      <main className="min-h-screen">
        <RenderBlocks layout={cmsPage.layout} />
      </main>
    );
  }

  let reviews: Review[] = [];
  let summary: ReviewSummary = REVIEW_SUMMARY;

  try {
    // const payload = await getPayloadClient(); // Already fetched above
    const { docs } = await payload.find({
      collection: 'reviews',
      where: {
        status: {
          equals: 'approved',
        },
      },
      depth: 1,
      limit: 100,
      sort: '-date',
    });

    if (docs.length > 0) {
      reviews = docs.map((doc: any) => ({
        id: doc.id,
        reviewerId: doc.id,
        reviewerName: typeof doc.reviewerName === 'string' ? { vi: doc.reviewerName, en: doc.reviewerName } : (doc.reviewerName || { vi: 'Khách hàng', en: 'Customer' }),
        reviewerAvatar: doc.avatar?.url || doc.imageUrl || '/images/avatars/default.jpg',
        rating: doc.rating,
        serviceId: typeof doc.service === 'object' ? doc.service?.id : doc.service,
        serviceName: typeof doc.service === 'object' ? { vi: doc.service?.name || '', en: doc.service?.name || '' } : undefined,
        title: typeof doc.title === 'string' ? { vi: doc.title, en: doc.title } : (doc.title || { vi: '', en: '' }),
        content: typeof doc.content === 'string' ? { vi: doc.content, en: doc.content } : (doc.content || { vi: '', en: '' }),
        date: doc.date,
        verified: true, // Assuming approved reviews are verified
        helpful: 0,
        photos: [], // Not in schema yet
      }));

      // Calculate summary
      const totalReviews = reviews.length;
      const totalRating = reviews.reduce((acc, r) => acc + r.rating, 0);
      const averageRating = totalReviews > 0 ? Number((totalRating / totalReviews).toFixed(1)) : 5.0;
      
      const ratingDistribution: Record<string, number> = {
        '5': 0, '4': 0, '3': 0, '2': 0, '1': 0
      };
      
      reviews.forEach(r => {
        const rating = Math.round(r.rating).toString();
        if (ratingDistribution[rating] !== undefined) {
          ratingDistribution[rating]++;
        }
      });

      // Convert counts to percentages
      Object.keys(ratingDistribution).forEach(key => {
        ratingDistribution[key] = Math.round((ratingDistribution[key] / totalReviews) * 100);
      });

      summary = {
        totalReviews,
        averageRating,
        ratingDistribution,
        verifiedPercent: 100,
        withPhotos: 0,
        responseRate: 100,
      };
    } else {
      // Fallback to static data if no CMS data
      reviews = REVIEWS;
    }
  } catch (error) {
    console.error('Failed to fetch reviews:', error);
    reviews = REVIEWS;
  }

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <Container>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-playfair font-bold text-gray-900 mb-4">
              Khách Hàng Nói Gì Về IVY
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Sự hài lòng của quý khách là niềm tự hào và động lực để IVY không ngừng hoàn thiện mỗi ngày.
            </p>
          </div>

          <ReviewSummaryStats summary={summary} />
          
          <div className="mb-8 flex justify-between items-center border-b border-gray-200 pb-4">
            <h2 className="text-xl font-playfair font-bold text-gray-900">
              Đánh giá gần đây ({reviews.length})
            </h2>
            {/* Filter dropdown could go here */}
            <div className="flex gap-2">
               {/* Placeholder for filters */}
            </div>
          </div>

          <ReviewsList reviews={reviews} />
          
          <div className="mt-12 text-center">
            <button className="px-8 py-3 bg-white border border-gray-200 text-gray-900 font-medium rounded-full hover:bg-gray-50 transition-colors shadow-sm hover:shadow-md">
              Xem thêm đánh giá
            </button>
          </div>
        </div>
      </Container>
    </div>
  );
}
