'use server';

import { getPayloadClient } from '@/lib/payload';
import { Review } from '@/payload-types';

type GetReviewsParams = {
  page?: number;
  limit?: number;
  rating?: number | null;
  service?: string | null;
  staff?: string | null;
  withPhotos?: boolean;
  sort?: string;
};

export async function getReviews({
  page = 1,
  limit = 10,
  rating,
  service,
  staff,
  withPhotos,
  sort = 'newest',
}: GetReviewsParams) {
  const payload = await getPayloadClient();

  const where: any = {
    status: {
      equals: 'approved',
    },
  };

  if (rating) {
    where.rating = {
      equals: rating,
    };
  }

  if (service) {
    where.service = {
      equals: service,
    };
  }

  if (staff) {
    where.staff = {
      equals: staff,
    };
  }

  if (withPhotos) {
    where.imageUrl = {
      exists: true,
      not_equals: '',
    };
  }

  let sortField = '-date';
  switch (sort) {
    case 'newest':
      sortField = '-date';
      break;
    case 'highest':
      sortField = '-rating';
      break;
    case 'lowest':
      sortField = 'rating';
      break;
    case 'most-helpful':
      // We don't have 'helpful' count in schema yet, fallback to rating
      sortField = '-rating';
      break;
    case 'with-photos':
      // Payload doesn't support sorting by existence easily, 
      // but we can filter by photos and sort by date
      sortField = '-date';
      break;
  }

  const { docs, totalDocs, totalPages } = await payload.find({
    collection: 'reviews',
    limit,
    page,
    sort: sortField,
    where,
  });

  const mappedReviews = docs.map((r: Review) => ({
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
    platform: r.source === 'facebook' ? 'facebook' : 'google',
    likes: 0,
    photos: r.imageUrl ? [r.imageUrl] : [],
  }));

  return {
    reviews: mappedReviews,
    totalDocs,
    totalPages,
    currentPage: page,
  };
}
