import { getPayloadClient } from '../lib/payload';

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
        { label: { en: 'High-Tech', vi: 'Công Nghệ Cao' }, type: 'link', url: '/services/hitech' },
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
              { label: { en: 'Flash Sale', vi: 'Flash Sale' }, type: 'link', url: '/promotions/flash-sale' },
            ]
          },
          {
            title: { en: 'Treatment Packages', vi: 'Gói Liệu Trình' },
            items: [
              { label: { en: '5 Sessions Massage', vi: '5 Buổi Massage' }, type: 'link', url: '/packages/massage-5' },
              { label: { en: '10 Sessions Facial', vi: '10 Buổi Facial' }, type: 'link', url: '/packages/facial-10' },
              { label: { en: 'VIP 3 Months', vi: 'VIP 3 Tháng' }, type: 'link', url: '/packages/vip-3m' },
            ]
          },
          {
            title: { en: 'Occasions', vi: 'Theo Dịp' },
            items: [
              { label: { en: 'Valentine', vi: 'Valentine' }, type: 'link', url: '/promotions/valentine' },
              { label: { en: 'Women\'s Day (8/3)', vi: 'Quốc Tế Phụ Nữ (8/3)' }, type: 'link', url: '/promotions/8-3' },
              { label: { en: 'Vietnamese Women\'s Day (20/10)', vi: 'Phụ Nữ VN (20/10)' }, type: 'link', url: '/promotions/20-10' },
              { label: { en: 'Tet Holiday', vi: 'Tết Nguyên Đán' }, type: 'link', url: '/promotions/tet' },
            ]
          },
          {
            title: { en: 'Special Programs', vi: 'Chương Trình Đặc Biệt' },
            items: [
              { label: { en: 'Loyalty Program', vi: 'Khách Thân Thiết' }, type: 'link', url: '/loyalty' },
              { label: { en: 'Refer a Friend', vi: 'Giới Thiệu Bạn' }, type: 'link', url: '/referral' },
              { label: { en: 'Birthday Gift', vi: 'Quà Sinh Nhật' }, type: 'link', url: '/birthday' },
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
      label: { en: 'Content', vi: 'Nội Dung' },
      type: 'sub-menu',
      children: [
        { label: { en: 'Blog', vi: 'Blog Làm Đẹp' }, type: 'link', url: '/blog' },
        { label: { en: 'FAQs', vi: 'Hỏi Đáp' }, type: 'link', url: '/faqs' },
        { label: { en: 'Gallery', vi: 'Thư Viện Ảnh' }, type: 'link', url: '/gallery' },
      ]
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
    return data.map(item => extractLocale(item, locale));
  }
  if (typeof data === 'object' && data !== null) {
    const result: any = {};
    for (const key in data) {
      if (key === 'label' || key === 'title' || key === 'description') {
        // Localized fields
        if (data[key] && typeof data[key] === 'object' && (data[key].en || data[key].vi)) {
          result[key] = data[key][locale] || data[key].en;
        } else {
          result[key] = data[key];
        }
      } else {
        result[key] = extractLocale(data[key], locale);
      }
    }
    return result;
  }
  return data;
};

async function seedNavigation() {
  const payload = await getPayloadClient();
  console.log('🧭 Seeding Navigation...');

  const existingHeader = await payload.find({
    collection: 'navigation',
    where: {
      location: { equals: 'header' }
    }
  });

  const dataEn = extractLocale(HEADER_MENU_DATA, 'en');
  // const dataVi = extractLocale(HEADER_MENU_DATA, 'vi'); // Skipping VI for now to avoid array replacement issues

  if (existingHeader.totalDocs > 0) {
    console.log('Header menu exists. Updating...');
    await payload.update({
      collection: 'navigation',
      id: existingHeader.docs[0].id,
      data: dataEn,
      locale: 'en'
    });
  } else {
    console.log('Creating Header menu...');
    await payload.create({
      collection: 'navigation',
      data: dataEn,
      locale: 'en'
    });
  }

  console.log('✅ Navigation seeded successfully (EN only)!');
  process.exit(0);
}

seedNavigation();
