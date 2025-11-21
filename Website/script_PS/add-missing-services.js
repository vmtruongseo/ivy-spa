const fs = require('fs');
const path = require('path');

// Read current services.json
const servicesPath = path.join(__dirname, 'assets/data/services.json');
const servicesData = JSON.parse(fs.readFileSync(servicesPath, 'utf8'));

// Missing services with Vietnamese and English names
const missingServices = [
  // Body Care Category
  { slug: 'body-care', categoryId: 'body', nameVi: 'Chăm Sóc Toàn Thân', nameEn: 'Body Care', icon: 'spa' },
  { slug: 'massage-body', categoryId: 'body', nameVi: 'Massage Toàn Thân', nameEn: 'Full Body Massage', icon: 'self_improvement' },
  { slug: 'massage-mat', categoryId: 'body', nameVi: 'Massage Mặt', nameEn: 'Facial Massage', icon: 'face_retouching_natural' },
  { slug: 'massage-thai', categoryId: 'body', nameVi: 'Massage Thái', nameEn: 'Thai Massage', icon: 'fitness_center' },
  { slug: 'tam-trang', categoryId: 'body', nameVi: 'Tắm Trắng', nameEn: 'Skin Whitening Bath', icon: 'water_drop' },
  { slug: 'giam-mo', categoryId: 'body', nameVi: 'Giảm Mỡ', nameEn: 'Fat Reduction', icon: 'monitor_weight' },
  { slug: 'cham-soc-toan-than', categoryId: 'body', nameVi: 'Chăm Sóc Toàn Diện', nameEn: 'Complete Body Care', icon: 'favorite' },
  
  // Facial Care Category
  { slug: 'facial-care', categoryId: 'facial', nameVi: 'Chăm Sóc Da Mặt', nameEn: 'Facial Care', icon: 'face' },
  { slug: 'skin-treatment', categoryId: 'facial', nameVi: 'Điều Trị Da', nameEn: 'Skin Treatment', icon: 'healing' },
  { slug: 'cham-soc-mun', categoryId: 'facial', nameVi: 'Chăm Sóc Mụn', nameEn: 'Acne Care', icon: 'auto_fix_high' },
  { slug: 'cham-soc-lao-hoa', categoryId: 'facial', nameVi: 'Chăm Sóc Lão Hóa', nameEn: 'Anti-Aging Care', icon: 'face_retouching_natural' },
  { slug: 'oxy-led', categoryId: 'facial', nameVi: 'Oxy LED', nameEn: 'Oxy LED Therapy', icon: 'lightbulb' },
  
  // Laser Category
  { slug: 'laser-pico', categoryId: 'laser', nameVi: 'Laser Pico', nameEn: 'Pico Laser', icon: 'flash_on' },
  { slug: 'ipl-sac-to', categoryId: 'laser', nameVi: 'IPL Sạc Tố', nameEn: 'IPL Pigmentation Treatment', icon: 'wb_sunny' },
  { slug: 'triet-long', categoryId: 'laser', nameVi: 'Triệt Lông', nameEn: 'Hair Removal', icon: 'content_cut' },
  { slug: 'xoa-xam-cu', categoryId: 'laser', nameVi: 'Xóa Xăm Cũ', nameEn: 'Tattoo Removal', icon: 'delete_forever' },
  
  // Lash Extensions Category
  { slug: 'lash-extensions', categoryId: 'lashes', nameVi: 'Nối Mi', nameEn: 'Eyelash Extensions', icon: 'visibility' },
  { slug: 'noi-mi-classic', categoryId: 'lashes', nameVi: 'Nối Mi Classic', nameEn: 'Classic Lash Extensions', icon: 'remove_red_eye' },
  { slug: 'noi-mi-volume', categoryId: 'lashes', nameVi: 'Nối Mi Volume', nameEn: 'Volume Lash Extensions', icon: 'visibility' },
  { slug: 'noi-mi-hybrid', categoryId: 'lashes', nameVi: 'Nối Mi Hybrid', nameEn: 'Hybrid Lash Extensions', icon: 'auto_awesome' },
  { slug: 'noi-mi-3d', categoryId: 'lashes', nameVi: 'Nối Mi 3D', nameEn: '3D Lash Extensions', icon: 'view_in_ar' },
  { slug: 'noi-mi-4d', categoryId: 'lashes', nameVi: 'Nối Mi 4D', nameEn: '4D Lash Extensions', icon: 'view_in_ar' },
  { slug: 'noi-mi-5d', categoryId: 'lashes', nameVi: 'Nối Mi 5D', nameEn: '5D Lash Extensions', icon: 'view_in_ar' },
  { slug: 'nhuom-mi', categoryId: 'lashes', nameVi: 'Nhuộm Mi', nameEn: 'Lash Tinting', icon: 'palette' },
  { slug: 'duong-mi', categoryId: 'lashes', nameVi: 'Dưỡng Mi', nameEn: 'Lash Care', icon: 'favorite_border' },
  
  // PMU Category
  { slug: 'phun-may-6d', categoryId: 'pmu', nameVi: 'Phun Mày 6D', nameEn: '6D Microblading', icon: 'brush' },
  { slug: 'phun-may-nano', categoryId: 'pmu', nameVi: 'Phun Mày Nano', nameEn: 'Nano Brows', icon: 'blur_on' },
  { slug: 'phun-mi-digital', categoryId: 'pmu', nameVi: 'Phun Mi Digital', nameEn: 'Digital Eyeliner', icon: 'create' },
  { slug: 'phun-moi-collagen', categoryId: 'pmu', nameVi: 'Phun Môi Collagen', nameEn: 'Collagen Lips', icon: 'water_drop' },
];

console.log('Adding missing services to services.json...');
console.log('─────────────────────────────────────────────');

let addedCount = 0;

missingServices.forEach(service => {
  // Check if already exists
  const exists = servicesData.services.some(s => s.slug === service.slug);
  if (exists) {
    console.log(`⏭️  Skip: ${service.slug} (already exists)`);
    return;
  }

  // Generate unique ID
  const id = service.slug;

  // Create service object
  const newService = {
    id: id,
    categoryId: service.categoryId,
    slug: service.slug,
    name: {
      vi: service.nameVi,
      en: service.nameEn
    },
    image: `/assets/images/services/${service.slug}.jpg`,
    icon: service.icon,
    duration: 60,
    price: 0,
    isFree: false,
    description: {
      vi: `Dịch vụ ${service.nameVi} chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.`,
      en: `Professional ${service.nameEn} service at IVY Beauty & Spa. Details coming soon.`
    },
    highlights: [
      {
        icon: service.icon,
        title: { vi: 'Chuyên nghiệp', en: 'Professional' },
        description: { vi: 'Đội ngũ chuyên gia giàu kinh nghiệm', en: 'Expert team' }
      },
      {
        icon: 'verified',
        title: { vi: 'An toàn', en: 'Safe' },
        description: { vi: 'Quy trình chuẩn y khoa', en: 'Medical standards' }
      },
      {
        icon: 'star',
        title: { vi: 'Chất lượng', en: 'Quality' },
        description: { vi: 'Sản phẩm chính hãng', en: 'Authentic products' }
      }
    ]
  };

  servicesData.services.push(newService);
  addedCount++;
  console.log(`✅ Added: ${service.slug} (${service.nameVi})`);
});

console.log('─────────────────────────────────────────────');
console.log(`\n📊 Summary:`);
console.log(`  ✅ Added:   ${addedCount} services`);
console.log(`  ⏭️  Skipped: ${missingServices.length - addedCount} services`);
console.log(`  📁 Total:   ${servicesData.services.length} services`);

// Write back to file
fs.writeFileSync(servicesPath, JSON.stringify(servicesData, null, 2), 'utf8');
console.log(`\n✅ Successfully updated ${servicesPath}`);
console.log(`\n📝 Next Steps:`);
console.log(`  1. Restart server: npx http-server -p 8001 --cors`);
console.log(`  2. Test pages:    http://localhost:8001/services/<slug>.html`);
console.log(`  3. Enhance content in services.json for each service`);
