import { Video, VideoCategory } from '@/types/video';

export const VIDEO_CATEGORIES: VideoCategory[] = [
  {
    id: 'all',
    name: { vi: 'Tất Cả', en: 'All' }
  },
  {
    id: 'permanent-makeup',
    name: { vi: 'Phun Xăm', en: 'Permanent Makeup' }
  },
  {
    id: 'lash-extensions',
    name: { vi: 'Nối Mi', en: 'Lash Extensions' }
  },
  {
    id: 'skincare',
    name: { vi: 'Chăm Sóc Da', en: 'Skincare' }
  }
];

export const VIDEOS: Video[] = [
  {
    id: 'vid-001',
    title: {
      vi: 'Cách Chọn Dáng Mày Phù Hợp Với Khuôn Mặt',
      en: 'How to Choose the Right Eyebrow Shape for Your Face'
    },
    thumbnail: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&h=450&q=80&fit=crop',
    duration: '8:45',
    category: 'permanent-makeup',
    views: '8.2K',
    publishedDate: '2 tuần trước',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ' // Placeholder
  },
  {
    id: 'vid-002',
    title: {
      vi: 'Quy Trình Nối Mi Volume 5D Tại IVY Spa',
      en: '5D Volume Lash Extension Process at IVY Spa'
    },
    thumbnail: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&h=450&q=80&fit=crop',
    duration: '10:20',
    category: 'lash-extensions',
    views: '5.4K',
    publishedDate: '1 tháng trước',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ' // Placeholder
  },
  {
    id: 'vid-003',
    title: {
      vi: 'Điều Trị Mụn Chuẩn Y Khoa - Hiệu Quả Sau 1 Liệu Trình',
      en: 'Medical Acne Treatment - Effective After 1 Session'
    },
    thumbnail: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&h=450&q=80&fit=crop',
    duration: '15:30',
    category: 'skincare',
    views: '12K',
    publishedDate: '3 tuần trước',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ' // Placeholder
  }
];
