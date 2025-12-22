
import { getPayloadClient } from '../../lib/payload';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({
  path: path.resolve(process.cwd(), '.env.local')
});

const SLIDES_EN = [
  {
    type: 'image' as const,
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80',
    title: 'Medical Aesthetics & Premium Spa Experience',
    highlightText: 'Where advanced technology meets personalized care.',
    description: '',
    primaryAction: {
      label: 'Explore Services',
      type: 'link' as const,
      url: '/services',
    },
    secondaryAction: {
      label: 'Contact Us',
      type: 'link' as const,
      url: '/contact',
    },
  },
  {
    type: 'image' as const,
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80',
    title: 'Exclusive Offers – Scarborough Branch Only',
    highlightText: 'Regular price $190 → Special $149',
    description: 'Bring 1 guest for Free (only $190 for two people). Buy 5 Get 1 Free | Buy 10 Get 3 Free. Available only at IVY Beauty & Spa – Scarborough',
    primaryAction: {
      label: 'Book at Scarborough',
      type: 'booking' as const,
    },
    secondaryAction: {
      label: 'Contact Us',
      type: 'link' as const,
      url: '/contact',
    },
  },
  {
    type: 'video' as const,
    videoUrl: '/assets/images/mock/istockphoto-2168219486-640_adpp_is.mp4',
    title: 'IVY Beauty & Spa – Mississauga',
    highlightText: 'Buy 5 Get 1 Free | Buy 10 Get 3 Free',
    description: 'Available at IVY Beauty & Spa – Mississauga',
    primaryAction: {
      label: 'Book at Mississauga',
      type: 'booking' as const,
    },
    secondaryAction: {
      label: 'Contact Us',
      type: 'link' as const,
      url: '/contact',
    },
  },
  {
    type: 'video' as const,
    videoUrl: '/assets/images/mock/istockphoto-1165318723-640_adpp_is.mp4',
    title: 'XERF SKIN LIFTING & REJUVENATION TECHNOLOGY',
    highlightText: 'The Future of Non-Invasive Rejuvenation',
    description: 'By powerfully stimulating collagen and elastin production, XERF helps restore firmness and improve facial support while maintaining natural-looking results.',
    primaryAction: {
      label: 'Learn More',
      type: 'link' as const,
      url: '/services/xerf',
    },
    secondaryAction: {
      label: 'Book Consultation',
      type: 'booking' as const,
    },
  },
  {
    type: 'image' as const,
    imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1920&q=80',
    title: 'The IVY Expert Team',
    highlightText: 'Founder – Ivy Nguyễn | Medical Director – Dr. Johnny Nguyễn',
    description: 'Medical Esthetician – Thanh Phan | Nurse – Tiffany Nguyễn',
    primaryAction: {
      label: 'Meet Our Team',
      type: 'link' as const,
      url: '/about#team',
    },
    secondaryAction: {
      label: 'Join Us',
      type: 'link' as const,
      url: '/careers',
    },
  },
];

const SLIDES_VI = [
  {
    type: 'image' as const,
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80',
    title: 'Thẩm Mỹ Y Khoa & Spa Cao Cấp',
    highlightText: 'Nơi công nghệ tiên tiến gặp gỡ sự chăm sóc tận tâm.',
    description: '',
    primaryAction: {
      label: 'Khám Phá Dịch Vụ',
      type: 'link' as const,
      url: '/services',
    },
    secondaryAction: {
      label: 'Liên Hệ',
      type: 'link' as const,
      url: '/contact',
    },
  },
  {
    type: 'image' as const,
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80',
    title: 'Ưu Đãi Độc Quyền – Chi Nhánh Scarborough',
    highlightText: 'Giá thường $190 → Ưu đãi $149',
    description: 'Đi 1 tặng 1 (chỉ $190 cho 2 người). Mua 5 Tặng 1 | Mua 10 Tặng 3. Chỉ áp dụng tại IVY Beauty & Spa – Scarborough',
    primaryAction: {
      label: 'Đặt Lịch Scarborough',
      type: 'booking' as const,
    },
    secondaryAction: {
      label: 'Liên Hệ',
      type: 'link' as const,
      url: '/contact',
    },
  },
  {
    type: 'video' as const,
    videoUrl: '/assets/images/mock/istockphoto-2168219486-640_adpp_is.mp4',
    title: 'IVY Beauty & Spa – Mississauga',
    highlightText: 'Mua 5 Tặng 1 | Mua 10 Tặng 3',
    description: 'Áp dụng tại IVY Beauty & Spa – Mississauga',
    primaryAction: {
      label: 'Đặt Lịch Mississauga',
      type: 'booking' as const,
    },
    secondaryAction: {
      label: 'Liên Hệ',
      type: 'link' as const,
      url: '/contact',
    },
  },
  {
    type: 'video' as const,
    videoUrl: '/assets/images/mock/istockphoto-1165318723-640_adpp_is.mp4',
    title: 'CÔNG NGHỆ TRẺ HÓA & NÂNG CƠ XERF',
    highlightText: 'Tương Lai Của Trẻ Hóa Không Xâm Lấn',
    description: 'Kích thích mạnh mẽ sản sinh collagen và elastin, XERF giúp phục hồi độ săn chắc và cải thiện đường nét khuôn mặt với kết quả tự nhiên.',
    primaryAction: {
      label: 'Tìm Hiểu Thêm',
      type: 'link' as const,
      url: '/services/xerf',
    },
    secondaryAction: {
      label: 'Đặt Lịch Tư Vấn',
      type: 'booking' as const,
    },
  },
  {
    type: 'image' as const,
    imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1920&q=80',
    title: 'Đội Ngũ Chuyên Gia IVY',
    highlightText: 'Founder – Ivy Nguyễn | Medical Director – Dr. Johnny Nguyễn',
    description: 'Medical Esthetician – Thanh Phan | Nurse – Tiffany Nguyễn',
    primaryAction: {
      label: 'Gặp Gỡ Đội Ngũ',
      type: 'link' as const,
      url: '/about#team',
    },
    secondaryAction: {
      label: 'Tuyển Dụng',
      type: 'link' as const,
      url: '/careers',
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
