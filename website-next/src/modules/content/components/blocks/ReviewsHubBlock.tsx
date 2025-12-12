import React from 'react';
import { getPayloadClient } from '@/lib/payload';
import { ReviewsHubClient } from './ReviewsHubClient';
import { Review, Gallery, BeautyJourney, Media } from '@/payload-types';

type ReviewsHubBlockProps = {
  heading?: string;
  subheading?: string;
  tabs?: {
    reviewsLabel?: string;
    galleryLabel?: string;
    storiesLabel?: string;
    testimonialsLabel?: string;
  };
};

export const ReviewsHubBlock = async ({
  heading,
  subheading,
  tabs,
}: ReviewsHubBlockProps) => {
  const payload = await getPayloadClient();

  // 1. Fetch Reviews
  const { docs: reviews } = await payload.find({
    collection: 'reviews',
    limit: 10,
    sort: '-date',
    where: {
      status: {
        equals: 'approved',
      },
    },
  });

  // 2. Fetch Galleries (Before/After)
  const { docs: galleries } = await payload.find({
    collection: 'galleries',
    limit: 6,
    sort: '-createdAt',
  });

  // 3. Fetch Beauty Journeys
  const { docs: journeys } = await payload.find({
    collection: 'beauty-journeys',
    limit: 3,
    sort: '-createdAt',
  });

  // 4. Fetch Testimonials (High rated reviews)
  const { docs: testimonials } = await payload.find({
    collection: 'reviews',
    limit: 6,
    sort: '-rating',
    where: {
      status: {
        equals: 'approved',
      },
      rating: {
        greater_than_equal: 4,
      },
    },
  });

  // 5. Fetch Services for Filter
  const { docs: services } = await payload.find({
    collection: 'services',
    limit: 100,
    sort: 'name',
  });

  // 6. Fetch Staff for Filter
  const { docs: staff } = await payload.find({
    collection: 'staff',
    limit: 100,
    sort: 'name',
  });

  // Map Reviews
  const mappedReviews = reviews.map((r: Review) => ({
    id: r.id,
    reviewerId: r.id,
    reviewerName: { vi: r.reviewerName, en: r.reviewerName },
    reviewerAvatar: typeof r.avatar === 'object' && r.avatar?.url ? r.avatar.url : (r.imageUrl || '/images/avatars/default.jpg'),
    rating: r.rating,
    date: r.date,
    title: { vi: r.title || '', en: r.title || '' },
    content: { vi: r.content, en: r.content },
    serviceName: typeof r.service === 'object' && r.service ? { vi: (r.service as any).name, en: (r.service as any).name } : undefined,
    verified: r.status === 'approved',
    platform: r.source === 'facebook' ? 'facebook' : 'google', // Default to google for direct/google
    likes: 0, // Not in schema
    photos: r.imageUrl ? [r.imageUrl] : [],
  }));

  // Map Galleries
  const mappedGalleries = galleries.map((g: Gallery) => ({
    id: g.id,
    title: g.title,
    beforeImage: typeof g.beforeImage === 'object' && g.beforeImage?.url ? g.beforeImage.url : '',
    afterImage: typeof g.afterImage === 'object' && g.afterImage?.url ? g.afterImage.url : '',
    service: typeof g.service === 'object' && g.service ? (g.service as any).name : 'Service',
    result: g.description || '',
  }));

  // Map Journeys
  const mappedJourneys = journeys.map((j: BeautyJourney) => ({
    id: j.id,
    customerName: typeof j.customer === 'object' && j.customer ? (j.customer as any).fullName : 'Customer',
    title: j.title,
    image: typeof j.beforeImage === 'object' && j.beforeImage?.url ? j.beforeImage.url : '', // Use before image as thumbnail
    duration: j.duration || '',
    result: j.keyResults?.[0]?.result || j.summary || '',
  }));

  // Map Testimonials
  const mappedTestimonials = testimonials.map((t: Review) => ({
    id: t.id,
    author: t.reviewerName,
    role: 'Khách hàng thân thiết',
    quote: t.content,
    image: typeof t.avatar === 'object' && t.avatar?.url ? t.avatar.url : (t.imageUrl || '/images/avatars/default.jpg'),
    videoThumbnail: undefined,
  }));

  // Map Services
  const mappedServices = services.map((s: any) => ({
    id: s.id,
    name: s.name,
  }));

  // Map Staff
  const mappedStaff = staff.map((s: any) => ({
    id: s.id,
    name: s.name,
  }));

  // Calculate Summary
  const totalRating = reviews.reduce((acc, r) => acc + r.rating, 0);
  const averageRating = reviews.length > 0 ? (totalRating / reviews.length).toFixed(1) : '5.0';
  
  const reviewSummary = {
    averageRating: parseFloat(averageRating),
    totalReviews: reviews.length, // This should ideally be a count query
    ratingDistribution: {
      5: reviews.filter(r => r.rating === 5).length,
      4: reviews.filter(r => r.rating === 4).length,
      3: reviews.filter(r => r.rating === 3).length,
      2: reviews.filter(r => r.rating === 2).length,
      1: reviews.filter(r => r.rating === 1).length,
    },
  };

  return (
    <ReviewsHubClient
      heading={heading}
      subheading={subheading}
      tabs={tabs}
      reviews={mappedReviews}
      reviewSummary={reviewSummary}
      galleryItems={mappedGalleries}
      journeys={mappedJourneys}
      testimonials={mappedTestimonials}
      services={mappedServices}
      staff={mappedStaff}
    />
  );
};
