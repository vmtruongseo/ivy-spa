
import { getPayloadClient } from '../lib/payload';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load .env and .env.local
const loadEnv = (filename: string) => {
  const envPath = path.resolve(process.cwd(), filename);
  if (fs.existsSync(envPath)) {
    console.log(`Loading ${filename}...`);
    dotenv.config({ path: envPath });
  }
};

loadEnv('.env');
loadEnv('.env.local');

// --- DATA CONSTANTS ---

const DEFAULT_SLIDES = [
    {
      type: 'video', // Safer for seeding without local files
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // Placeholder
      title: { en: 'IVY Beauty & Spa', vi: 'IVY Beauty & Spa' },
      highlightText: { en: 'Expert Care', vi: 'Chăm Sóc Chuyên Gia' },
      description: { en: 'Canada Premier Medical Esthetics', vi: 'Thẩm mỹ y khoa hàng đầu Canada' },
      primaryAction: {
        label: { en: 'Book Now', vi: 'Đặt Lịch Ngay' },
        type: 'booking',
      },
      secondaryAction: {
        label: { en: 'Discover', vi: 'Khám Phá' },
        type: 'link',
        url: '/services'
      }
    },
    {
      type: 'video',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      title: { en: 'Summer Sale', vi: 'Chào Hè 2025' },
      highlightText: { en: '40% OFF', vi: 'Giảm đến 40%' },
      description: { en: 'Limited time offer', vi: 'Ưu đãi có hạn' },
      primaryAction: {
        label: { en: 'View Offers', vi: 'Xem Ưu Đãi' },
        type: 'link',
        url: '/promotions'
      },
      secondaryAction: {
        label: { en: 'Register', vi: 'Đăng Ký' },
        type: 'booking',
      }
    },
    {
      type: 'video',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      title: { en: 'Skin Rejuvenation', vi: 'Trẻ Hóa Da' },
      highlightText: { en: 'New Tech', vi: 'Công Nghệ Mới' },
      description: { en: 'Advanced Laser Treatment', vi: 'Điều trị Laser tiên tiến' },
      primaryAction: {
        label: { en: 'Learn More', vi: 'Tìm Hiểu Thêm' },
        type: 'link',
        url: '/services/skin-rejuvenation'
      },
      secondaryAction: {
        label: { en: 'Book Now', vi: 'Đặt Lịch' },
        type: 'booking',
      }
    },
    {
      type: 'video',
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      title: { en: 'Free Consultation', vi: 'Tư Vấn Miễn Phí' },
      highlightText: { en: 'Expert Advice', vi: 'Lời Khuyên Chuyên Gia' },
      description: { en: 'Get a personalized treatment plan', vi: 'Nhận phác đồ điều trị cá nhân hóa' },
      primaryAction: {
        label: { en: 'Book Consult', vi: 'Đặt Tư Vấn' },
        type: 'booking',
      },
      secondaryAction: {
        label: { en: 'Contact Us', vi: 'Liên Hệ' },
        type: 'link',
        url: '/contact'
      }
    }
];

const HEADER_MENU_DATA = {
  title: 'Main Header',
  location: 'header',
  items: [
    {
      label: { en: 'About IVY', vi: 'Về IVY' },
      type: 'link',
      url: '/about',
    },
    {
      label: { en: 'Services', vi: 'Dịch Vụ' },
      type: 'sub-menu',
      children: [
        { label: { en: 'Facial Care', vi: 'Chăm Sóc Da Mặt' }, type: 'link', url: '/services/facial' },
        { label: { en: 'Body Treatment', vi: 'Điều Trị Body' }, type: 'link', url: '/services/body' },
      ]
    },
    {
      label: { en: 'Promotions', vi: 'Khuyến Mãi' },
      type: 'mega-menu',
      megaMenu: {
        columns: [
          {
            title: { en: 'Current Offers', vi: 'Ưu Đãi Hiện Hành' },
            items: [
              { label: { en: 'Combo -30%', vi: 'Combo -30%' }, type: 'link', url: '/promotions/combo' },
              { label: { en: 'Gift Voucher', vi: 'Gift Voucher' }, type: 'link', url: '/promotions/voucher' },
            ]
          },
          {
            title: { en: 'Special Programs', vi: 'Chương Trình Đặc Biệt' },
            items: [
              { label: { en: 'Loyalty Program', vi: 'Khách Thân Thiết' }, type: 'link', url: '/loyalty' },
            ]
          }
        ],
        featured: {
          enabled: true,
          title: { en: 'HOT DEAL', vi: 'HOT DEAL' },
          description: { en: '-40% Rejuvenation Combo', vi: '-40% Combo Trẻ Hóa' },
          link: '/promotions/rejuvenation-combo',
        }
      }
    },
    {
      label: { en: 'Contact', vi: 'Liên Hệ' },
      type: 'link',
      url: '/contact',
    }
  ]
};

// Helper to extract locale data
const extractLocale = (data: any, locale: 'en' | 'vi'): any => {
  if (Array.isArray(data)) {
    return data.map((item: any) => extractLocale(item, locale));
  }
  if (typeof data === 'object' && data !== null) {
    const result: any = {};
    for (const key in data) {
      // Check if the field is localized (has en/vi keys)
      if (data[key] && typeof data[key] === 'object' && (data[key].en !== undefined || data[key].vi !== undefined)) {
        result[key] = data[key][locale] ?? data[key].en;
      } else {
        result[key] = extractLocale(data[key], locale);
      }
    }
    return result;
  }
  return data;
};

// Helper to recursively map IDs from source (created/updated doc) to target (data to update)
const mapIds = (source: any, target: any) => {
  if (!source || !target) return;
  
  // Map ID if exists
  if (source.id) target.id = source.id;

  // Handle 'items' array (Navigation, MegaMenu columns)
  if (Array.isArray(source.items) && Array.isArray(target.items)) {
    source.items.forEach((item: any, i: number) => {
      if (target.items[i]) mapIds(item, target.items[i]);
    });
  }

  // Handle 'children' array (Sub-menu)
  if (Array.isArray(source.children) && Array.isArray(target.children)) {
    source.children.forEach((child: any, i: number) => {
      if (target.children[i]) mapIds(child, target.children[i]);
    });
  }

  // Handle 'megaMenu' structure
  if (source.megaMenu && target.megaMenu) {
    if (Array.isArray(source.megaMenu.columns) && Array.isArray(target.megaMenu.columns)) {
      source.megaMenu.columns.forEach((col: any, i: number) => {
        if (target.megaMenu.columns[i]) mapIds(col, target.megaMenu.columns[i]);
      });
    }
  }
  
  // Handle 'heroSlides' array (HomePage)
  if (Array.isArray(source.heroSlides) && Array.isArray(target.heroSlides)) {
    source.heroSlides.forEach((slide: any, i: number) => {
      if (target.heroSlides[i]) mapIds(slide, target.heroSlides[i]);
    });
  }
};

async function seed() {
  const payload = await getPayloadClient();

  // 1. Seed Pages
  console.log('Seeding Pages...');
  const pages = [
    { title: 'Home', slug: 'home', content: { root: { children: [{ type: 'paragraph', children: [{ text: 'Home Page Content' }] }] } } },
    { title: 'About Us', slug: 'about', content: { root: { children: [{ type: 'paragraph', children: [{ text: 'About Us Content' }] }] } } },
    { title: 'Services', slug: 'services', content: { root: { children: [{ type: 'paragraph', children: [{ text: 'Services Content' }] }] } } },
    { title: 'Contact', slug: 'contact', content: { root: { children: [{ type: 'paragraph', children: [{ text: 'Contact Content' }] }] } } },
  ];

  for (const page of pages) {
    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: page.slug } },
    });

    if (existing.docs.length === 0) {
      await payload.create({
        collection: 'pages',
        data: page as any,
      });
      console.log(`Created page: ${page.title}`);
    } else {
      console.log(`Page already exists: ${page.title}`);
    }
  }

  // 2. Seed Navigation
  console.log('Seeding Navigation...');
  const existingMenu = await payload.find({
    collection: 'navigation',
    where: { location: { equals: 'header' } },
  });

  const dataEn = extractLocale(HEADER_MENU_DATA, 'en');
  const dataVi = extractLocale(HEADER_MENU_DATA, 'vi');

  if (existingMenu.docs.length === 0) {
    const menu = await payload.create({
      collection: 'navigation',
      data: dataEn,
      locale: 'en',
    });

    // Map IDs to VI data
    mapIds(menu, dataVi);

    await payload.update({
      collection: 'navigation',
      id: menu.id,
      data: dataVi,
      locale: 'vi',
    });
    console.log('Created Main Header Menu');
  } else {
    console.log('Main Header Menu exists. Updating...');
    const menuId = existingMenu.docs[0].id;
    
    const updatedEn = await payload.update({
      collection: 'navigation',
      id: menuId,
      data: dataEn,
      locale: 'en',
    });

    // Map IDs to VI data
    mapIds(updatedEn, dataVi);

    await payload.update({
      collection: 'navigation',
      id: menuId,
      data: dataVi,
      locale: 'vi',
    });
    console.log('Updated Main Header Menu');
  }

  // 3. Seed Home Page Slider
  console.log('Seeding Home Page Slider...');
  const homePage = await payload.findGlobal({
    slug: 'home-page',
  });

  // Always update to ensure latest data
  console.log('Updating Home Page Slider...');
  const slidesEn = extractLocale(DEFAULT_SLIDES, 'en');
  const slidesVi = extractLocale(DEFAULT_SLIDES, 'vi');

  // 1. Update English first to generate IDs
  const updatedEn = await payload.updateGlobal({
    slug: 'home-page',
    data: {
      heroSlides: slidesEn,
    },
    locale: 'en',
  });

  // 2. Map generated IDs to Vietnamese data
  // Wrap in object to use mapIds helper which expects object with array property
  mapIds({ heroSlides: updatedEn.heroSlides }, { heroSlides: slidesVi });

  // 3. Update Vietnamese with the IDs
  await payload.updateGlobal({
    slug: 'home-page',
    data: {
      heroSlides: slidesVi,
    },
    locale: 'vi',
  });
  console.log('Updated Home Page Slider');

  console.log('Seeding Complete.');
  process.exit(0);
}

seed();
