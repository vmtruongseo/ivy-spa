
import { getPayloadClient } from '../../lib/payload';

async function seedHomeBlocks() {
  const payload = await getPayloadClient();
  console.log('Seeding Home Page Blocks...');

  // 1. Fetch Media
  const mediaDocs = await payload.find({ collection: 'media', limit: 5 });
  const placeholderImage = mediaDocs.docs[0]?.id;
  const secondaryImage = mediaDocs.docs[1]?.id || placeholderImage;

  if (!placeholderImage) {
    console.warn('No media found! Some blocks will miss images.');
  }

  // 2. Fetch Relationships
  const services = await payload.find({ collection: 'services', limit: 6 });
  const categories = await payload.find({ collection: 'categories', limit: 12, sort: 'order' });
  const reviews = await payload.find({ collection: 'reviews', limit: 5, sort: '-createdAt' });
  const posts = await payload.find({ collection: 'posts', limit: 3, sort: '-publishedDate' });
  const packages = await payload.find({ collection: 'packages', limit: 3 });

  const data = { placeholderImage, secondaryImage, services, categories, reviews, posts, packages };

  function getBlocks(locale: 'vi' | 'en') {
    return [
      // 1. Hero Slider
      {
        blockType: 'heroSlider',
        slides: [
          {
            type: 'image',
            image: placeholderImage,
            title: locale === 'vi' ? 'Vẻ Đẹp Vượt Thời Gian' : 'Timeless Beauty',
            highlightText: locale === 'vi' ? 'Timeless Beauty' : 'Timeless Beauty',
            description: locale === 'vi' 
              ? 'Trải nghiệm dịch vụ chăm sóc sắc đẹp đẳng cấp 5 sao tại IVY Beauty & Spa. Nơi vẻ đẹp tự nhiên của bạn được tôn vinh.'
              : 'Experience 5-star beauty care at IVY Beauty & Spa. Where your natural beauty is celebrated.',
            ctaText: locale === 'vi' ? 'Đặt Lịch Ngay' : 'Book Now',
            ctaLink: '/booking',
          },
          {
            type: 'image',
            image: secondaryImage,
            title: locale === 'vi' ? 'Công Nghệ Tiên Tiến' : 'Advanced Technology',
            highlightText: locale === 'vi' ? 'Advanced Tech' : 'Advanced Tech',
            description: locale === 'vi'
              ? 'Sở hữu làn da căng bóng, mịn màng với các liệu trình công nghệ cao độc quyền từ Hàn Quốc và Châu Âu.'
              : 'Achieve glowing, smooth skin with exclusive high-tech treatments from Korea and Europe.',
            ctaText: locale === 'vi' ? 'Xem Dịch Vụ' : 'View Services',
            ctaLink: '/services',
          }
        ]
      },
      // 2. Social Proof
      {
        blockType: 'socialProof',
        stats: [
          { value: '5000+', label: locale === 'vi' ? 'Khách Hàng Hài Lòng' : 'Happy Customers', icon: 'users' },
          { value: '4.9/5', label: locale === 'vi' ? 'Đánh Giá Trung Bình' : 'Average Rating', icon: 'star' },
          { value: '15+', label: locale === 'vi' ? 'Giải Thưởng Uy Tín' : 'Awards Won', icon: 'award' },
          { value: '10', label: locale === 'vi' ? 'Năm Kinh Nghiệm' : 'Years Experience', icon: 'calendar' },
        ]
      },
      // 3. About Section
      {
        blockType: 'about',
        badge: locale === 'vi' ? 'Về Chúng Tôi' : 'About Us',
        title: locale === 'vi' ? 'Nâng Tầm Vẻ Đẹp Tự Nhiên' : 'Elevating Natural Beauty',
        subtitle: locale === 'vi' ? 'Hành trình 10 năm kiến tạo vẻ đẹp Việt' : '10 years of creating Vietnamese beauty',
        description1: locale === 'vi'
          ? 'Tại IVY Beauty & Spa, chúng tôi tin rằng vẻ đẹp đích thực đến từ sự khỏe mạnh bên trong và rạng rỡ bên ngoài. Mỗi liệu trình đều được thiết kế cá nhân hóa để đánh thức vẻ đẹp tiềm ẩn của bạn.'
          : 'At IVY Beauty & Spa, we believe true beauty comes from inner health and outer radiance. Each treatment is personalized to awaken your hidden beauty.',
        description2: locale === 'vi'
          ? 'Với đội ngũ chuyên gia hàng đầu và công nghệ tiên tiến, chúng tôi cam kết mang lại hiệu quả vượt trội và an toàn tuyệt đối.'
          : 'With top experts and advanced technology, we commit to superior results and absolute safety.',
        stats: [
          { value: '10+', label: locale === 'vi' ? 'Năm Kinh Nghiệm' : 'Years Experience' },
          { value: '5000+', label: locale === 'vi' ? 'Khách Hàng' : 'Customers' },
          { value: '98%', label: locale === 'vi' ? 'Hài Lòng' : 'Satisfaction' },
        ],
        image: placeholderImage,
      },
      // 4. Service Matrix
      {
        blockType: 'serviceMatrix',
        heading: locale === 'vi' ? 'Danh Mục Dịch Vụ' : 'Service Categories',
        subheading: locale === 'vi' ? 'Khám phá các giải pháp làm đẹp toàn diện' : 'Discover comprehensive beauty solutions',
        categories: categories.docs.map(c => ({ relationTo: 'categories', value: c.id })),
      },
      // 5. Best Seller
      {
        blockType: 'bestSeller',
        heading: locale === 'vi' ? 'Dịch Vụ Nổi Bật' : 'Best Sellers',
        subheading: locale === 'vi' ? 'Được khách hàng yêu thích nhất tại IVY' : 'Most loved by customers at IVY',
        services: services.docs.map(s => ({ relationTo: 'services', value: s.id })),
      },
      // 6. Why Choose Us
      {
        blockType: 'whyChooseUs',
        heading: locale === 'vi' ? 'Tại Sao Chọn IVY Beauty & Spa?' : 'Why Choose IVY Beauty & Spa?',
        features: [
          { 
            title: locale === 'vi' ? 'Đội Ngũ Chuyên Gia' : 'Expert Team', 
            description: locale === 'vi' ? 'Bác sĩ da liễu và kỹ thuật viên giàu kinh nghiệm.' : 'Experienced dermatologists and technicians.', 
            icon: 'users' 
          },
          { 
            title: locale === 'vi' ? 'Công Nghệ Hiện Đại' : 'Modern Technology', 
            description: locale === 'vi' ? 'Trang thiết bị nhập khẩu chính hãng từ Châu Âu.' : 'Equipment imported directly from Europe.', 
            icon: 'sparkles' 
          },
          { 
            title: locale === 'vi' ? 'Sản Phẩm Chính Hãng' : 'Authentic Products', 
            description: locale === 'vi' ? 'Cam kết sử dụng dược mỹ phẩm cao cấp.' : 'Committed to using premium cosmeceuticals.', 
            icon: 'shieldCheck' 
          },
          { 
            title: locale === 'vi' ? 'Không Gian Thư Giãn' : 'Relaxing Space', 
            description: locale === 'vi' ? 'Thiết kế sang trọng, mang lại sự bình yên.' : 'Luxurious design, bringing peace.', 
            icon: 'award' 
          },
        ]
      },
      // 7. Featured Packages
      {
        blockType: 'featured-packages',
        title: locale === 'vi' ? 'Gói Liệu Trình Độc Quyền' : 'Exclusive Packages',
        subtitle: locale === 'vi' ? 'Tiết kiệm đến 30% khi đăng ký trọn gói.' : 'Save up to 30% when booking full packages.',
        packages: packages.docs.map(p => p.id),
      },
      // 8. Testimonials
      {
        blockType: 'testimonials',
        heading: locale === 'vi' ? 'Khách Hàng Nói Gì' : 'What Customers Say',
        subheading: locale === 'vi' ? 'Hơn 5000+ khách hàng hài lòng' : 'Over 5000+ happy customers',
        limit: 10,
      },
      // 9. Certificates
      {
        blockType: 'certificates',
        heading: locale === 'vi' ? 'Chứng Nhận & Giải Thưởng' : 'Certificates & Awards',
        images: mediaDocs.docs.slice(0, 4).map(m => ({ image: m.id, caption: locale === 'vi' ? (m.alt || 'Chứng nhận') : (m.alt || 'Certificate') })),
      },
      // 10. Blog Preview
      {
        blockType: 'blogPreview',
        heading: locale === 'vi' ? 'Kiến Thức Làm Đẹp' : 'Beauty Knowledge',
        subheading: locale === 'vi' ? 'Cập nhật xu hướng mới nhất' : 'Update latest trends',
        limit: 3,
      },
      // 11. FAQ
      {
        blockType: 'faq',
        heading: locale === 'vi' ? 'Câu Hỏi Thường Gặp' : 'FAQ',
        subheading: locale === 'vi' ? 'Giải đáp thắc mắc của bạn' : 'Answering your questions',
        questions: [
          { 
            question: locale === 'vi' ? 'Dịch vụ nào phù hợp với da mụn?' : 'Which service is good for acne?', 
            answer: locale === 'vi' ? 'Chúng tôi có liệu trình Acne Clear chuyên sâu...' : 'We have specialized Acne Clear treatment...' 
          },
          { 
            question: locale === 'vi' ? 'Tôi có cần đặt lịch trước không?' : 'Do I need to book in advance?', 
            answer: locale === 'vi' ? 'Để đảm bảo phục vụ tốt nhất, bạn nên đặt lịch trước.' : 'To ensure best service, please book in advance.' 
          },
        ]
      },
      // 12. Gallery
      {
        blockType: 'gallery',
        heading: locale === 'vi' ? 'Thư Viện Hình Ảnh' : 'Image Gallery',
        images: mediaDocs.docs.slice(0, 4).map(m => ({ image: m.id, caption: locale === 'vi' ? (m.alt || 'Hình ảnh') : (m.alt || 'Image') })),
      },
      // 13. CTA
      {
        blockType: 'cta',
        heading: locale === 'vi' ? 'Trải Nghiệm Dịch Vụ Đẳng Cấp' : 'Experience Premium Service',
        subheading: locale === 'vi' ? 'Đặt lịch hôm nay để nhận tư vấn miễn phí' : 'Book today for free consultation',
        buttonText: locale === 'vi' ? 'Đặt Lịch Ngay' : 'Book Now',
        buttonLink: '/booking',
        backgroundImage: placeholderImage,
      },
    ];
  }

  // 4. Update Home Page
  const homePage = await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } } });

  let homeId;
  if (homePage.totalDocs > 0) {
    homeId = homePage.docs[0].id;
  } else {
    const newPage = await payload.create({
      collection: 'pages',
      data: {
        title: 'Home',
        slug: 'home',
      },
    });
    homeId = newPage.id;
  }

  // Update VI
  console.log('Updating VI locale...');
  await payload.update({
    collection: 'pages',
    id: homeId,
    locale: 'vi',
    data: {
      title: 'Trang Chủ',
      layout: getBlocks('vi') as any,
    },
  });

  // Update EN
  console.log('Updating EN locale...');
  await payload.update({
    collection: 'pages',
    id: homeId,
    locale: 'en',
    data: {
      title: 'Home',
      layout: getBlocks('en') as any,
    },
  });

  console.log('Successfully updated Home page with blocks for both locales.');
  process.exit(0);
}

seedHomeBlocks();
