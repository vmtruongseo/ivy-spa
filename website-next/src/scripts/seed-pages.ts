
import { getPayloadClient } from '../../lib/payload';

// --- Lexical Helper Functions ---

const createText = (text: string, format = 0, style = '') => ({
  detail: 0,
  format,
  mode: 'normal',
  style,
  text,
  type: 'text',
  version: 1,
});

const createParagraph = (text: string) => ({
  children: [createText(text)],
  direction: 'ltr',
  format: '',
  indent: 0,
  type: 'paragraph',
  version: 1,
});

const createHeading = (text: string, tag: 'h1' | 'h2' | 'h3') => ({
  children: [createText(text)],
  direction: 'ltr',
  format: '',
  indent: 0,
  type: 'heading',
  tag,
  version: 1,
});

const createListItem = (text: string) => ({
  children: [createText(text)],
  direction: 'ltr',
  format: '',
  indent: 0,
  type: 'listitem',
  value: 1,
  version: 1,
});

const createList = (items: string[], tag: 'ul' | 'ol' = 'ul') => ({
  children: items.map(createListItem),
  direction: 'ltr',
  format: '',
  indent: 0,
  type: 'list',
  listType: tag === 'ul' ? 'bullet' : 'number',
  start: 1,
  tag,
  version: 1,
});

const createRoot = (children: any[]) => ({
  root: {
    children,
    direction: 'ltr',
    format: '',
    indent: 0,
    type: 'root',
    version: 1,
  },
});

// --- Content Definitions ---

const ABOUT_DATA = {
  slug: 'about',
  title: { en: 'About Us', vi: 'Về Chúng Tôi' },
  hero: {
    heading: {
      en: 'IVY Beauty & Spa - Premier Medical Aesthetics Destination',
      vi: 'IVY Beauty & Spa - Điểm Đến Thẩm Mỹ Y Khoa Hàng Đầu',
    },
    subheading: {
      en: 'Combining Eastern skincare essence with advanced Western medical technology.',
      vi: 'Kết hợp tinh hoa dưỡng da phương Đông với công nghệ điều trị tiên tiến nhất từ Bắc Mỹ.',
    },
  },
  intro: {
    heading: { en: 'Core Values', vi: 'Giá Trị Cốt Lõi' },
    introText: {
      en: 'We are committed to bringing the most perfect beauty experience to our customers.',
      vi: 'Chúng tôi cam kết mang lại trải nghiệm làm đẹp hoàn hảo nhất cho khách hàng.',
    },
    pillars: [
      {
        title: { en: 'Professional Expertise', vi: 'Chuyên Môn Vững Vàng' },
        description: {
          en: 'Our team of specialists is medically trained and certified.',
          vi: 'Đội ngũ chuyên viên được đào tạo bài bản, chuẩn y khoa.',
        },
        icon: 'brain',
      },
      {
        title: { en: 'Dedication', vi: 'Sự Tận Tâm' },
        description: {
          en: 'Caring for every client like a family member.',
          vi: 'Chăm sóc từng khách hàng như người thân trong gia đình.',
        },
        icon: 'heart',
      },
      {
        title: { en: 'Kindness', vi: 'Tinh Thần Tử Tế' },
        description: {
          en: 'Listening, understanding, and accompanying you on your beauty journey.',
          vi: 'Lắng nghe, thấu hiểu và đồng hành cùng hành trình làm đẹp.',
        },
        icon: 'handHeart',
      },
    ],
  },
  timeline: {
    heading: { en: 'Our Story', vi: 'Câu Chuyện Thương Hiệu' },
    items: [
      {
        year: '2017',
        title: { en: 'The Beginning', vi: 'Khởi Đầu Với Tâm Huyết' },
        description: {
          en: 'Started with passion in Hai Phong with 5 specialists.',
          vi: 'Bắt đầu tại Hải Phòng với 5 chuyên viên đầy tâm huyết.',
        },
      },
      {
        year: '2019',
        title: { en: 'Expansion', vi: 'Mở Rộng Quy Mô' },
        description: {
          en: 'Expanded scale, added tattoo and intensive skincare services.',
          vi: 'Mở rộng quy mô, bổ sung dịch vụ phun xăm và chăm sóc da chuyên sâu.',
        },
      },
      {
        year: '2021',
        title: { en: 'Recognition', vi: 'Gặt Hái Thành Công' },
        description: {
          en: 'Achieved success with "Top 10 Reputable Spa" award.',
          vi: 'Đạt giải thưởng "Top 10 Spa Uy Tín".',
        },
      },
      {
        year: '2023',
        title: { en: 'Innovation', vi: 'Đầu Tư Công Nghệ' },
        description: {
          en: 'Invested in AI skin analysis technology and PicoWay laser.',
          vi: 'Đầu tư công nghệ phân tích da AI và laser PicoWay.',
        },
      },
    ],
  },
};

const CONTACT_DATA = {
  slug: 'contact',
  title: { en: 'Contact Us', vi: 'Liên Hệ' },
  hero: {
    heading: {
      en: 'We Are Always Ready To Listen',
      vi: 'Chúng Tôi Luôn Sẵn Sàng Lắng Nghe Bạn',
    },
    subheading: {
      en: 'IVY professional consultants will support you 24/7.',
      vi: 'Đội ngũ tư vấn viên chuyên nghiệp của IVY sẽ hỗ trợ bạn 24/7.',
    },
    contactInfo: {
      phone: '905-232-7899',
      email: 'IvyBeautyAndSpa@gmail.com',
      address: {
        en: '123 Main St, Toronto, ON',
        vi: '123 Main St, Toronto, ON',
      },
      hours: {
        en: 'Mon-Sun: 9:00 AM - 8:00 PM',
        vi: 'Thứ 2 - CN: 9:00 - 20:00',
      },
    },
  },
  locations: {
    heading: { en: 'Our Locations', vi: 'Hệ Thống Chi Nhánh' },
  },
};

const HOME_DATA = {
  slug: 'home',
  title: { en: 'Home', vi: 'Trang Chủ' },
};

const PRODUCTS_DATA = {
  slug: 'products',
  title: { en: 'Products', vi: 'Sản Phẩm' },
  hero: {
    heading: { en: 'Beauty Products', vi: 'Sản Phẩm Làm Đẹp' },
    subheading: { en: 'Genuine cosmetics and supplements.', vi: 'Mỹ phẩm và thực phẩm chức năng chính hãng.' },
  },
};

const SERVICES_DATA = {
  slug: 'services',
  title: { en: 'Our Services', vi: 'Dịch Vụ' },
  hero: {
    heading: { en: 'Our Services', vi: 'Dịch Vụ Của Chúng Tôi' },
    subheading: {
      en: 'Comprehensive beauty solutions for you.',
      vi: 'Giải pháp làm đẹp toàn diện dành cho bạn.',
    },
  },
};

const GALLERY_DATA = {
  slug: 'gallery',
  title: { en: 'Gallery', vi: 'Thư Viện' },
  hero: {
    heading: { en: 'Gallery', vi: 'Thư Viện Hình Ảnh' },
    subheading: {
      en: 'Real results from our customers.',
      vi: 'Kết quả thực tế từ khách hàng của chúng tôi.',
    },
  },
};

const FAQ_DATA = {
  slug: 'faq',
  title: { en: 'FAQ', vi: 'Hỏi Đáp' },
  hero: {
    heading: { en: 'Frequently Asked Questions', vi: 'Câu Hỏi Thường Gặp' },
    subheading: {
      en: 'Find answers to common questions about our services.',
      vi: 'Tìm câu trả lời cho các câu hỏi phổ biến về dịch vụ của chúng tôi.',
    },
  },
};

const PRICING_DATA = {
  slug: 'pricing',
  title: { en: 'Pricing', vi: 'Bảng Giá' },
  hero: {
    heading: { en: 'Service Pricing', vi: 'Bảng Giá Dịch Vụ' },
    subheading: {
      en: 'Transparent pricing for all our treatments.',
      vi: 'Bảng giá minh bạch cho tất cả các liệu trình.',
    },
  },
};

const TEAM_DATA = {
  slug: 'team',
  title: { en: 'Our Team', vi: 'Đội Ngũ' },
  hero: {
    heading: { en: 'Meet Our Experts', vi: 'Gặp Gỡ Chuyên Gia' },
    subheading: {
      en: 'Dedicated professionals ready to serve you.',
      vi: 'Đội ngũ chuyên nghiệp tận tâm phục vụ bạn.',
    },
  },
};

const BOOKING_GUIDE_DATA = {
  slug: 'booking-guide',
  title: { en: 'Booking Guide', vi: 'Hướng Dẫn Đặt Lịch' },
  hero: {
    heading: { en: 'How to Book', vi: 'Hướng Dẫn Đặt Lịch' },
    subheading: {
      en: 'Simple steps to schedule your appointment.',
      vi: 'Các bước đơn giản để đặt hẹn.',
    },
  },
  content: {
    en: createRoot([
      createHeading('Booking Process', 'h2'),
      createList([
        'Select your service.',
        'Choose a date and time.',
        'Provide your contact details.',
        'Confirm your booking.',
      ], 'ol'),
    ]),
    vi: createRoot([
      createHeading('Quy Trình Đặt Lịch', 'h2'),
      createList([
        'Chọn dịch vụ mong muốn.',
        'Chọn ngày và giờ phù hợp.',
        'Cung cấp thông tin liên hệ.',
        'Xác nhận đặt lịch.',
      ], 'ol'),
    ]),
  },
};

const SERVICES_SEARCH_DATA = {
  slug: 'services-search',
  title: { en: 'Search Services', vi: 'Tìm Kiếm Dịch Vụ' },
};

const REVIEWS_DATA = {
  slug: 'reviews',
  title: { en: 'Reviews', vi: 'Đánh Giá' },
  hero: {
    heading: { en: 'Customer Reviews', vi: 'Đánh Giá Khách Hàng' },
    subheading: {
      en: 'See what our customers say about us.',
      vi: 'Xem khách hàng nói gì về chúng tôi.',
    },
  },
};

const PROMOTIONS_DATA = {
  slug: 'promotions',
  title: { en: 'Promotions', vi: 'Khuyến Mãi' },
  hero: {
    heading: { en: 'Special Offers', vi: 'Ưu Đãi Đặc Biệt' },
    subheading: {
      en: 'Exclusive deals just for you.',
      vi: 'Những ưu đãi độc quyền dành riêng cho bạn.',
    },
  },
  terms: {
    en: createRoot([createParagraph('Terms and conditions apply to all promotions.')]),
    vi: createRoot([createParagraph('Áp dụng điều khoản và điều kiện cho tất cả các chương trình khuyến mãi.')]),
  },
};

const PACKAGES_DATA = {
  slug: 'packages',
  title: { en: 'Packages', vi: 'Gói Dịch Vụ' },
  hero: {
    heading: { en: 'Treatment Packages', vi: 'Gói Liệu Trình' },
    subheading: {
      en: 'Save more with our curated packages.',
      vi: 'Tiết kiệm hơn với các gói liệu trình được thiết kế riêng.',
    },
  },
};

const BEAUTY_JOURNEYS_DATA = {
  slug: 'beauty-journeys',
  title: { en: 'Beauty Journeys', vi: 'Hành Trình Làm Đẹp' },
  hero: {
    heading: { en: 'Beauty Journeys', vi: 'Hành Trình Làm Đẹp' },
    subheading: {
      en: 'Inspiring transformations from our clients.',
      vi: 'Những màn lột xác đầy cảm hứng từ khách hàng của chúng tôi.',
    },
  },
};

const LEGAL_PAGES = [
  {
    slug: 'privacy-policy',
    title: { en: 'Privacy Policy', vi: 'Chính Sách Bảo Mật' },
    hero: {
      heading: { en: 'Privacy Policy', vi: 'Chính Sách Bảo Mật' },
      subheading: {
        en: 'How we protect your personal information.',
        vi: 'Cam kết bảo vệ thông tin cá nhân của quý khách theo tiêu chuẩn cao nhất.',
      },
    },
    content: {
      en: createRoot([
        createParagraph('When you use IVY Beauty & Spa services, we may collect the following types of information:'),
        createHeading('1. Information We Collect', 'h3'),
        createList([
          'Personal Information: Name, phone number, email, date of birth.',
          'Health & Treatment Info: Dermatology history, allergies, health issues.',
          'Transaction Info: Booking history, purchase history.',
        ]),
        createHeading('2. How We Use Information', 'h3'),
        createList([
          'Provide services and consultation.',
          'Customer care and follow-up.',
          'Improve service quality.',
          'Marketing (with consent).',
          'Legal compliance.',
        ]),
      ]),
      vi: createRoot([
        createParagraph('Khi bạn sử dụng dịch vụ của IVY Beauty & Spa, chúng tôi có thể thu thập các loại thông tin sau:'),
        createHeading('1. Thông Tin Chúng Tôi Thu Thập', 'h3'),
        createList([
          'Thông Tin Cá Nhân: Họ tên, số điện thoại, email, ngày sinh.',
          'Thông Tin Sức Khỏe: Lịch sử da liễu, dị ứng, vấn đề sức khỏe.',
          'Thông Tin Giao Dịch: Lịch sử đặt hẹn, mua hàng.',
        ]),
        createHeading('2. Mục Đích Sử Dụng Thông Tin', 'h3'),
        createList([
          'Cung cấp dịch vụ và tư vấn liệu trình.',
          'Chăm sóc khách hàng và nhắc hẹn.',
          'Cải thiện chất lượng dịch vụ.',
          'Marketing (khi được đồng ý).',
          'Tuân thủ pháp luật.',
        ]),
      ]),
    },
  },
  {
    slug: 'terms-of-service',
    title: { en: 'Terms of Service', vi: 'Điều Khoản Sử Dụng' },
    hero: {
      heading: { en: 'Terms of Service', vi: 'Điều Khoản Sử Dụng' },
      subheading: {
        en: 'Rules and regulations for using our services.',
        vi: 'Quy định và điều lệ khi sử dụng dịch vụ của chúng tôi.',
      },
    },
    content: {
      en: createRoot([
        createHeading('1. General Terms', 'h3'),
        createParagraph('By using our services, you agree to these terms.'),
        createHeading('2. Booking Policy', 'h3'),
        createParagraph('Please arrive 10 minutes before your appointment. Cancellations must be made 24 hours in advance.'),
      ]),
      vi: createRoot([
        createHeading('1. Điều Khoản Chung', 'h3'),
        createParagraph('Bằng việc sử dụng dịch vụ, quý khách đồng ý với các điều khoản này.'),
        createHeading('2. Chính Sách Đặt Lịch', 'h3'),
        createParagraph('Vui lòng đến trước 10 phút. Hủy lịch cần báo trước 24 giờ.'),
      ]),
    },
  },
];

async function seedPages() {
  const payload = await getPayloadClient();
  console.log('Seeding Pages...');

  try {
    // Find a media item for hero background
    const { docs: mediaDocs } = await payload.find({
      collection: 'media',
      limit: 1,
    });

    const mediaId = mediaDocs.length > 0 ? mediaDocs[0].id : null;

    if (!mediaId) {
      console.warn('No media found. Skipping hero image assignment.');
    }

    // --- Seed About Page ---
    console.log(`Seeding page: ${ABOUT_DATA.slug}`);
    const aboutLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'hero',
        heading: ABOUT_DATA.hero.heading[locale],
        subheading: ABOUT_DATA.hero.subheading[locale],
        backgroundImage: mediaId,
      },
      {
        blockType: 'aboutIntro',
        heading: ABOUT_DATA.intro.heading[locale],
        introText: ABOUT_DATA.intro.introText[locale],
        pillars: ABOUT_DATA.intro.pillars.map((p) => ({
          title: p.title[locale],
          description: p.description[locale],
          icon: p.icon,
        })),
      },
      {
        blockType: 'timeline',
        heading: ABOUT_DATA.timeline.heading[locale],
        items: ABOUT_DATA.timeline.items.map((i) => ({
          year: i.year,
          title: i.title[locale],
          description: i.description[locale],
        })),
      },
    ];

    await upsertPage(payload, ABOUT_DATA.slug, ABOUT_DATA.title, aboutLayout);

    // --- Seed Contact Page ---
    console.log(`Seeding page: ${CONTACT_DATA.slug}`);
    const contactLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'contactHero',
        heading: CONTACT_DATA.hero.heading[locale],
        subheading: CONTACT_DATA.hero.subheading[locale],
        contactInfo: {
          phone: CONTACT_DATA.hero.contactInfo.phone,
          email: CONTACT_DATA.hero.contactInfo.email,
          address: CONTACT_DATA.hero.contactInfo.address[locale],
          hours: CONTACT_DATA.hero.contactInfo.hours[locale],
        },
      },
      {
        blockType: 'contactLocations',
        heading: CONTACT_DATA.locations.heading[locale],
      },
    ];

    await upsertPage(payload, CONTACT_DATA.slug, CONTACT_DATA.title, contactLayout);

    // --- Seed Home Page ---
    console.log(`Seeding page: ${HOME_DATA.slug}`);
    const homeLayout = (locale: 'en' | 'vi') => [
      { blockType: 'heroSlider' },
      { blockType: 'whyChooseUs' },
      { blockType: 'about' },
      { blockType: 'bestSeller' },
      { blockType: 'featured-packages' },
      { blockType: 'serviceMatrix' },
      { blockType: 'certificates' },
      { blockType: 'testimonials' },
      { blockType: 'faq' },
      { blockType: 'socialProof' },
      { blockType: 'gallery' },
      { blockType: 'blogPreview' },
      { 
        blockType: 'cta',
        heading: locale === 'vi' ? 'Bạn Đã Sẵn Sàng?' : 'Ready to Book?',
        buttonText: locale === 'vi' ? 'Đặt Lịch Ngay' : 'Book Now',
        buttonLink: '/booking',
      },
    ];
    await upsertPage(payload, HOME_DATA.slug, HOME_DATA.title, homeLayout);

    // --- Seed Products Page ---
    console.log(`Seeding page: ${PRODUCTS_DATA.slug}`);
    const productsLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'hero',
        heading: PRODUCTS_DATA.hero.heading[locale],
        subheading: PRODUCTS_DATA.hero.subheading[locale],
        backgroundImage: mediaId,
      },
      { blockType: 'productsList' },
    ];
    await upsertPage(payload, PRODUCTS_DATA.slug, PRODUCTS_DATA.title, productsLayout);

    // --- Seed Services Page ---
    console.log(`Seeding page: ${SERVICES_DATA.slug}`);
    const servicesLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'hero',
        heading: SERVICES_DATA.hero.heading[locale],
        subheading: SERVICES_DATA.hero.subheading[locale],
        backgroundImage: mediaId,
      },
      { blockType: 'serviceMatrix' },
      { blockType: 'process' },
      { blockType: 'whyChooseUs' },
      { blockType: 'testimonials' },
      { 
        blockType: 'cta',
        heading: locale === 'vi' ? 'Bạn Đã Sẵn Sàng?' : 'Ready to Book?',
        buttonText: locale === 'vi' ? 'Đặt Lịch Ngay' : 'Book Now',
        buttonLink: '/booking',
      },
    ];
    await upsertPage(payload, SERVICES_DATA.slug, SERVICES_DATA.title, servicesLayout);

    // --- Seed Gallery Page ---
    console.log(`Seeding page: ${GALLERY_DATA.slug}`);
    const galleryLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'hero',
        heading: GALLERY_DATA.hero.heading[locale],
        subheading: GALLERY_DATA.hero.subheading[locale],
        backgroundImage: mediaId,
      },
      { blockType: 'gallery' },
    ];
    await upsertPage(payload, GALLERY_DATA.slug, GALLERY_DATA.title, galleryLayout);

    // --- Seed FAQ Page ---
    console.log(`Seeding page: ${FAQ_DATA.slug}`);
    const faqLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'hero',
        heading: FAQ_DATA.hero.heading[locale],
        subheading: FAQ_DATA.hero.subheading[locale],
        backgroundImage: mediaId,
      },
      { blockType: 'faq' },
    ];
    await upsertPage(payload, FAQ_DATA.slug, FAQ_DATA.title, faqLayout);

    // --- Seed Pricing Page ---
    console.log(`Seeding page: ${PRICING_DATA.slug}`);
    const pricingLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'hero',
        heading: PRICING_DATA.hero.heading[locale],
        subheading: PRICING_DATA.hero.subheading[locale],
        backgroundImage: mediaId,
      },
      { blockType: 'pricing' },
      { blockType: 'promotions', type: 'active' },
    ];
    await upsertPage(payload, PRICING_DATA.slug, PRICING_DATA.title, pricingLayout);

    // --- Seed Team Page ---
    console.log(`Seeding page: ${TEAM_DATA.slug}`);
    const teamLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'hero',
        heading: TEAM_DATA.hero.heading[locale],
        subheading: TEAM_DATA.hero.subheading[locale],
        backgroundImage: mediaId,
      },
      { blockType: 'team' },
    ];
    await upsertPage(payload, TEAM_DATA.slug, TEAM_DATA.title, teamLayout);

    // --- Seed Booking Guide Page ---
    console.log(`Seeding page: ${BOOKING_GUIDE_DATA.slug}`);
    const bookingGuideLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'hero',
        heading: BOOKING_GUIDE_DATA.hero.heading[locale],
        subheading: BOOKING_GUIDE_DATA.hero.subheading[locale],
        backgroundImage: mediaId,
      },
      {
        blockType: 'content',
        content: BOOKING_GUIDE_DATA.content[locale],
      },
    ];
    await upsertPage(payload, BOOKING_GUIDE_DATA.slug, BOOKING_GUIDE_DATA.title, bookingGuideLayout);

    // --- Seed Services Search Page ---
    console.log(`Seeding page: ${SERVICES_SEARCH_DATA.slug}`);
    const servicesSearchLayout = () => [
      { blockType: 'serviceSearch' },
    ];
    await upsertPage(payload, SERVICES_SEARCH_DATA.slug, SERVICES_SEARCH_DATA.title, servicesSearchLayout);

    // --- Seed Reviews Page ---
    console.log(`Seeding page: ${REVIEWS_DATA.slug}`);
    const reviewsLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'hero',
        heading: REVIEWS_DATA.hero.heading[locale],
        subheading: REVIEWS_DATA.hero.subheading[locale],
        backgroundImage: mediaId,
      },
      { blockType: 'socialProof' },
      { blockType: 'reviewsHub' },
    ];
    await upsertPage(payload, REVIEWS_DATA.slug, REVIEWS_DATA.title, reviewsLayout);

    // --- Seed Promotions Page ---
    console.log(`Seeding page: ${PROMOTIONS_DATA.slug}`);
    const promotionsLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'hero',
        heading: PROMOTIONS_DATA.hero.heading[locale],
        subheading: PROMOTIONS_DATA.hero.subheading[locale],
        backgroundImage: mediaId,
      },
      { blockType: 'promotions', type: 'active' },
      { blockType: 'newsletter' },
      { blockType: 'promotions', type: 'expired' },
      {
        blockType: 'content',
        content: PROMOTIONS_DATA.terms[locale],
      },
    ];
    await upsertPage(payload, PROMOTIONS_DATA.slug, PROMOTIONS_DATA.title, promotionsLayout);

    // --- Seed Packages Page ---
    console.log(`Seeding page: ${PACKAGES_DATA.slug}`);
    const packagesLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'hero',
        heading: PACKAGES_DATA.hero.heading[locale],
        subheading: PACKAGES_DATA.hero.subheading[locale],
        backgroundImage: mediaId,
      },
      { blockType: 'packagesList' },
    ];
    await upsertPage(payload, PACKAGES_DATA.slug, PACKAGES_DATA.title, packagesLayout);

    // --- Seed Beauty Journeys Page ---
    console.log(`Seeding page: ${BEAUTY_JOURNEYS_DATA.slug}`);
    const beautyJourneysLayout = (locale: 'en' | 'vi') => [
      {
        blockType: 'hero',
        heading: BEAUTY_JOURNEYS_DATA.hero.heading[locale],
        subheading: BEAUTY_JOURNEYS_DATA.hero.subheading[locale],
        backgroundImage: mediaId,
      },
      { blockType: 'beautyJourneys' },
    ];
    await upsertPage(payload, BEAUTY_JOURNEYS_DATA.slug, BEAUTY_JOURNEYS_DATA.title, beautyJourneysLayout);

    // --- Seed Legal Pages ---
    for (const page of LEGAL_PAGES) {
      console.log(`Seeding page: ${page.slug}`);
      const legalLayout = (locale: 'en' | 'vi') => [
        {
          blockType: 'hero',
          heading: page.hero.heading[locale],
          subheading: page.hero.subheading[locale],
          backgroundImage: mediaId,
        },
        {
          blockType: 'content',
          content: page.content[locale],
        },
      ];
      await upsertPage(payload, page.slug, page.title, legalLayout);
    }

    console.log('Pages seeded successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding pages:', error);
    process.exit(1);
  }
}

async function upsertPage(payload: any, slug: string, title: any, getLayout: (locale: 'en' | 'vi') => any[]) {
  const existingPages = await payload.find({
    collection: 'pages',
    where: {
      slug: {
        equals: slug,
      },
    },
  });

  if (existingPages.docs.length > 0) {
    console.log(`Updating existing page: ${slug}`);
    const pageId = existingPages.docs[0].id;

    await payload.update({
      collection: 'pages',
      id: pageId,
      data: {
        title: title.en,
        layout: getLayout('en'),
      },
      locale: 'en',
    });

    await payload.update({
      collection: 'pages',
      id: pageId,
      data: {
        title: title.vi,
        layout: getLayout('vi'),
      },
      locale: 'vi',
    });
  } else {
    console.log(`Creating new page: ${slug}`);
    const newPage = await payload.create({
      collection: 'pages',
      data: {
        slug,
        title: title.en,
        layout: getLayout('en'),
      },
      locale: 'en',
    });

    await payload.update({
      collection: 'pages',
      id: newPage.id,
      data: {
        title: title.vi,
        layout: getLayout('vi'),
      },
      locale: 'vi',
    });
  }
}

seedPages();
