const fs = require('fs');
const path = require('path');

// Read services.json
const servicesPath = path.join(__dirname, '../assets/data/services.json');
const servicesData = JSON.parse(fs.readFileSync(servicesPath, 'utf8'));

// CSV Header
const csvHeaders = [
  'Page ID',
  'Page Type',
  'Category',
  'URL Path (VI)',
  'URL Path (EN)',
  'Service Slug',
  'Page Title (VI)',
  'Page Title (EN)',
  'Meta Title (VI)',
  'Meta Title (EN)',
  'Meta Description (VI)',
  'Meta Description (EN)',
  'Duration (mins)',
  'Price ($)',
  'Sessions',
  'Warranty',
  'Content Sections',
  'Status',
  'Priority',
  'Assigned To',
  'Notes'
].join(',');

const rows = [csvHeaders];

// Add main pages
const mainPages = [
  ['MAIN-01', 'Main', '-', '/', '/en/', '-', 'Trang chủ', 'Homepage', 'IVY BEAUTY & SPA - Medical Spa & Thẩm mỹ viện Chuẩn Canada', 'IVY BEAUTY & SPA - Medical Spa & Beauty Clinic', 'Trải nghiệm dịch vụ spa y tế và thẩm mỹ viện hàng đầu theo tiêu chuẩn Health Canada', 'Experience premier medical spa and beauty services following Health Canada standards', '-', '-', '-', '-', 'Hero Banner; Service Matrix; Certificates; Reviews; FAQ; CTA', 'Not Started', 'Critical', '', ''],
  ['MAIN-02', 'Main', '-', '/about/', '/en/about/', '-', 'Về IVY BEAUTY & SPA', 'About IVY BEAUTY & SPA', 'Về IVY BEAUTY & SPA - Thương hiệu & Đội ngũ chuyên gia', 'About IVY BEAUTY & SPA - Brand & Expert Team', 'Tìm hiểu về IVY BEAUTY & SPA, đội ngũ chuyên gia, cơ sở vật chất và các giải thưởng uy tín', 'Learn about our brand, expert team, facilities and prestigious awards', '-', '-', '-', '-', 'Brand Story; Team; Facilities; Awards; Contact Form', 'Not Started', 'Critical', '', ''],
  ['MAIN-03', 'Main', '-', '/services/', '/en/services/', '-', 'Dịch vụ', 'Services', 'Tất cả Dịch vụ Thẩm mỹ & Spa tại IVY BEAUTY & SPA', 'All Beauty & Spa Services at IVY BEAUTY & SPA', 'Khám phá 90+ dịch vụ chăm sóc da, cơ thể, phun xăm và thư giãn chuyên nghiệp', 'Discover 90+ professional skincare, body care, PMU and relaxation services', '-', '-', '-', '-', 'Service Matrix; Category Filters; Search', 'Not Started', 'Critical', '', ''],
  ['MAIN-04', 'Main', '-', '/reviews/', '/en/reviews/', '-', 'Khách Hàng Đánh Giá ', 'Customer Reviews', 'Review Khách hàng - IVY BEAUTY & SPA', 'Customer Reviews - IVY BEAUTY & SPA', 'Xem đánh giá thực tế từ khách hàng về các dịch vụ của chúng tôi', 'See real customer reviews about our services', '-', '-', '-', '-', 'Review Categories; Facebook/Google Integration; Before/After Gallery', 'Not Started', 'High', '', ''],
  ['MAIN-05', 'Main', '-', '/blog/', '/en/blog/', '-', 'Tin tức & Blog', 'News & Blog', 'Blog & Tin tức - Kiến thức làm đẹp từ IVY BEAUTY & SPA', 'Blog & News - Beauty Knowledge from IVY BEAUTY & SPA', 'Cập nhật tin tức, khuyến mãi và kiến thức làm đẹp chuyên sâu', 'Updates on news, promotions and in-depth beauty knowledge', '-', '-', '-', '-', 'Blog Listing; Category Filter; Search', 'Not Started', 'Medium', '', ''],
  ['MAIN-06', 'Main', '-', '/videos/', '/en/videos/', '-', 'Video Hub', 'Video Hub', 'Video Hub - IVY BEAUTY & SPA', 'Video Hub - IVY BEAUTY & SPA', 'Xem các video về công nghệ, đánh giá của khách hàng và tham quan cơ sở vật chất', 'Watch videos about technology, customer reviews and facility tours', '-', '-', '-', '-', 'Video Categories; Video Player; Thumbnail Grid', 'Not Started', 'Medium', '', ''],
  ['MAIN-07', 'Main', '-', '/contact/', '/en/contact/', '-', 'Liên hệ / Đặt lịch', 'Contact / Booking', 'Liên hệ & Đặt lịch hẹn tại IVY BEAUTY & SPA', 'Contact & Book Appointment at IVY BEAUTY & SPA', 'Liên hệ với chúng tôi hoặc đặt lịch hẹn trực tuyến một cách nhanh chóng và dễ dàng', 'Contact us or book your appointment online quickly and easily', '-', '-', '-', '-', 'Contact Form; Hotline; Google Maps; Booking Modal', 'Not Started', 'Critical', '', '']
];

mainPages.forEach(page => {
  rows.push('"' + page.join('","') + '"');
});

// Add service pages
let serviceCounter = 1;
servicesData.services.forEach(service => {
  const category = servicesData.categories.find(c => c.id === service.categoryId);
  if (!category) return;

  const pageId = `SVC-${String(serviceCounter).padStart(3, '0')}`;
  const urlPathVi = `/services/${service.slug}/`;
  const urlPathEn = `/en/services/${service.slug}/`;
  const duration = service.duration || '-';
  const price = service.price || '-';
  const sessions = service.sessions || '-';
  const warranty = service.warranty || '-';
  
  const metaTitleVi = `${service.name.vi} - ${category.name.vi} | IVY BEAUTY & SPA`;
  const metaTitleEn = `${service.name.en} - ${category.name.en} | IVY BEAUTY & SPA`;
  
  const metaDescVi = service.description?.vi?.substring(0, 150) + '...' || 'Liệu trình chăm sóc da chuyên nghiệp tại IVY BEAUTY & SPA';
  const metaDescEn = service.description?.en?.substring(0, 150) + '...' || 'Professional skincare treatment at IVY BEAUTY & SPA';

  const contentSections = 'Service Hero; Overview; Benefits; Process; Technology; Pricing; Before/After; Reviews; Related Services; Booking CTA';
  const status = (service.description && service.benefits) ? 'In Progress' : 'Not Started';
  const priority = service.isFeatured ? 'Critical' : 'High';

  const row = [
    pageId,
    'Service Detail',
    category.name.en,
    urlPathVi,
    urlPathEn,
    service.slug,
    service.name.vi,
    service.name.en,
    metaTitleVi,
    metaTitleEn,
    metaDescVi.replace(/"/g, '""'),
    metaDescEn.replace(/"/g, '""'),
    duration,
    price,
    sessions,
    warranty,
    contentSections,
    status,
    priority,
    '',
    service.isFree ? 'Free service' : ''
  ];

  rows.push('"' + row.join('","') + '"');
  serviceCounter++;
});

// Write CSV
const outputPath = path.join(__dirname, '../docs/pages-content-plan-complete.csv');
fs.writeFileSync(outputPath, rows.join('\n'), 'utf8');

console.log('✅ Generated complete pages content plan CSV');
console.log(`📁 File: ${outputPath}`);
console.log(`📊 Total pages: ${rows.length - 1} (${mainPages.length} main + ${serviceCounter - 1} services)`);
console.log('\n📋 Summary by Category:');

// Count by category
const categoryCounts = {};
servicesData.services.forEach(service => {
  const category = servicesData.categories.find(c => c.id === service.categoryId);
  if (category) {
    const catName = category.name.en;
    categoryCounts[catName] = (categoryCounts[catName] || 0) + 1;
  }
});

Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]).forEach(([cat, count]) => {
  console.log(`  ${cat.padEnd(40)} ${count} pages`);
});
