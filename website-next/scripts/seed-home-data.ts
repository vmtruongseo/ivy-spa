
import { getPayload } from 'payload';
import config from '../payload.config';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- DATA CONSTANTS ---

const DEFAULT_SLIDES = [
    {
      id: 1,
      type: 'image',
      src: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1920&q=80',
      alt: 'IVY Beauty & Spa - Canada Premier Medical Esthetics',
      title: 'IVY Beauty & Spa',
      highlightText: 'Expert Care. Proven Results',
      description: 'Canada Premier Medical Esthetics & Beauty Destination',
      primaryAction: {
        label: 'Đặt Lịch Ngay',
        type: 'booking',
      },
      secondaryAction: {
        label: 'Khám Phá Dịch Vụ',
        type: 'link',
        url: '/services'
      }
    },
    {
      id: 2,
      type: 'video',
      src: '/assets/images/mock/istockphoto-2168219486-640_adpp_is.mp4',
      alt: 'Ưu đãi chào hè 2025 - Giảm đến 40%',
      title: 'Chào Hè 2025',
      highlightText: 'Giảm đến 40%',
      description: 'Combo trị mụn + trẻ hóa da toàn diện. Ưu đãi có hạn, áp dụng đến 30/06/2025',
      primaryAction: {
        label: 'Xem Ưu Đãi',
        type: 'link',
        url: '/promotions'
      },
      secondaryAction: {
        label: 'Đăng Ký Ngay',
        type: 'booking',
      }
    },
    {
      id: 3,
      type: 'image',
      src: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1920&q=80',
      alt: 'Công nghệ thẩm mỹ tiên tiến - Pico Laser, HIFU, Thermage',
      title: 'Công Nghệ',
      highlightText: 'Thế Hệ Mới',
      description: 'Pico Laser, HIFU, Thermage - Máy móc hiện đại nhập khẩu chính hãng, mang lại hiệu quả tối ưu và an toàn tuyệt đối',
      primaryAction: {
        label: 'Tìm Hiểu Thêm',
        type: 'link',
        url: '/about#technology'
      },
      secondaryAction: {
        label: 'Tư Vấn Miễn Phí',
        type: 'booking',
      }
    },
    {
      id: 4,
      type: 'video',
      src: '/assets/images/mock/istockphoto-1165318723-640_adpp_is.mp4',
      alt: 'Khách hàng tin tưởng - 10,000+ review 5 sao',
      title: 'Hàng Ngàn',
      highlightText: 'Khách Hàng Tin Yêu',
      description: 'Hơn 10,000 khách hàng đã trải nghiệm và hài lòng với dịch vụ tại IVY Beauty & Spa',
      primaryAction: {
        label: 'Xem Review',
        type: 'link',
        url: '/reviews'
      },
      secondaryAction: {
        label: 'Đặt Lịch Ngay',
        type: 'booking',
      }
    }
];

const DEFAULT_FAQS = [
	{
    id: "1",
		question: "Dịch vụ tại IVY có an toàn không?",
		answer: "Tại IVY Beauty & Spa, an toàn của khách hàng luôn là ưu tiên hàng đầu. Chúng tôi cam kết: Quy trình đạt chuẩn y tế, Đội ngũ chuyên môn cao, Máy móc chính hãng, Sản phẩm có nguồn gốc. Hơn 10,000+ khách hàng đã tin tưởng và hài lòng với dịch vụ của chúng tôi.",
    category: "general"
	},
	{
    id: "2",
		question: "Thời gian thực hiện một liệu trình là bao lâu?",
		answer: "Thời gian thực hiện tùy thuộc vào từng loại dịch vụ: Chăm sóc da mặt (60-90 phút), Điều trị da (45-60 phút), Phun xăm thẩm mỹ (90-120 phút), Nối mi (90-150 phút). Chuyên gia sẽ tư vấn chi tiết lộ trình phù hợp với tình trạng da của bạn khi đến IVY.",
    category: "services"
	},
	{
    id: "3",
		question: "Chi phí dịch vụ tại IVY như thế nào?",
		answer: "Giá dịch vụ tại IVY được niêm yết công khai, minh bạch. Chăm sóc da cơ bản từ 300k, Điều trị chuyên sâu từ 800k. Ưu đãi đặc biệt giảm 10-15% khi đăng ký combo. Liên hệ 090 123 4567 để biết thêm chi tiết.",
    category: "payment"
	},
	{
    id: "4",
		question: "Làm thế nào để đặt lịch hẹn tại IVY?",
		answer: "IVY cung cấp 4 cách đặt lịch tiện lợi: Đặt lịch online trên website, Gọi điện trực tiếp hotline 090 123 4567, Nhắn tin qua Fanpage/Zalo, hoặc Đến trực tiếp tại 3 chi nhánh.",
    category: "booking"
	},
	{
    id: "5",
		question: "Sau khi làm dịch vụ có cần kiêng gì không?",
		answer: "Tùy vào từng dịch vụ sẽ có chế độ chăm sóc khác nhau. Với chăm sóc da: tránh nước 4-6h, dùng kem chống nắng. Với phun xăm: kiêng nước 7 ngày, kiêng đồ cay/hải sản. Chuyên gia sẽ tư vấn chi tiết sau liệu trình.",
    category: "aftercare"
	},
	{
    id: "6",
		question: "IVY có chính sách bảo hành dịch vụ không?",
		answer: "IVY cam kết chính sách bảo hành và chăm sóc sau dịch vụ. Phun xăm bảo hành 1 năm. Nối mi bảo hành 7 ngày. Nếu không hài lòng, IVY sẽ làm lại hoặc hoàn tiền 100%.",
    category: "general"
	},
];

const DEFAULT_STATS = [
  {
    value: "4.9",
    label: "Đánh giá trung bình",
    sublabel: "Từ 2,847 đánh giá",
    icon: "Star"
  },
  {
    value: "10,000+",
    label: "Khách hàng hài lòng",
    sublabel: "Tại 3 chi nhánh",
    icon: "Users"
  },
  {
    value: "98%",
    label: "Tỷ lệ quay lại",
    sublabel: "Khách hàng trung thành",
    icon: "BadgeCheck"
  }
];

const DEFAULT_FEATURES = [
  {
    icon: "ShieldCheck",
    title: "Chuẩn Y Khoa",
    description: "Quy trình đạt chuẩn y tế quốc tế, được kiểm định nghiêm ngặt. Đội ngũ bác sĩ & chuyên gia giàu kinh nghiệm với hơn 10 năm trong ngành thẩm mỹ.",
    list: [
      { text: "Bác sĩ chuyên khoa" },
      { text: "Quy trình chuẩn y tế" },
      { text: "Giấy phép hành nghề" },
    ],
    isPrimary: false
  },
  {
    icon: "Users",
    title: "Đội Ngũ Chuyên Gia",
    description: "20+ chuyên gia được đào tạo bài bản tại Hàn Quốc, Thái Lan. Tay nghề vững vàng, tận tâm, luôn cập nhật xu hướng làm đẹp mới nhất.",
    list: [
      { text: "Đào tạo quốc tế" },
      { text: "Tay nghề cao" },
      { text: "Tư vấn tận tâm" },
    ],
    isPrimary: true,
    badge: "Điểm Mạnh"
  },
  {
    icon: "Microscope",
    title: "Công Nghệ Tiên Tiến",
    description: "Máy móc hiện đại nhập khẩu chính hãng từ Mỹ, Hàn Quốc. Pico Laser, HIFU, Thermage đảm bảo hiệu quả tối ưu và an toàn tuyệt đối.",
    list: [
      { text: "Công nghệ mới nhất" },
      { text: "Nhập khẩu chính hãng" },
      { text: "An toàn tuyệt đối" },
    ],
    isPrimary: false
  },
];

// --- HELPER FUNCTIONS ---

const createLexicalParagraph = (text: string) => {
  return {
    root: {
      type: "root",
      children: [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              detail: 0,
              format: 0,
              mode: "normal",
              style: "",
              text: text,
              version: 1
            }
          ],
          direction: "ltr" as "ltr",
          format: "" as "",
          indent: 0,
          textFormat: 0,
          version: 1
        }
      ],
      direction: "ltr" as "ltr",
      format: "" as "",
      indent: 0,
      version: 1
    }
  };
};

async function downloadImage(url: string, filepath: string) {
    const response = await fetch(url);
    const buffer = await response.arrayBuffer();
    fs.writeFileSync(filepath, Buffer.from(buffer));
}

// --- MAIN SCRIPT ---

async function seed() {
  const payload = await getPayload({ config });

  console.log('🌱 Starting seed...');

  // 1. Seed FAQs
  console.log('📝 Seeding FAQs...');
  const faqIds = [];
  
  // Check if FAQs already exist to avoid duplicates (optional, but good practice)
  // For now, we just create them.
  
  for (const faq of DEFAULT_FAQS) {
    const existing = await payload.find({
        collection: 'faqs',
        where: {
            question: { equals: faq.question }
        }
    });

    if (existing.docs.length > 0) {
        console.log(`  - FAQ "${faq.question}" already exists. Skipping.`);
        faqIds.push(existing.docs[0].id);
        continue;
    }

    const createdFaq = await payload.create({
      collection: 'faqs',
      data: {
        question: faq.question,
        answer: createLexicalParagraph(faq.answer),
        category: faq.category as any,
        order: parseInt(faq.id),
      },
    });
    console.log(`  + Created FAQ: ${faq.question}`);
    faqIds.push(createdFaq.id);
  }

  // 2. Seed Hero Slides (Media Uploads)
  console.log('🖼️  Seeding Hero Slides...');
  const heroSlidesData = [];

  for (const slide of DEFAULT_SLIDES) {
    let mediaId = null;

    if (slide.type === 'image' && slide.src.startsWith('http')) {
        // Download external image
        const filename = `hero-slide-${slide.id}.jpg`;
        const tempPath = path.join(__dirname, filename);
        
        try {
            await downloadImage(slide.src, tempPath);
            
            // Upload to Payload
            const media = await payload.create({
                collection: 'media',
                data: {
                    alt: slide.alt,
                },
                filePath: tempPath,
            });
            
            mediaId = media.id;
            console.log(`  + Uploaded image for slide ${slide.id}`);
            
            // Clean up temp file
            fs.unlinkSync(tempPath);
        } catch (e) {
            console.error(`  ! Failed to upload image for slide ${slide.id}:`, e);
        }
    }

    heroSlidesData.push({
        type: slide.type,
        image: mediaId, // Only if type is image and upload succeeded
        videoUrl: slide.type === 'video' ? slide.src : undefined,
        title: slide.title,
        highlightText: slide.highlightText,
        description: slide.description,
        primaryAction: slide.primaryAction,
        secondaryAction: slide.secondaryAction,
    });
  }

  // 3. Update HomePage Global
  console.log('🏠 Updating HomePage Global...');
  
  await payload.updateGlobal({
    slug: 'home-page',
    data: {
      heroSlides: heroSlidesData as any,
      coreValues: DEFAULT_FEATURES as any,
      socialProof: DEFAULT_STATS as any,
      faqs: faqIds,
    },
  });

  console.log('✅ Seed completed successfully!');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
