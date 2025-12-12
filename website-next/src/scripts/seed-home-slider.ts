
import { getPayloadClient } from '../../lib/payload';

const SLIDES_EN = [
  {
    type: 'image' as const,
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80',
    title: 'IVY Beauty & Spa',
    highlightText: 'Expert Care. Proven Results',
    description: 'Canada Premier Medical Esthetics & Beauty Destination',
    primaryAction: {
      label: 'Book Now',
      type: 'booking' as const,
    },
    secondaryAction: {
      label: 'Explore Services',
      type: 'link' as const,
      url: '/services',
    },
  },
  {
    type: 'video' as const,
    videoUrl: '/assets/images/mock/istockphoto-2168219486-640_adpp_is.mp4',
    title: 'Summer 2025',
    highlightText: 'Up to 40% Off',
    description: 'Acne treatment + comprehensive rejuvenation combo. Limited offer, valid until 30/06/2025',
    primaryAction: {
      label: 'View Offers',
      type: 'link' as const,
      url: '/promotions',
    },
    secondaryAction: {
      label: 'Register Now',
      type: 'booking' as const,
    },
  },
  {
    type: 'image' as const,
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80',
    title: 'Technology',
    highlightText: 'Next Generation',
    description: 'Pico Laser, HIFU, Thermage - Modern imported machinery, delivering optimal efficiency and absolute safety',
    primaryAction: {
      label: 'Learn More',
      type: 'link' as const,
      url: '/about#technology',
    },
    secondaryAction: {
      label: 'Free Consultation',
      type: 'booking' as const,
    },
  },
  {
    type: 'video' as const,
    videoUrl: '/assets/images/mock/istockphoto-1165318723-640_adpp_is.mp4',
    title: 'Thousands of',
    highlightText: 'Trusted Customers',
    description: '"Professional, dedicated team. Results beyond expectations. I am very satisfied with the service at IVY Spa!" - Ms. Thanh Huong',
    primaryAction: {
      label: 'View Reviews',
      type: 'link' as const,
      url: '/reviews',
    },
    secondaryAction: {
      label: 'Experience Now',
      type: 'booking' as const,
    },
  },
];

const SLIDES_VI = [
  {
    type: 'image' as const,
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80',
    title: 'IVY Beauty & Spa',
    highlightText: 'Expert Care. Proven Results',
    description: 'Canada Premier Medical Esthetics & Beauty Destination',
    primaryAction: {
      label: 'Đặt Lịch Ngay',
      type: 'booking' as const,
    },
    secondaryAction: {
      label: 'Khám Phá Dịch Vụ',
      type: 'link' as const,
      url: '/services',
    },
  },
  {
    type: 'video' as const,
    videoUrl: '/assets/images/mock/istockphoto-2168219486-640_adpp_is.mp4',
    title: 'Chào Hè 2025',
    highlightText: 'Giảm đến 40%',
    description: 'Combo trị mụn + trẻ hóa da toàn diện. Ưu đãi có hạn, áp dụng đến 30/06/2025',
    primaryAction: {
      label: 'Xem Ưu Đãi',
      type: 'link' as const,
      url: '/promotions',
    },
    secondaryAction: {
      label: 'Đăng Ký Ngay',
      type: 'booking' as const,
    },
  },
  {
    type: 'image' as const,
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80',
    title: 'Công Nghệ',
    highlightText: 'Thế Hệ Mới',
    description: 'Pico Laser, HIFU, Thermage - Dàn máy móc nhập khẩu hiện đại, mang lại hiệu quả tối ưu và an toàn tuyệt đối',
    primaryAction: {
      label: 'Tìm Hiểu Thêm',
      type: 'link' as const,
      url: '/about#technology',
    },
    secondaryAction: {
      label: 'Tư Vấn Miễn Phí',
      type: 'booking' as const,
    },
  },
  {
    type: 'video' as const,
    videoUrl: '/assets/images/mock/istockphoto-1165318723-640_adpp_is.mp4',
    title: 'Hàng Ngàn',
    highlightText: 'Khách Hàng Tin Cậy',
    description: '"Đội ngũ chuyên nghiệp, tận tâm. Kết quả vượt mong đợi. Tôi rất hài lòng với dịch vụ tại IVY Spa!" - Chị Thanh Hương',
    primaryAction: {
      label: 'Xem Đánh Giá',
      type: 'link' as const,
      url: '/reviews',
    },
    secondaryAction: {
      label: 'Trải Nghiệm Ngay',
      type: 'booking' as const,
    },
  },
];

async function seed() {
  try {
    console.log('Starting Home Page seed...');
    const payload = await getPayloadClient();

    console.log('Updating Home Page content for EN...');
    const enResult = await payload.updateGlobal({
      slug: 'home-page',
      locale: 'en',
      data: {
        title: 'Home',
        // @ts-ignore
        heroSlides: SLIDES_EN,
      },
    });

    console.log('Updating Home Page content for VI...');
    // Map VI slides to existing IDs if possible to preserve rows
    const viSlides = SLIDES_VI.map((slide, index) => {
      const existingId = enResult.heroSlides?.[index]?.id;
      return {
        ...slide,
        id: existingId, // Pass ID to update existing row
      };
    });

    await payload.updateGlobal({
      slug: 'home-page',
      locale: 'vi',
      data: {
        title: 'Trang Chủ',
        // @ts-ignore
        heroSlides: viSlides,
      },
    });

    console.log('✅ Home Page seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding Home Page:', error);
    process.exit(1);
  }
}

seed();
