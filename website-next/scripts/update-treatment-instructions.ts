import { getPayloadClient } from '../lib/payload';

// Helper to create Lexical content
const createLexicalContent = (text: string) => {
  const paragraphs = text.split('\n').filter(line => line.trim() !== '');
  
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      children: paragraphs.map(line => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text: line,
            version: 1,
          },
        ],
      })),
    },
  };
};

const instructions = [
  // 1. FACIALS & SKINCARE (General)
  {
    title: { en: 'Facial Treatments - Pre & Post Care', vi: 'Chăm Sóc Da Mặt - Trước & Sau Điều Trị' },
    type: 'both', // Will create two entries: Pre and Post
    categories: ['facial', 'anti-aging'],
    pre: {
      description: { en: 'Preparation for optimal facial results.', vi: 'Chuẩn bị để đạt hiệu quả tốt nhất.' },
      items: [
        { timeline: { en: '1 Week Before', vi: '1 Tuần Trước' }, content: { en: 'Discontinue use of Retinol, AHA/BHA, and exfoliating scrubs.', vi: 'Ngưng sử dụng Retinol, AHA/BHA và các sản phẩm tẩy tế bào chết.' } },
        { timeline: { en: '24 Hours Before', vi: '24 Giờ Trước' }, content: { en: 'Avoid shaving the face (men).', vi: 'Tránh cạo râu (đối với nam).' } },
      ]
    },
    post: {
      description: { en: 'After-care to maintain glow and prevent irritation.', vi: 'Chăm sóc sau điều trị để duy trì làn da sáng khỏe.' },
      items: [
        { timeline: { en: 'Immediately After', vi: 'Ngay Sau Khi Làm' }, content: { en: 'Do not wash your face for at least 6 hours. Avoid makeup.', vi: 'Không rửa mặt trong ít nhất 6 giờ. Tránh trang điểm.' } },
        { timeline: { en: 'Days 1-3', vi: 'Ngày 1-3' }, content: { en: 'Use gentle cleanser and moisturizer. Apply SPF 30+ daily.', vi: 'Sử dụng sữa rửa mặt dịu nhẹ và kem dưỡng ẩm. Bôi kem chống nắng SPF 30+ hàng ngày.' } },
        { timeline: { en: '1 Week After', vi: '1 Tuần Sau' }, content: { en: 'Resume Retinol/Acids only when skin is fully healed.', vi: 'Chỉ sử dụng lại Retinol/Axit khi da đã hồi phục hoàn toàn.' } },
      ],
      emergency: { en: 'If you experience severe redness, swelling, or hives, contact us immediately.', vi: 'Nếu bạn bị đỏ da nghiêm trọng, sưng tấy hoặc nổi mề đay, hãy liên hệ với chúng tôi ngay lập tức.' }
    }
  },

  // 2. CHEMICAL PEELS (Medical)
  {
    title: { en: 'Chemical Peels - Pre & Post Care', vi: 'Peel Da Hóa Học - Trước & Sau Điều Trị' },
    type: 'both',
    categories: ['medical-treatment', 'advanced-treatment'],
    pre: {
      description: { en: 'Critical preparation for chemical peels.', vi: 'Chuẩn bị quan trọng cho liệu trình peel da.' },
      items: [
        { timeline: { en: '2 Weeks Before', vi: '2 Tuần Trước' }, content: { en: 'Avoid direct sun exposure and tanning beds.', vi: 'Tránh tiếp xúc trực tiếp với ánh nắng mặt trời và giường tắm nắng.' } },
        { timeline: { en: '1 Week Before', vi: '1 Tuần Trước' }, content: { en: 'Stop Retin-A, Renova, Differin, Tazorac, and high-percentage AHAs.', vi: 'Ngưng sử dụng Retin-A, Renova, Differin, Tazorac và AHA nồng độ cao.' } },
        { timeline: { en: 'Day of Treatment', vi: 'Ngày Điều Trị' }, content: { en: 'Arrive with a clean face, no makeup.', vi: 'Đến với khuôn mặt sạch, không trang điểm.' } },
      ]
    },
    post: {
      description: { en: 'Strict after-care is required to prevent scarring.', vi: 'Cần tuân thủ nghiêm ngặt chăm sóc sau điều trị để tránh sẹo.' },
      items: [
        { timeline: { en: 'Days 1-2', vi: 'Ngày 1-2' }, content: { en: 'Skin may feel tight and red. Do NOT pick or peel skin.', vi: 'Da có thể cảm thấy căng và đỏ. TUYỆT ĐỐI KHÔNG cạy hoặc bóc da.' } },
        { timeline: { en: 'Days 3-7', vi: 'Ngày 3-7' }, content: { en: 'Peeling begins. Keep skin hydrated with prescribed moisturizer. NO SUN EXPOSURE.', vi: 'Da bắt đầu bong tróc. Giữ ẩm cho da bằng kem dưỡng được kê đơn. KHÔNG TIẾP XÚC VỚI NẮNG.' } },
        { timeline: { en: 'Day 10+', vi: 'Ngày 10+' }, content: { en: 'Resume normal skincare routine once peeling stops completely.', vi: 'Quay lại quy trình dưỡng da bình thường khi da ngừng bong tróc hoàn toàn.' } },
      ],
      emergency: { en: 'Contact us if you see signs of infection (pus, extreme heat) or hyperpigmentation.', vi: 'Liên hệ với chúng tôi nếu thấy dấu hiệu nhiễm trùng (mủ, nóng rát dữ dội) hoặc tăng sắc tố.' }
    }
  },

  // 3. LASER HAIR REMOVAL
  {
    title: { en: 'Laser Hair Removal - Pre & Post Care', vi: 'Triệt Lông Laser - Trước & Sau Điều Trị' },
    type: 'both',
    categories: ['laser', 'laser-hair-removal'],
    pre: {
      description: { en: 'Preparation for safe laser treatment.', vi: 'Chuẩn bị để triệt lông an toàn.' },
      items: [
        { timeline: { en: '4 Weeks Before', vi: '4 Tuần Trước' }, content: { en: 'No waxing, plucking, or threading. Shaving is okay.', vi: 'Không wax, nhổ hoặc se lông. Cạo lông thì được phép.' } },
        { timeline: { en: '2 Weeks Before', vi: '2 Tuần Trước' }, content: { en: 'Avoid sun exposure and self-tanners.', vi: 'Tránh ánh nắng mặt trời và kem nhuộm da.' } },
        { timeline: { en: '24 Hours Before', vi: '24 Giờ Trước' }, content: { en: 'Shave the treatment area completely.', vi: 'Cạo sạch lông vùng điều trị.' } },
      ]
    },
    post: {
      description: { en: 'Care for treated areas.', vi: 'Chăm sóc vùng da đã điều trị.' },
      items: [
        { timeline: { en: 'Immediately After', vi: 'Ngay Sau Khi Làm' }, content: { en: 'Apply aloe vera or cool compress if skin feels hot.', vi: 'Bôi lô hội hoặc chườm mát nếu da cảm thấy nóng.' } },
        { timeline: { en: '24-48 Hours', vi: '24-48 Giờ' }, content: { en: 'Avoid hot showers, saunas, and strenuous exercise.', vi: 'Tránh tắm nước nóng, xông hơi và tập thể dục cường độ cao.' } },
        { timeline: { en: '2 Weeks After', vi: '2 Tuần Sau' }, content: { en: 'Strict sun protection (SPF 50+).', vi: 'Chống nắng nghiêm ngặt (SPF 50+).' } },
      ],
      emergency: { en: 'Blistering or crusting is rare but requires medical attention. Call us.', vi: 'Phồng rộp hoặc đóng vảy là hiếm gặp nhưng cần được chăm sóc y tế. Hãy gọi cho chúng tôi.' }
    }
  },

  // 4. PERMANENT MAKEUP (PMU)
  {
    title: { en: 'PMU (Brows/Lips) - Pre & Post Care', vi: 'Phun Xăm (Mày/Môi) - Trước & Sau Điều Trị' },
    type: 'both',
    categories: ['pmu'],
    pre: {
      description: { en: 'Preparing for microblading or lip blush.', vi: 'Chuẩn bị cho điêu khắc lông mày hoặc phun môi.' } ,
      items: [
        { timeline: { en: '24 Hours Before', vi: '24 Giờ Trước' }, content: { en: 'No alcohol, caffeine, or blood thinners (Aspirin).', vi: 'Không uống rượu, caffeine hoặc thuốc làm loãng máu (Aspirin).' } },
        { timeline: { en: '1 Week Before', vi: '1 Tuần Trước' }, content: { en: 'Stop fish oil and Vitamin E supplements.', vi: 'Ngưng uống dầu cá và Vitamin E.' } },
      ]
    },
    post: {
      description: { en: 'Healing process for PMU.', vi: 'Quá trình hồi phục sau phun xăm.' },
      items: [
        { timeline: { en: 'Days 1-7', vi: 'Ngày 1-7' }, content: { en: 'Keep dry! Do not get water on the area. Apply ointment as directed.', vi: 'Giữ khô ráo! Không để nước dính vào vùng xăm. Bôi thuốc mỡ theo hướng dẫn.' } },
        { timeline: { en: 'Days 5-10', vi: 'Ngày 5-10' }, content: { en: 'Scabbing is normal. DO NOT PICK.', vi: 'Đóng vảy là bình thường. KHÔNG CẠY.' } },
        { timeline: { en: '4 Weeks After', vi: '4 Tuần Sau' }, content: { en: 'Touch-up session recommended.', vi: 'Nên dặm lại màu.' } },
      ],
      emergency: { en: 'Signs of infection: yellow discharge, fever, spreading redness.', vi: 'Dấu hiệu nhiễm trùng: dịch vàng, sốt, đỏ lan rộng.' }
    }
  },

  // 5. EYELASH EXTENSIONS
  {
    title: { en: 'Eyelash Extensions - After Care', vi: 'Nối Mi - Chăm Sóc Sau Khi Làm' },
    type: 'post', // Only After-care usually
    categories: ['lashes'],
    post: {
      description: { en: 'Maintenance for long-lasting lashes.', vi: 'Bảo dưỡng để mi bền đẹp.' },
      items: [
        { timeline: { en: 'First 24 Hours', vi: '24 Giờ Đầu' }, content: { en: 'Keep lashes completely dry. No steam.', vi: 'Giữ mi khô hoàn toàn. Không xông hơi.' } },
        { timeline: { en: 'Daily', vi: 'Hàng Ngày' }, content: { en: 'Brush lashes with a spoolie. Clean with lash shampoo.', vi: 'Chải mi bằng cọ. Vệ sinh bằng dầu gội chuyên dụng cho mi.' } },
        { timeline: { en: 'Avoid', vi: 'Tránh' }, content: { en: 'Oil-based makeup removers and waterproof mascara.', vi: 'Tẩy trang gốc dầu và mascara chống nước.' } },
      ],
      emergency: { en: 'If eyes are swollen or itchy, contact us for removal.', vi: 'Nếu mắt bị sưng hoặc ngứa, hãy liên hệ để tháo mi.' }
    }
  },
  
  // 6. WAXING
  {
    title: { en: 'Waxing - Pre & Post Care', vi: 'Waxing - Trước & Sau Điều Trị' },
    type: 'both',
    categories: ['waxing'],
    pre: {
      description: { en: 'Get the best waxing results.', vi: 'Để đạt kết quả waxing tốt nhất.' },
      items: [
        { timeline: { en: '3 Weeks Before', vi: '3 Tuần Trước' }, content: { en: 'Let hair grow to at least 1/4 inch (grain of rice).', vi: 'Để lông mọc dài ít nhất 0.5cm (bằng hạt gạo).' } },
        { timeline: { en: '24 Hours Before', vi: '24 Giờ Trước' }, content: { en: 'Exfoliate the area gently.', vi: 'Tẩy tế bào chết nhẹ nhàng vùng da.' } },
      ]
    },
    post: {
      description: { en: 'Prevent ingrown hairs and irritation.', vi: 'Ngăn ngừa lông mọc ngược và kích ứng.' },
      items: [
        { timeline: { en: '24 Hours After', vi: '24 Giờ Sau' }, content: { en: 'No tight clothing, hot baths, or sun exposure.', vi: 'Không mặc quần áo bó sát, tắm nước nóng hoặc ra nắng.' } },
        { timeline: { en: '48 Hours After', vi: '48 Giờ Sau' }, content: { en: 'Begin exfoliating 2-3 times a week.', vi: 'Bắt đầu tẩy tế bào chết 2-3 lần/tuần.' } },
      ],
      emergency: { en: 'Apply hydrocortisone cream for minor bumps.', vi: 'Bôi kem hydrocortisone nếu bị nổi mẩn nhẹ.' }
    }
  }
];

async function updateTreatmentInstructions() {
  const payload = await getPayloadClient();
  console.log('Starting Treatment Instructions Update...');

  // 1. Fetch Categories to map slugs
  const categories = await payload.find({
    collection: 'categories',
    limit: 100,
  });
  const categoryMap = new Map(categories.docs.map((cat: any) => [cat.slug, cat.id]));

  for (const instr of instructions) {
    console.log(`Processing: ${instr.title.en}`);

    // Resolve Categories
    const categoryIds = (instr.categories || [])
      .map(slug => categoryMap.get(slug))
      .filter(id => id !== undefined);

    // Create Pre-Treatment if exists
    if (instr.type === 'both' || instr.type === 'pre') {
      const preData = instr.pre!;
      const title = { en: `${instr.title.en} (Pre-Care)`, vi: `${instr.title.vi} (Trước Điều Trị)` };
      
      await createOrUpdate(payload, {
        title,
        type: 'pre-treatment',
        category: categoryIds,
        description: preData.description,
        items: preData.items,
        emergency: null
      });
    }

    // Create After-Care if exists
    if (instr.type === 'both' || instr.type === 'post') {
      const postData = instr.post!;
      const title = { en: `${instr.title.en} (After-Care)`, vi: `${instr.title.vi} (Sau Điều Trị)` };
      
      await createOrUpdate(payload, {
        title,
        type: 'post-treatment', // Corrected value for Instructions collection
        category: categoryIds,
        description: postData.description,
        items: postData.items,
        emergency: postData.emergency
      });
    }
  }

  console.log('All instructions updated successfully.');
  process.exit(0);
}

async function createOrUpdate(payload: any, data: any) {
  // Helper to format content string
  const formatText = (desc: string, items: any[], emerg: string) => {
    let text = '';
    if (desc) text += `${desc}\n\n`;
    items.forEach(item => {
      text += `• ${item.timeline}: ${item.content}\n`;
    });
    if (emerg) text += `\nEMERGENCY: ${emerg}`;
    return text;
  };

  // 1. Construct English Data
  const textEn = formatText(
    data.description?.en, 
    data.items.map((i: any) => ({ timeline: i.timeline.en, content: i.content.en })), 
    data.emergency?.en
  );
  
  const dataEn = {
    title: data.title.en,
    type: data.type,
    category: data.category,
    content: createLexicalContent(textEn),
    active: true
  };

  // 2. Construct Vietnamese Data
  const textVi = formatText(
    data.description?.vi, 
    data.items.map((i: any) => ({ timeline: i.timeline.vi, content: i.content.vi })), 
    data.emergency?.vi
  );

  const dataVi = {
    title: data.title.vi,
    content: createLexicalContent(textVi),
  };

  const existing = await payload.find({
    collection: 'instructions',
    where: {
      'title.en': { equals: data.title.en }
    }
  });

  let id;

  if (existing.docs.length > 0) {
    id = existing.docs[0].id;
    await payload.update({
      collection: 'instructions',
      id,
      data: dataEn,
      locale: 'en'
    });
    console.log(`Updated (EN): ${data.title.en}`);
  } else {
    const result = await payload.create({
      collection: 'instructions',
      data: dataEn,
      locale: 'en'
    });
    id = result.id;
    console.log(`Created (EN): ${data.title.en}`);
  }

  // Update Vietnamese
  await payload.update({
    collection: 'instructions',
    id,
    data: dataVi,
    locale: 'vi'
  });
  console.log(`Updated (VI): ${data.title.vi}`);
}

updateTreatmentInstructions();
