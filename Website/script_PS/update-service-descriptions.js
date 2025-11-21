const fs = require('fs');
const path = require('path');

// Read services.json
const servicesPath = path.join(__dirname, 'assets/data/services.json');
const servicesData = JSON.parse(fs.readFileSync(servicesPath, 'utf8'));

// Service descriptions mapping (using actual slugs from services.json)
const serviceDescriptions = {
  // BODY TREATMENTS - Match exact slugs
  'tam-trang': {
    name: {
      vi: 'Tẩy Tế Bào Chết & Làm Sáng Toàn Thân',
      en: 'Full Body Whitening Scrub'
    },
    description: {
      vi: 'Liệu trình sử dụng hỗn hợp tẩy tế bào chết từ đường, muối khoáng và tinh dầu thiên nhiên, giúp loại bỏ lớp sừng và tế bào chết trên bề mặt da. Kết hợp massage kích thích tuần hoàn và tái tạo tế bào, mang lại làn da mịn màng, tươi sáng, đều màu và giúp ngăn ngừa mụn cơ thể.',
      en: 'Treatment using sugar, mineral salt and natural essential oils to remove dead skin cells. Combined with circulation-boosting massage for smooth, bright, even-toned skin that prevents body acne.'
    },
    duration: 120,
    price: 667,
    sessions: '3 sessions',
    benefits: [
      {
        icon: 'auto_fix_high',
        title: { vi: 'Tẩy tế bào chết', en: 'Deep Exfoliation' },
        description: { vi: 'Loại bỏ lớp sừng, da chết', en: 'Removes dead skin cells' }
      },
      {
        icon: 'wb_sunny',
        title: { vi: 'Làm sáng da', en: 'Skin Brightening' },
        description: { vi: 'Da đều màu, tươi sáng', en: 'Even, radiant skin tone' }
      },
      {
        icon: 'spa',
        title: { vi: 'Mịn màng', en: 'Silky Smooth' },
        description: { vi: 'Da mềm mại, không khô ráp', en: 'Soft, hydrated skin' }
      }
    ]
  },

  'giam-mo': {
    name: {
      vi: 'Giảm Mỡ & Săn Cơ Vùng Bụng',
      en: 'Belly Contouring'
    },
    description: {
      vi: 'Liệu trình kết hợp kỹ thuật massage thủ công chuyên sâu cùng thiết bị tạo hình cơ thể hiện đại, giúp tác động trực tiếp vào lớp mỡ dưới da, hỗ trợ phân giải mỡ thừa và săn chắc vùng bụng một cách an toàn, hiệu quả.',
      en: 'Treatment combining expert manual massage with modern body contouring devices to directly target subcutaneous fat, helping break down excess fat and firm the belly area safely and effectively.'
    },
    duration: 90,
    price: 160,
    benefits: [
      {
        icon: 'fitness_center',
        title: { vi: 'Giảm mỡ bụng', en: 'Fat Reduction' },
        description: { vi: 'Phân giải mỡ thừa', en: 'Breaks down excess fat' }
      },
      {
        icon: 'straighten',
        title: { vi: 'Săn chắc', en: 'Firming' },
        description: { vi: 'Tạo hình vùng bụng', en: 'Contours belly area' }
      },
      {
        icon: 'spa',
        title: { vi: 'An toàn', en: 'Safe & Effective' },
        description: { vi: 'Không xâm lấn', en: 'Non-invasive' }
      }
    ]
  },

  // PMU SERVICES
  'phun-may-6d': {
    name: {
      vi: 'Phun Mày Ombre Shading',
      en: 'Ombre Shading Brows'
    },
    description: {
      vi: 'Kỹ thuật điêu khắc mày Ombre mang lại dáng mày mềm mại, tự nhiên với hiệu ứng chuyển màu nhẹ nhàng từ đậm đến nhạt. Phù hợp cho những ai muốn sở hữu hàng chân mày thanh thoát, sang trọng và vẫn giữ nét tự nhiên của khuôn mặt.',
      en: 'Ombre brow technique creates soft, natural brows with gentle gradient effect from dark to light. Perfect for those wanting elegant, sophisticated brows that maintain natural facial features.'
    },
    duration: 120,
    price: 500,
    warranty: '2 sessions included',
    benefits: [
      {
        icon: 'palette',
        title: { vi: 'Hiệu ứng tự nhiên', en: 'Natural Effect' },
        description: { vi: 'Chuyển màu gradient mềm mại', en: 'Soft gradient transition' }
      },
      {
        icon: 'schedule',
        title: { vi: 'Bền lâu', en: 'Long-lasting' },
        description: { vi: 'Duy trì 1-3 năm', en: 'Lasts 1-3 years' }
      },
      {
        icon: 'verified',
        title: { vi: 'An toàn', en: 'Safe' },
        description: { vi: 'Mực hữu cơ chuẩn y khoa', en: 'Medical-grade organic ink' }
      }
    ]
  },

  'phun-moi-collagen': {
    name: {
      vi: 'Phun Môi Collagen',
      en: 'Collagen Lip Tattoo'
    },
    description: {
      vi: 'Giúp tăng sắc hồng tự nhiên, cải thiện viền môi và tạo hiệu ứng môi căng mọng, mềm mịn. Sử dụng màu mực hữu cơ an toàn, không sạm thâm – cho làn môi hồng hào, tươi tắn và quyến rũ mỗi ngày mà không cần son.',
      en: 'Enhances natural pink tone, improves lip line and creates plump, soft lip effect. Using safe organic ink that won\'t darken - for rosy, fresh and attractive lips daily without lipstick.'
    },
    duration: 120,
    price: 450,
    warranty: '2 sessions included'
  },

  'phun-mi-digital': {
    name: {
      vi: 'Phun Mí Digital',
      en: 'Digital Eyeliner'
    },
    description: {
      vi: 'Kỹ thuật phun mí tinh tế giúp định hình đôi mắt rõ nét và sâu hơn, tạo hiệu ứng mắt to, sắc sảo nhưng vẫn tự nhiên. Phù hợp với mọi dáng mắt, đặc biệt giúp làm nổi bật ánh nhìn mà không cần kẻ mắt hàng ngày.',
      en: 'Delicate digital eyeliner technique defines eyes more clearly and deeply, creating bigger, sharper yet natural-looking eyes. Suitable for all eye shapes, highlights your gaze without daily eyeliner.'
    },
    duration: 90,
    price: 400,
    warranty: '2 sessions included'
  },

  // LASH SERVICES
  'noi-mi-5d': {
    name: {
      vi: 'Nối Mi Mega Volume - Full Set',
      en: 'Mega Volume Lash Extensions - Full Set'
    },
    description: {
      vi: 'Kỹ thuật nối mi Mega Volume giúp tạo hiệu ứng mi dày, cong và đậm nét vượt trội. Phù hợp cho khách hàng yêu thích phong cách ấn tượng, quyến rũ và nổi bật trên sân khấu hoặc sự kiện.',
      en: 'Mega Volume technique creates exceptionally thick, curled and dramatic lashes. Perfect for clients who love impressive, glamorous style that stands out on stage or at events.'
    },
    duration: 180,
    price: 150
  },

  'noi-mi-volume': {
    name: {
      vi: 'Nối Mi Volume - Full Set',
      en: 'Volume Lash Extensions - Full Set'
    },
    description: {
      vi: 'Tạo hàng mi dày vừa phải, tơi nhẹ và mềm mại, giúp ánh nhìn sâu và cuốn hút mà vẫn tự nhiên.',
      en: 'Creates moderately thick, fluffy and soft lashes for deep, attractive yet natural gaze.'
    },
    duration: 150,
    price: 120
  },

  'noi-mi-classic': {
    name: {
      vi: 'Nối Mi Classic - Full Set',
      en: 'Classic Lash Extensions - Full Set'
    },
    description: {
      vi: 'Phong cách Classic – mỗi sợi mi giả nối vào một sợi mi thật, mang lại vẻ đẹp tự nhiên, thanh lịch và tinh tế. Phù hợp cho khách hàng thích phong cách nhẹ nhàng, dễ chăm sóc hàng ngày.',
      en: 'Classic style - one extension per natural lash for natural, elegant and refined beauty. Perfect for clients preferring gentle style with easy daily care.'
    },
    duration: 120,
    price: 100
  },

  'nhuom-mi': {
    name: {
      vi: 'Nhuộm Mi',
      en: 'Lash Tint'
    },
    description: {
      vi: 'Giúp làm đậm màu sợi mi thật, tạo cảm giác dày và rõ nét hơn mà không cần chuốt mascara.',
      en: 'Darkens natural lashes for thicker, more defined look without mascara.'
    },
    duration: 30,
    price: 40
  },

  'duong-mi': {
    name: {
      vi: 'Uốn Mi Tự Nhiên (Lash Lift)',
      en: 'Lash Lift'
    },
    description: {
      vi: 'Kỹ thuật uốn cong mi tự nhiên giúp hàng mi cong nhẹ, mở rộng ánh nhìn và tôn nét mềm mại của đôi mắt. Phù hợp với những ai không muốn nối mi nhưng vẫn muốn ánh nhìn tươi sáng và cuốn hút.',
      en: 'Natural lash curling technique gently curls lashes, opens up gaze and enhances soft eye features. Perfect for those who prefer not to get extensions but want bright, attractive eyes.'
    },
    duration: 50,
    price: 60
  }
};

console.log('Updating services.json with detailed descriptions...');
console.log('───────────────────────────────────────────────────');

let updatedCount = 0;

// Update services
servicesData.services.forEach(service => {
  const updateData = serviceDescriptions[service.slug];
  
  if (updateData) {
    // Update description
    if (updateData.description) {
      service.description = updateData.description;
    }
    
    // Update name if provided
    if (updateData.name) {
      service.name = updateData.name;
    }
    
    // Update duration
    if (updateData.duration) {
      service.duration = updateData.duration;
    }
    
    // Update price
    if (updateData.price !== undefined) {
      service.price = updateData.price;
    }
    
    // Add benefits
    if (updateData.benefits) {
      service.benefits = updateData.benefits;
    }
    
    // Add sessions info
    if (updateData.sessions) {
      service.sessions = updateData.sessions;
    }
    
    // Add warranty info
    if (updateData.warranty) {
      service.warranty = updateData.warranty;
    }
    
    // Add featured flag
    if (updateData.isFeatured) {
      service.isFeatured = updateData.isFeatured;
    }
    
    updatedCount++;
    console.log(`✅ Updated: ${service.slug}`);
  }
});

console.log('───────────────────────────────────────────────────');
console.log(`\n📊 Summary:`);
console.log(`  ✅ Updated:   ${updatedCount} services`);
console.log(`  📁 Total:     ${servicesData.services.length} services`);

// Write back to file
fs.writeFileSync(servicesPath, JSON.stringify(servicesData, null, 2), 'utf8');
console.log(`\n✅ Successfully updated ${servicesPath}`);
