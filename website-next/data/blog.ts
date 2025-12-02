import { BlogPost, BlogCategory } from '@/types/blog';

export const BLOG_CATEGORIES: BlogCategory[] = [
  {
    id: "skincare-tips",
    slug: "skincare-tips",
    name: {
      vi: "Bí Quyết Chăm Sóc Da",
      en: "Skincare Tips"
    },
    icon: "spa",
    color: "#0ABAB5"
  },
  {
    id: "treatment-guides",
    slug: "treatment-guides",
    name: {
      vi: "Hướng Dẫn Điều Trị",
      en: "Treatment Guides"
    },
    icon: "health_and_safety",
    color: "#BF9850"
  },
  {
    id: "beauty-trends",
    slug: "beauty-trends",
    name: {
      vi: "Xu Hướng Làm Đẹp",
      en: "Beauty Trends"
    },
    icon: "trending_up",
    color: "#0ABAB5"
  },
  {
    id: "spa-wellness",
    slug: "spa-wellness",
    name: {
      vi: "Spa & Wellness",
      en: "Spa & Wellness"
    },
    icon: "self_improvement",
    color: "#BF9850"
  }
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "hydrafacial-complete-guide",
    slug: "hydrafacial-complete-guide",
    title: {
      vi: "HydraFacial: Hướng Dẫn Toàn Diện Về Phương Pháp Chăm Sóc Da Được Yêu Thích Nhất",
      en: "HydraFacial: Complete Guide to the Most Popular Skincare Treatment"
    },
    excerpt: {
      vi: "Khám phá tại sao HydraFacial trở thành liệu trình chăm sóc da được ưa chuộng toàn cầu. Tìm hiểu quy trình, lợi ích và cách tối ưu kết quả.",
      en: "Discover why HydraFacial has become the world's most popular skincare treatment. Learn about the process, benefits, and how to maximize results."
    },
    featuredImage: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=800&h=600&fit=crop&q=80",
    category: "treatment-guides",
    author: {
      staffId: "ivy-nguyen",
      name: "Ivy Nguyễn",
      role: "Founder & CEO"
    },
    publishedDate: "2025-11-15",
    readTime: 8,
    tags: [
      "hydrafacial",
      "facial-treatment",
      "skincare",
      "anti-aging"
    ],
    featured: true,
    content: {
      vi: "<h2>HydraFacial Là Gì?</h2><p>HydraFacial là phương pháp chăm sóc da tiên tiến sử dụng công nghệ Vortex-Fusion độc quyền để làm sạch sâu, tẩy tế bào chết và cấp ẩm cho da trong một quy trình duy nhất. Không giống như các phương pháp facial truyền thống, HydraFacial mang lại hiệu quả ngay lập tức mà không gây kích ứng.</p><h3>Quy Trình HydraFacial 3 Bước</h3><p><strong>Bước 1: Làm Sạch & Tẩy Tế Bào Chết</strong><br>Sử dụng đầu hút chuyên dụng với serum làm sạch nhẹ nhàng loại bỏ bụi bẩn, dầu thừa và tế bào chết. Không giống như tẩy da chết cơ học, quy trình này hoàn toàn không gây đau hoặc kích ứng.</p><p><strong>Bước 2: Chiết Xuất & Cấp Ẩm</strong><br>Công nghệ hút chân không độc quyền loại bỏ mụn đầu đen và bã nhờn một cách nhẹ nhàng trong khi đồng thời cấp ẩm sâu với hyaluronic acid. Đây là bước mang lại cảm giác thư giãn và sảng khoái nhất.</p><p><strong>Bước 3: Nuôi Dưỡng & Bảo Vệ</strong><br>Serum chuyên biệt chứa chất chống oxy hóa, peptide và hyaluronic acid được đưa vào da để nuôi dưỡng và bảo vệ. Bạn có thể lựa chọn serum phù hợp với tình trạng da: chống lão hóa, trị mụn, làm sáng da.</p><h3>Lợi Ích Của HydraFacial</h3><ul><li><strong>Hiệu Quả Ngay Lập Tức:</strong> Da sáng mịn, căng bóng chỉ sau 1 buổi</li><li><strong>Không Thời Gian Nghỉ Dưỡng:</strong> Có thể trang điểm và sinh hoạt bình thường ngay sau điều trị</li><li><strong>Phù Hợp Mọi Loại Da:</strong> Kể cả da nhạy cảm</li><li><strong>Giải Quyết Nhiều Vấn Đề:</strong> Lão hóa, mụn, tàn nhang, lỗ chân lông to</li><li><strong>Không Đau, Không Kích Ứng:</strong> Cảm giác thư giãn như đang được massage</li></ul><h3>Ai Nên Làm HydraFacial?</h3><p>HydraFacial phù hợp với:</p><ul><li>Da khô, thiếu ẩm cần cấp nước</li><li>Da dầu, mụn cần làm sạch sâu</li><li>Da lão hóa, chảy xệ cần tái tạo</li><li>Da tàn nhang, sạm da cần làm sáng</li><li>Da nhạy cảm không dung nạp các phương pháp mạnh</li></ul><h3>Tần Suất Điều Trị Khuyến Nghị</h3><p><strong>Để Duy Trì:</strong> 1 lần/tháng<br><strong>Để Cải Thiện Rõ Rệt:</strong> 1 lần/2 tuần trong 6-8 tuần đầu, sau đó 1 lần/tháng</p><h3>Chăm Sóc Sau HydraFacial</h3><ol><li>Uống nhiều nước (2-3 lít/ngày)</li><li>Thoa kem chống nắng SPF 30+ hàng ngày</li><li>Tránh tẩy tế bào chết mạnh trong 48 giờ</li><li>Sử dụng kem dưỡng ẩm nhẹ</li><li>Không makeup quá dày trong 12 giờ đầu</li></ol><h3>Tại Sao Chọn HydraFacial Tại IVY?</h3><p>IVY Beauty & Spa sử dụng máy HydraFacial chính hãng từ Mỹ với serum cao cấp. Đội ngũ chuyên gia được đào tạo bài bản sẽ phân tích da và tùy chỉnh liệu trình phù hợp với từng khách hàng.</p><p><em>Đặt lịch HydraFacial hôm nay để trải nghiệm làn da sáng mịn, căng bóng ngay lập tức!</em></p>",
      en: "<h2>What is HydraFacial?</h2><p>HydraFacial is an advanced skincare treatment using patented Vortex-Fusion technology to cleanse, exfoliate, and hydrate skin in a single process. Unlike traditional facials, HydraFacial delivers immediate results without irritation.</p><h3>The 3-Step HydraFacial Process</h3><p><strong>Step 1: Cleanse & Exfoliate</strong><br>Using a specialized vortex tip with gentle cleansing serum to remove dirt, excess oil, and dead skin cells. Unlike mechanical exfoliation, this process is completely painless and non-irritating.</p><p><strong>Step 2: Extract & Hydrate</strong><br>Patented vacuum technology gently removes blackheads and sebum while simultaneously deep-hydrating with hyaluronic acid. This is the most relaxing and refreshing step.</p><p><strong>Step 3: Nourish & Protect</strong><br>Specialized serums containing antioxidants, peptides, and hyaluronic acid are infused into the skin to nourish and protect. Choose serums suitable for your skin condition: anti-aging, acne treatment, or brightening.</p><h3>Benefits of HydraFacial</h3><ul><li><strong>Immediate Results:</strong> Bright, smooth, glowing skin after just 1 session</li><li><strong>Zero Downtime:</strong> Can apply makeup and resume normal activities immediately</li><li><strong>Suitable for All Skin Types:</strong> Even sensitive skin</li><li><strong>Addresses Multiple Concerns:</strong> Aging, acne, hyperpigmentation, enlarged pores</li><li><strong>Painless, Non-Irritating:</strong> Feels like a relaxing massage</li></ul><h3>Who Should Get HydraFacial?</h3><p>HydraFacial is perfect for:</p><ul><li>Dry, dehydrated skin needing moisture</li><li>Oily, acne-prone skin needing deep cleansing</li><li>Aging, sagging skin needing rejuvenation</li><li>Hyperpigmented skin needing brightening</li><li>Sensitive skin unable to tolerate aggressive treatments</li></ul><h3>Recommended Treatment Frequency</h3><p><strong>For Maintenance:</strong> Once a month<br><strong>For Visible Improvement:</strong> Once every 2 weeks for the first 6-8 weeks, then monthly</p><h3>Post-HydraFacial Care</h3><ol><li>Drink plenty of water (2-3 liters/day)</li><li>Apply SPF 30+ sunscreen daily</li><li>Avoid harsh exfoliation for 48 hours</li><li>Use light moisturizer</li><li>Avoid heavy makeup for first 12 hours</li></ol><h3>Why Choose HydraFacial at IVY?</h3><p>IVY Beauty & Spa uses authentic HydraFacial machines from the USA with premium serums. Our professionally trained experts will analyze your skin and customize the treatment for optimal results.</p><p><em>Book your HydraFacial today to experience instantly brighter, smoother, glowing skin!</em></p>"
    },
    seo: {
      metaTitle: {
        vi: "HydraFacial: Hướng Dẫn Toàn Diện 2025 | IVY Beauty & Spa",
        en: "HydraFacial: Complete Guide 2025 | IVY Beauty & Spa"
      },
      metaDescription: {
        vi: "Tìm hiểu mọi điều về HydraFacial - phương pháp chăm sóc da #1 thế giới. Quy trình, lợi ích, giá cả và cách chăm sóc sau điều trị tại IVY Spa.",
        en: "Learn everything about HydraFacial - the world's #1 skincare treatment. Process, benefits, pricing and aftercare at IVY Spa."
      },
      keywords: [
        "hydrafacial",
        "facial treatment",
        "skincare",
        "anti-aging",
        "deep cleansing",
        "Toronto spa"
      ]
    },
    relatedPosts: [
      "laser-pico-pigmentation",
      "anti-aging-facial-options",
      "winter-skincare-tips"
    ]
  },
  {
    id: "laser-pico-pigmentation",
    slug: "laser-pico-pigmentation",
    title: {
      vi: "Laser Pico: Giải Pháp Tối Ưu Cho Nám, Tàn Nhang Và Xóa Xăm",
      en: "Laser Pico: Ultimate Solution for Pigmentation & Tattoo Removal"
    },
    excerpt: {
      vi: "Công nghệ Laser Pico hiện đại nhất hiện nay giúp trị nám, tàn nhang, xóa xăm an toàn, hiệu quả mà không để lại sẹo.",
      en: "The most advanced Laser Pico technology safely and effectively treats pigmentation and removes tattoos without scarring."
    },
    featuredImage: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=600&fit=crop&q=80",
    category: "treatment-guides",
    author: {
      staffId: "thanh-phan",
      name: "Thanh Phan",
      role: "Brand Director"
    },
    publishedDate: "2025-11-10",
    readTime: 10,
    tags: [
      "laser-pico",
      "pigmentation",
      "tattoo-removal",
      "skin-treatment"
    ],
    featured: true,
    content: {
      vi: "<h2>Laser Pico Là Gì?</h2><p>Laser Pico (Picosecond Laser) là công nghệ laser thế hệ mới nhất sử dụng xung laser cực ngắn (picosecond = 1/1,000,000,000,000 giây) để phá vỡ sắc tố melanin và mực xăm thành các hạt siêu nhỏ, dễ dàng đào thải qua hệ bạch huyết.</p><h3>Ưu Điểm Vượt Trội Của Laser Pico</h3><p><strong>1. Hiệu Quả Cao Hơn</strong><br>Xung laser picosecond ngắn hơn 100 lần so với laser Q-switched thế hệ cũ, phá vỡ sắc tố hiệu quả hơn mà không làm tổn thương mô xung quanh.</p><p><strong>2. Ít Đau Hơn</strong><br>Năng lượng tập trung trong thời gian cực ngắn giảm thiểu cảm giác nóng rát và đau.</p><p><strong>3. Ít Buổi Điều Trị Hơn</strong><br>Trung bình chỉ cần 3-6 buổi so với 8-12 buổi của laser cũ.</p><p><strong>4. Không Để Lại Sẹo</strong><br>Không gây tổn thương nhiệt cho da, giảm thiểu nguy cơ sẹo và tăng sắc tố sau điều trị.</p><h3>Laser Pico Điều Trị Được Gì?</h3><ul><li><strong>Nám Da:</strong> Nám da mặt, nám sâu, nám nông</li><li><strong>Tàn Nhang:</strong> Tàn nhang bẩm sinh, tàn nhang do tuổi tác</li><li><strong>Đốm Nâu:</strong> Lão hóa, tăng sắc tố sau viêm</li><li><strong>Xóa Xăm:</strong> Xăm màu, xăm đen, PMU (phun xăm thẩm mỹ)</li><li><strong>Thu Nhỏ Lỗ Chân Lông:</strong> Kích thích sản xuất collagen</li><li><strong>Làm Sáng Da:</strong> Cải thiện tone màu da tổng thể</li></ul><h3>Quy Trình Điều Trị Laser Pico</h3><p><strong>Bước 1: Tư Vấn & Phân Tích Da</strong><br>Chuyên gia sẽ đánh giá tình trạng da, xác định độ sâu của sắc tố và lên kế hoạch điều trị cá nhân hóa.</p><p><strong>Bước 2: Làm Sạch & Thoa Gel Gây Tê</strong><br>Da được làm sạch kỹ và thoa gel gây tê tại chỗ trong 20-30 phút để giảm thiểu khó chịu.</p><p><strong>Bước 3: Điều Trị Laser</strong><br>Laser được bắn vào vùng da cần điều trị. Bạn sẽ nghe tiếng \"tách tách\" và cảm nhận nhẹ như chun bắn vào da. Thời gian: 15-30 phút tùy diện tích.</p><p><strong>Bước 4: Làm Dịu & Chống Nắng</strong><br>Thoa kem làm dịu và kem chống nắng SPF 50+. Được tư vấn chăm sóc da tại nhà.</p><h3>Lịch Trình Điều Trị</h3><ul><li><strong>Nám Da:</strong> 4-6 buổi, mỗi buổi cách nhau 4-6 tuần</li><li><strong>Tàn Nhang:</strong> 3-4 buổi, cách nhau 4 tuần</li><li><strong>Xóa Xăm Đen:</strong> 3-5 buổi, cách nhau 6-8 tuần</li><li><strong>Xóa Xăm Màu:</strong> 6-10 buổi, cách nhau 6-8 tuần</li></ul><h3>Chăm Sóc Sau Laser Pico</h3><p><strong>24 Giờ Đầu:</strong></p><ul><li>Chườm lạnh mỗi 2 giờ (10 phút/lần)</li><li>KHÔNG tắm nước nóng, xông hơi</li><li>KHÔNG trang điểm</li><li>Thoa kem dưỡng được chỉ định</li></ul><p><strong>Tuần 1-2:</strong></p><ul><li>Chống nắng NGHIÊM NGẶT (SPF 50+, bôi lại mỗi 2 giờ)</li><li>TUYỆT ĐỐI không nặn vảy hoặc bóc da</li><li>Tránh retinol, AHA/BHA, vitamin C</li><li>Không bơi, sauna, tập gym mạnh</li></ul><p><strong>Dài Hạn:</strong></p><ul><li>Dùng kem chống nắng hàng ngày (quan trọng nhất!)</li><li>Uống đủ nước</li><li>Tránh tiếp xúc trực tiếp với ánh nắng</li></ul><h3>Ai Không Nên Làm Laser Pico?</h3><ul><li>Phụ nữ mang thai, cho con bú</li><li>Da đang bị viêm, nhiễm trùng</li><li>Đang dùng thuốc tăng cảm quang</li><li>Bệnh lý tự miễn, sẹo lồi</li><li>Da quá sạm đen (Fitzpatrick V-VI) cần tư vấn kỹ</li></ul><h3>Tại Sao Chọn Laser Pico Tại IVY?</h3><ul><li>Máy Laser Pico chính hãng từ Hàn Quốc</li><li>Bác sĩ da liễu có chứng chỉ quốc tế</li><li>Phân tích da bằng máy chuyên dụng</li><li>Tư vấn miễn phí trọn đời</li><li>Bảo hành kết quả theo hợp đồng</li></ul><p><em>Liên hệ IVY Beauty & Spa ngay hôm nay để được tư vấn miễn phí và nhận ưu đãi cho khách hàng mới!</em></p>",
      en: "<h2>What is Laser Pico?</h2><p>Laser Pico (Picosecond Laser) is the latest generation laser technology using ultra-short laser pulses (picosecond = 1/1,000,000,000,000 second) to break down melanin pigment and tattoo ink into ultra-fine particles, easily eliminated through the lymphatic system.</p><h3>Superior Advantages of Laser Pico</h3><p><strong>1. Higher Effectiveness</strong><br>Picosecond laser pulses are 100 times shorter than old-generation Q-switched lasers, breaking down pigment more effectively without damaging surrounding tissue.</p><p><strong>2. Less Painful</strong><br>Energy concentrated in an extremely short time minimizes heat and pain sensation.</p><p><strong>3. Fewer Treatment Sessions</strong><br>Average of only 3-6 sessions compared to 8-12 sessions with old lasers.</p><p><strong>4. No Scarring</strong><br>No thermal damage to skin, minimizing risk of scarring and post-inflammatory hyperpigmentation.</p><h3>What Can Laser Pico Treat?</h3><ul><li><strong>Melasma:</strong> Facial melasma, deep and superficial</li><li><strong>Freckles:</strong> Congenital and age-related freckles</li><li><strong>Brown Spots:</strong> Age spots, post-inflammatory hyperpigmentation</li><li><strong>Tattoo Removal:</strong> Colored tattoos, black tattoos, PMU</li><li><strong>Pore Reduction:</strong> Stimulates collagen production</li><li><strong>Skin Brightening:</strong> Improves overall skin tone</li></ul><h3>Laser Pico Treatment Process</h3><p><strong>Step 1: Consultation & Skin Analysis</strong><br>Experts assess skin condition, determine pigment depth, and create a personalized treatment plan.</p><p><strong>Step 2: Cleansing & Numbing</strong><br>Skin is thoroughly cleansed and topical numbing gel applied for 20-30 minutes to minimize discomfort.</p><p><strong>Step 3: Laser Treatment</strong><br>Laser is applied to treatment area. You'll hear \"zap zap\" sounds and feel like rubber band snaps. Duration: 15-30 minutes depending on area.</p><p><strong>Step 4: Soothing & Sun Protection</strong><br>Soothing cream and SPF 50+ sunscreen applied. Home care instructions provided.</p><h3>Treatment Schedule</h3><ul><li><strong>Melasma:</strong> 4-6 sessions, 4-6 weeks apart</li><li><strong>Freckles:</strong> 3-4 sessions, 4 weeks apart</li><li><strong>Black Tattoo Removal:</strong> 3-5 sessions, 6-8 weeks apart</li><li><strong>Colored Tattoo Removal:</strong> 6-10 sessions, 6-8 weeks apart</li></ul><h3>Post-Laser Pico Care</h3><p><strong>First 24 Hours:</strong></p><ul><li>Ice pack every 2 hours (10 min each)</li><li>NO hot showers or steam</li><li>NO makeup</li><li>Apply prescribed healing cream</li></ul><p><strong>Weeks 1-2:</strong></p><ul><li>STRICT sun protection (SPF 50+, reapply every 2 hours)</li><li>NEVER pick scabs or peeling skin</li><li>Avoid retinol, AHA/BHA, vitamin C</li><li>No swimming, sauna, intense exercise</li></ul><p><strong>Long-term:</strong></p><ul><li>Daily sunscreen (most important!)</li><li>Stay hydrated</li><li>Avoid direct sun exposure</li></ul><h3>Who Should Not Get Laser Pico?</h3><ul><li>Pregnant or breastfeeding women</li><li>Active skin inflammation or infection</li><li>Taking photosensitizing medications</li><li>Autoimmune conditions, keloid scars</li><li>Very dark skin (Fitzpatrick V-VI) requires careful consultation</li></ul><h3>Why Choose Laser Pico at IVY?</h3><ul><li>Authentic Laser Pico machines from Korea</li><li>Internationally certified dermatologists</li><li>Specialized skin analysis equipment</li><li>Lifetime free consultations</li><li>Results guaranteed by contract</li></ul><p><em>Contact IVY Beauty & Spa today for free consultation and special new customer offers!</em></p>"
    },
    seo: {
      metaTitle: {
        vi: "Laser Pico: Trị Nám, Xóa Xăm Hiệu Quả 2025 | IVY Spa",
        en: "Laser Pico: Effective Pigmentation & Tattoo Removal 2025 | IVY Spa"
      },
      metaDescription: {
        vi: "Công nghệ Laser Pico tiên tiến trị nám, tàn nhang, xóa xăm an toàn. Hiệu quả cao, ít đau, không sẹo. Tư vấn miễn phí tại IVY.",
        en: "Advanced Laser Pico technology for safe pigmentation and tattoo removal. Highly effective, less painful, no scarring. Free consultation at IVY."
      },
      keywords: [
        "laser pico",
        "pigmentation treatment",
        "tattoo removal",
        "melasma",
        "freckles",
        "skin brightening"
      ]
    },
    relatedPosts: [
      "hydrafacial-complete-guide",
      "acne-scar-treatment-comparison",
      "winter-skincare-tips"
    ]
  },
  {
    id: "microblading-aftercare-guide",
    slug: "microblading-aftercare-guide",
    title: {
      vi: "Hướng Dẫn Chăm Sóc Sau Microblading: 7 Điều Tuyệt Đối Không Được Làm",
      en: "Microblading Aftercare Guide: 7 Things You Must Never Do"
    },
    excerpt: {
      vi: "Chăm sóc đúng cách sau microblading quyết định 80% kết quả. Tìm hiểu 7 điều tuyệt đối không được làm để có đôi chân mày đẹp hoàn hảo.",
      en: "Proper aftercare determines 80% of microblading results. Learn 7 things you must never do for perfect eyebrows."
    },
    featuredImage: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&h=600&fit=crop&q=80",
    category: "skincare-tips",
    author: {
      staffId: "ivy-nguyen",
      name: "Ivy Nguyễn",
      role: "Founder & CEO"
    },
    publishedDate: "2025-11-08",
    readTime: 6,
    tags: [
      "microblading",
      "pmu",
      "eyebrows",
      "aftercare"
    ],
    featured: false,
    content: {
      vi: "<h2>Tại Sao Chăm Sóc Sau Microblading Quan Trọng?</h2><p>Nhiều khách hàng nghĩ rằng sau khi phun xong là xong. NHƯNG thực tế, cách bạn chăm sóc trong 14 ngày đầu quyết định tới 80% kết quả cuối cùng về độ đều màu, độ bền và hình dáng của chân mày.</p><h3>7 Điều TUYỆT ĐỐI KHÔNG Được Làm</h3><p><strong>1. KHÔNG ĐƯỢC CHẠM VÀO CHÂN MÀY (trừ khi thoa kem)</strong></p><p>Tay bạn mang vi khuẩn! Chạm vào chân mày có thể gây:</p><ul><li>Nhiễm trùng</li><li>Mất màu không đều</li><li>Sẹo</li></ul><p>Dùng tăm bông hoặc que thoa kem chuyên dụng khi cần thoa kem dưỡng.</p><p><strong>2. KHÔNG ĐƯỢC ĐỂ NƯỚC VÀO CHÂN MÀY (48 giờ đầu)</strong></p><p>Trong 2 ngày đầu, nước sẽ:</p><ul><li>Làm loãng mực</li><li>Gây sưng</li><li>Làm mờ màu nhanh hơn</li></ul><p>Khi rửa mặt: Dùng khăn ướt lau nhẹ vùng dưới và trên chân mày, tránh chạm trực tiếp.</p><p><strong>3. KHÔNG ĐƯỢC NẰM NGỬa/NÉN MẶT VÀO GỐI</strong></p><p>Nằm nghiêng hoặc úp mặt sẽ:</p><ul><li>Ép mực ra ngoài</li><li>Làm chân mày không đều màu</li><li>Gây nhiễm trùng từ vỏ gối</li></ul><p>Giải pháp: Ngủ ngửa hoặc hơi nghiêng, dùng gối cao để đầu nâng cao hơn tim (giảm sưng).</p><p><strong>4. KHÔNG ĐƯỢC NẶN, GÃI, BÓC VẢY</strong></p><p>Đây là SAI LẦM nghiêm trọng nhất! Bóc vảy sớm sẽ:</p><ul><li>Kéo cả mực ra theo → màu bị lỗ</li><li>Để lại sẹo</li><li>Chân mày nhạt màu 50-70%</li></ul><p>Vảy sẽ tự bong ra từ ngày 5-10. ĐỪNG CẢN THIỆP!</p><p><strong>5. KHÔNG ĐƯỢC RA NẮNG (2 tuần đầu)</strong></p><p>Tia UV sẽ:</p><ul><li>Làm đen vết thương</li><li>Chân mày đổi màu (xanh, đỏ)</li><li>Tăng nguy cơ sẹo</li></ul><p>Nếu bắt buộc phải ra ngoài: Đội mũ rộng vành, tránh ánh nắng trực tiếp.</p><p><strong>6. KHÔNG ĐƯỢC TRANG ĐIỂM CHÂN MÀY (14 ngày)</strong></p><p>Makeup chứa hóa chất có thể:</p><ul><li>Gây kích ứng, viêm</li><li>Làm phai màu mực</li><li>Nhiễm trùng</li></ul><p>Khi trang điểm mắt: Tránh xa chân mày 1cm.</p><p><strong>7. KHÔNG ĐƯỢC TẬP GYM, BƠI, XÔNG HƠI</strong></p><p>Đổ mồ hôi + nhiệt độ cao = thảm họa cho microblading:</p><ul><li>Mồ hôi chứa muối → kích ứng da</li><li>Nước bể bơi chứa clo → phai màu</li><li>Xông hơi mở lỗ chân lông → mực chảy ra</li></ul><p>Chờ ít nhất 14 ngày trước khi quay lại các hoạt động này.</p><h3>QUY TRÌNH CHĂM SÓC ĐÚNG CÁCHNgày 1-3: Làm Sạch & Thoa Kem</h3><p><strong>Sáng & Tối:</strong></p><ol><li>Rửa tay sạch với xà phòng kháng khuẩn</li><li>Dùng tăm bông + nước muối sinh lý lau nhẹ chân mày</li><li>Vỗ khô bằng khăn giấy sạch</li><li>Thoa mỏng kem dưỡng chuyên dụng (được cung cấp)</li></ol><p><strong>Ngày 4-14: Để Vảy Tự Bong</strong></p><ul><li>Giảm tần suất thoa kem xuống 1-2 lần/ngày</li><li>Không chạm vào vảy</li><li>Tiếp tục chống nắng</li></ul><h3>Sau 14 Ngày: Đánh Giá Kết Quả</h3><p>Màu sẽ nhạt đi 30-40% so với ban đầu - điều này HOÀN TOÀN BÌNH THƯỜNG.</p><p><strong>Touch-up lần 2 (tuần 6-8) là BẮT BUỘC để:</strong></p><ul><li>Điền đầy màu vào những chỗ bị nhạt</li><li>Điều chỉnh hình dáng nếu cần</li><li>Đảm bảo màu bền 1-2 năm</li></ul><h3>Dấu Hiệu Cần Liên Hệ Ngay IVY</h3><ul><li>Sưng quá mức sau 48 giờ</li><li>Chảy mủ, dịch vàng</li><li>Đỏ lan rộng ra ngoài chân mày</li><li>Đau nhiều bất thường</li><li>Sốt</li></ul><h3>Câu Hỏi Thường Gặp</h3><p><strong>Q: Chân mày có màu quá đậm, có sao không?</strong><br>A: Đừng lo! Màu sẽ nhạt đi 30-40% sau khi lành. Đây là do da đang sưng và vảy che phủ.</p><p><strong>Q: Ngứa quá chịu không nổi, làm sao?</strong><br>A: ĐỪNG GÃI! Chườm lạnh 5 phút hoặc vỗ nhẹ quanh vùng chân mày (không chạm trực tiếp).</p><p><strong>Q: Vảy bong ra để lộ màu rất nhạt?</strong><br>A: Bình thường! Màu sẽ \"trở lại\" sau 1-2 tuần khi da lành hoàn toàn. Touch-up lần 2 sẽ hoàn thiện.</p><p><em>Nhớ đặt lịch touch-up lần 2 tại IVY vào tuần thứ 6-8 để có đôi chân mày hoàn hảo!</em></p>",
      en: "<h2>Why is Microblading Aftercare Important?</h2><p>Many clients think that after microblading is done, it's finished. BUT in reality, how you care for your brows in the first 14 days determines 80% of the final result in terms of color evenness, longevity, and shape.</p><h3>7 Things You MUST NEVER Do</h3><p><strong>1. DO NOT TOUCH YOUR EYEBROWS (except when applying cream)</strong></p><p>Your hands carry bacteria! Touching eyebrows can cause:</p><ul><li>Infection</li><li>Uneven color loss</li><li>Scarring</li></ul><p>Use cotton swabs or applicators when applying healing ointment.</p><p><strong>2. DO NOT GET WATER ON EYEBROWS (first 48 hours)</strong></p><p>In the first 2 days, water will:</p><ul><li>Dilute the pigment</li><li>Cause swelling</li><li>Fade color faster</li></ul><p>When washing face: Use damp cloth to gently wipe areas below and above eyebrows, avoid direct contact.</p><p><strong>3. DO NOT SLEEP ON YOUR FACE/SIDE</strong></p><p>Sleeping on your side or face down will:</p><ul><li>Push pigment out</li><li>Cause uneven color</li><li>Risk infection from pillowcase</li></ul><p>Solution: Sleep on back or slightly elevated, use high pillow to keep head above heart (reduces swelling).</p><p><strong>4. DO NOT PICK, SCRATCH, OR PEEL SCABS</strong></p><p>This is the MOST SERIOUS mistake! Picking scabs early will:</p><ul><li>Pull pigment out → patchy color</li><li>Leave scars</li><li>Fade brows 50-70%</li></ul><p>Scabs will naturally flake off days 5-10. DO NOT INTERFERE!</p><p><strong>5. DO NOT GO IN THE SUN (first 2 weeks)</strong></p><p>UV rays will:</p><ul><li>Darken wounds</li><li>Change brow color (blue, red)</li><li>Increase scarring risk</li></ul><p>If you must go out: Wear wide-brim hat, avoid direct sunlight.</p><p><strong>6. DO NOT APPLY EYEBROW MAKEUP (14 days)</strong></p><p>Makeup contains chemicals that can:</p><ul><li>Cause irritation, inflammation</li><li>Fade pigment</li><li>Cause infection</li></ul><p>When doing eye makeup: Stay 1cm away from eyebrows.</p><p><strong>7. DO NOT EXERCISE, SWIM, OR USE SAUNA</strong></p><p>Sweat + high temperature = disaster for microblading:</p><ul><li>Sweat contains salt → irritates skin</li><li>Pool water contains chlorine → fades color</li><li>Sauna opens pores → pigment leaks out</li></ul><p>Wait at least 14 days before resuming these activities.</p><h3>PROPER CARE ROUTINE</h3><p><strong>Days 1-3: Cleanse & Apply Ointment</strong></p><p><strong>Morning & Night:</strong></p><ol><li>Wash hands with antibacterial soap</li><li>Use cotton swab + saline solution to gently clean eyebrows</li><li>Pat dry with clean tissue</li><li>Apply thin layer of specialized healing ointment (provided)</li></ol><p><strong>Days 4-14: Let Scabs Fall Naturally</strong></p><ul><li>Reduce ointment to 1-2 times daily</li><li>Do not touch scabs</li><li>Continue sun protection</li></ul><h3>After 14 Days: Assess Results</h3><p>Color will lighten 30-40% from initial - this is COMPLETELY NORMAL.</p><p><strong>Touch-up session 2 (weeks 6-8) is MANDATORY to:</strong></p><ul><li>Fill in faded areas</li><li>Adjust shape if needed</li><li>Ensure color lasts 1-2 years</li></ul><h3>Signs to Contact IVY Immediately</h3><ul><li>Excessive swelling after 48 hours</li><li>Pus or yellow discharge</li><li>Redness spreading beyond eyebrows</li><li>Unusual severe pain</li><li>Fever</li></ul><h3>Frequently Asked Questions</h3><p><strong>Q: Eyebrows are too dark, is this okay?</strong><br>A: Don't worry! Color will fade 30-40% after healing. This is due to swelling and scabs covering.</p><p><strong>Q: Unbearable itching, what to do?</strong><br>A: DO NOT SCRATCH! Apply cold compress for 5 minutes or gently pat around eyebrow area (don't touch directly).</p><p><strong>Q: Scabs fell off revealing very light color?</strong><br>A: Normal! Color will \"return\" after 1-2 weeks when skin fully heals. Touch-up session 2 will perfect it.</p><p><em>Remember to book your touch-up session 2 at IVY during weeks 6-8 for perfect eyebrows!</em></p>"
    },
    seo: {
      metaTitle: {
        vi: "Chăm Sóc Sau Microblading: 7 Điều Cấm Kỵ | IVY Spa",
        en: "Microblading Aftercare: 7 Things to Avoid | IVY Spa"
      },
      metaDescription: {
        vi: "Hướng dẫn chi tiết cách chăm sóc sau microblading. 7 điều tuyệt đối không được làm để có chân mày đẹp hoàn hảo. Tư vấn từ chuyên gia IVY.",
        en: "Detailed microblading aftercare guide. 7 things you must never do for perfect eyebrows. Expert advice from IVY."
      },
      keywords: [
        "microblading aftercare",
        "eyebrow care",
        "pmu aftercare",
        "microblading healing",
        "permanent makeup"
      ]
    },
    relatedPosts: [
      "pmu-lips-care-guide",
      "hydrafacial-complete-guide",
      "spa-etiquette-guide"
    ]
  },
  {
    id: "acne-scar-treatment-comparison",
    slug: "acne-scar-treatment-comparison",
    title: {
      vi: "So Sánh 5 Phương Pháp Trị Sẹo Rỗ Hiệu Quả Nhất 2025",
      en: "Comparing 5 Most Effective Acne Scar Treatments 2025"
    },
    excerpt: {
      vi: "Laser CO2, Microneedling, TCA Cross, Subcision hay Filler? Phân tích ưu nhược điểm từng phương pháp để chọn đúng.",
      en: "CO2 Laser, Microneedling, TCA Cross, Subcision or Filler? Analyze pros and cons of each method to choose right."
    },
    featuredImage: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&h=600&fit=crop&q=80",
    category: "treatment-guides",
    author: {
      staffId: "thanh-phan",
      name: "Thanh Phan",
      role: "Brand Director"
    },
    publishedDate: "2025-11-05",
    readTime: 12,
    tags: [
      "acne-scar",
      "laser-co2",
      "microneedling",
      "skin-treatment"
    ],
    featured: false,
    content: {
      vi: "<h2>5 Loại Sẹo Rỗ Phổ Biến</h2><p>Trước khi chọn phương pháp điều trị, cần hiểu loại sẹo của bạn:</p><ul><li><strong>Ice Pick (sẹo dạng V sâu):</strong> Hẹp, sâu như bị đâm kim</li><li><strong>Rolling (sẹo dạng U):</strong> Rộng, tròn, sóng lượn</li><li><strong>Boxcar (sẹo dạng hộp):</strong> Có đáy rõ ràng, góc vuông</li><li><strong>Hypertrophic (sẹo lồi):</strong> Nổi cao lên trên da</li><li><strong>Keloid (sẹo phì đại):</strong> Sẹo lồi lan rộng</li></ul><h3>Phương Pháp 1: Laser CO2 Fractional</h3><p><strong>Cơ Chế:</strong> Tia laser tạo hàng nghìn lỗ vi mô trên da, kích thích sản xuất collagen mới.</p><p><strong>Phù Hợp:</strong> Boxcar scars, Rolling scars vừa đến nặng</p><p><strong>Ưu Điểm:</strong></p><ul><li>Hiệu quả cao (cải thiện 50-80% sau 3-5 buổi)</li><li>Làm sáng da, se lỗ chân lông</li><li>Kết quả lâu dài</li></ul><p><strong>Nhược Điểm:</strong></p><ul><li>Đau (cần gây tê)</li><li>Thời gian nghỉ dưỡng 7-10 ngày</li><li>Không phù hợp da quá sẫm</li><li>Chi phí cao</li></ul><p><strong>Lịch Trình:</strong> 3-5 buổi, cách nhau 4-6 tuần</p><p><strong>Giá:</strong> $300-500/buổi</p><h3>Phương Pháp 2: Microneedling RF</h3><p><strong>Cơ Chế:</strong> Kim vi mô xuyên vào da kết hợp sóng RF (radio frequency) kích thích tái tạo collagen.</p><p><strong>Phù Hợp:</strong> Rolling scars, sẹo nông đến vừa, mọi màu da</p><p><strong>Ưu Điểm:</strong></p><ul><li>An toàn cho da sẫm màu</li><li>Ít đau hơn laser</li><li>Thời gian hồi phục nhanh (3-5 ngày)</li><li>Cải thiện cả chất da (độ đàn hồi, nếp nhăn)</li></ul><p><strong>Nhược Điểm:</strong></p><ul><li>Hiệu quả thấp hơn laser với sẹo sâu</li><li>Cần nhiều buổi hơn</li><li>Không phù hợp Ice Pick scars sâu</li></ul><p><strong>Lịch Trình:</strong> 4-6 buổi, cách nhau 4 tuần</p><p><strong>Giá:</strong> $200-350/buổi</p><h3>Phương Pháp 3: TCA Cross</h3><p><strong>Cơ Chế:</strong> Acid TCA nồng độ cao (70-100%) được chấm trực tiếp vào đáy sẹo, gây tổn thương có kiểm soát để kích thích collagen mới đẩy sẹo lên.</p><p><strong>Phù Hợp:</strong> Ice Pick scars, Boxcar scars sâu</p><p><strong>Ưu Điểm:</strong></p><ul><li>Hiệu quả CAO NHẤT với sẹo Ice Pick</li><li>Chi phí thấp</li><li>Thời gian thực hiện nhanh (15-20 phút)</li><li>Không cần gây tê</li></ul><p><strong>Nhược Điểm:</strong></p><ul><li>Chỉ điều trị được từng sẹo nhỏ lẻ</li><li>Có thể gây tăng sắc tố nếu làm sai</li><li>Cần 3-5 buổi mới thấy rõ</li><li>Yêu cầu kỹ thuật cao (phải làm bởi chuyên gia)</li></ul><p><strong>Lịch Trình:</strong> 3-5 buổi, cách nhau 4-6 tuần</p><p><strong>Giá:</strong> $100-200/buổi</p><h3>Phương Pháp 4: Subcision</h3><p><strong>Cơ Chế:</strong> Kim đặc biệt được đưa vào dưới sẹo để cắt đứt sợi collagen co kéo sẹo xuống, giải phóng sẹo và kích thích collagen mới.</p><p><strong>Phù Hợp:</strong> Rolling scars, Boxcar scars có dính bám sâu</p><p><strong>Ưu Điểm:</strong></p><ul><li>Hiệu quả tức thì (sẹo nâng lên ngay)</li><li>Kết hợp tốt với phương pháp khác (laser, filler)</li><li>Kết quả lâu dài</li></ul><p><strong>Nhược Điểm:</strong></p><ul><li>Có thể bầm tím 1-2 tuần</li><li>Cần gây tê tại chỗ</li><li>Không phù hợp sẹo Ice Pick</li><li>Yêu cầu kỹ thuật cao</li></ul><p><strong>Lịch Trình:</strong> 1-3 buổi, cách nhau 4-6 tuần</p><p><strong>Giá:</strong> $150-300/buổi</p><h3>Phương Pháp 5: Filler (HA Filler)</h3><p><strong>Cơ Chế:</strong> Hyaluronic Acid được tiêm vào dưới sẹo để đẩy sẹo lên ngang bằng mặt da.</p><p><strong>Phù Hợp:</strong> Rolling scars, Boxcar scars nông</p><p><strong>Ưu Điểm:</strong></p><ul><li>Hiệu quả TỨC THÌ (da phẳng ngay sau tiêm)</li><li>Không đau, không nghỉ dưỡng</li><li>An toàn, có thể tiêm lại</li></ul><p><strong>Nhược Điểm:</strong></p><ul><li>TẠM THỜI (6-18 tháng)</li><li>Chi phí cao nếu tiêm thường xuyên</li><li>Không điều trị nguyên nhân</li><li>Không phù hợp sẹo sâu hoặc nhiều</li></ul><p><strong>Lịch Trình:</strong> Tiêm lại sau 6-12 tháng</p><p><strong>Giá:</strong> $400-800/lần (tùy lượng filler)</p><h3>Bảng So Sánh Nhanh</h3><table><tr><th>Phương Pháp</th><th>Hiệu Quả</th><th>Thời Gian Hồi Phục</th><th>Số Buổi</th><th>Giá/Buổi</th></tr><tr><td>Laser CO2</td><td>⭐⭐⭐⭐⭐</td><td>7-10 ngày</td><td>3-5</td><td>$300-500</td></tr><tr><td>Microneedling RF</td><td>⭐⭐⭐⭐</td><td>3-5 ngày</td><td>4-6</td><td>$200-350</td></tr><tr><td>TCA Cross</td><td>⭐⭐⭐⭐⭐ (Ice Pick)</td><td>7-10 ngày</td><td>3-5</td><td>$100-200</td></tr><tr><td>Subcision</td><td>⭐⭐⭐⭐</td><td>1-2 tuần</td><td>1-3</td><td>$150-300</td></tr><tr><td>Filler</td><td>⭐⭐⭐ (tạm thời)</td><td>0 ngày</td><td>Tiêm lại 6-12 tháng</td><td>$400-800</td></tr></table><h3>Phác Đồ Kết Hợp Hiệu Quả Nhất</h3><p><strong>Sẹo Hỗn Hợp (Ice Pick + Rolling + Boxcar):</strong></p><ol><li>TCA Cross cho Ice Pick scars (3 buổi)</li><li>Subcision cho Rolling scars (1-2 buổi)</li><li>Laser CO2 Fractional cho toàn bộ mặt (3 buổi)</li><li>Filler cho sẹo sâu còn lại (nếu cần)</li></ol><p><strong>Thời Gian:</strong> 6-9 tháng<br><strong>Kết Quả:</strong> Cải thiện 70-90%</p><h3>Lưu Ý Quan Trọng</h3><ul><li>Không có phương pháp nào xóa 100% sẹo rỗ</li><li>Kết hợp nhiều phương pháp cho hiệu quả tốt nhất</li><li>Chăm sóc da đúng cách sau điều trị quyết định 50% kết quả</li><li>Chống nắng NGHIÊM NGẶT trong và sau điều trị</li></ul><p><em>Đặt lịch tư vấn miễn phí tại IVY để được bác sĩ phân tích loại sẹo và lên phác đồ điều trị cá nhân hóa!</em></p>",
      en: "<h2>5 Common Types of Acne Scars</h2><p>Before choosing treatment, understand your scar type:</p><ul><li><strong>Ice Pick (V-shaped deep):</strong> Narrow, deep like a pin prick</li><li><strong>Rolling (U-shaped):</strong> Wide, round, wavy</li><li><strong>Boxcar (box-shaped):</strong> Clear base, square edges</li><li><strong>Hypertrophic (raised):</strong> Elevated above skin surface</li><li><strong>Keloid (overgrown):</strong> Raised scars that spread</li></ul><h3>Method 1: CO2 Fractional Laser</h3><p><strong>Mechanism:</strong> Laser creates thousands of micro-holes in skin, stimulating new collagen production.</p><p><strong>Best For:</strong> Boxcar scars, moderate to severe Rolling scars</p><p><strong>Pros:</strong></p><ul><li>Highly effective (50-80% improvement after 3-5 sessions)</li><li>Brightens skin, minimizes pores</li><li>Long-lasting results</li></ul><p><strong>Cons:</strong></p><ul><li>Painful (requires numbing)</li><li>Downtime 7-10 days</li><li>Not suitable for very dark skin</li><li>High cost</li></ul><p><strong>Schedule:</strong> 3-5 sessions, 4-6 weeks apart</p><p><strong>Cost:</strong> $300-500/session</p><h3>Method 2: Microneedling RF</h3><p><strong>Mechanism:</strong> Micro-needles penetrate skin combined with RF (radio frequency) to stimulate collagen regeneration.</p><p><strong>Best For:</strong> Rolling scars, shallow to moderate scars, all skin tones</p><p><strong>Pros:</strong></p><ul><li>Safe for darker skin</li><li>Less painful than laser</li><li>Faster recovery (3-5 days)</li><li>Improves skin quality (elasticity, wrinkles)</li></ul><p><strong>Cons:</strong></p><ul><li>Less effective than laser for deep scars</li><li>Requires more sessions</li><li>Not suitable for deep Ice Pick scars</li></ul><p><strong>Schedule:</strong> 4-6 sessions, 4 weeks apart</p><p><strong>Cost:</strong> $200-350/session</p><h3>Method 3: TCA Cross</h3><p><strong>Mechanism:</strong> High concentration TCA acid (70-100%) applied directly to scar base, causing controlled damage to stimulate new collagen pushing scar up.</p><p><strong>Best For:</strong> Ice Pick scars, deep Boxcar scars</p><p><strong>Pros:</strong></p><ul><li>MOST EFFECTIVE for Ice Pick scars</li><li>Low cost</li><li>Quick procedure (15-20 minutes)</li><li>No numbing needed</li></ul><p><strong>Cons:</strong></p><ul><li>Only treats individual small scars</li><li>May cause hyperpigmentation if done incorrectly</li><li>Requires 3-5 sessions for visible results</li><li>Requires expert technique</li></ul><p><strong>Schedule:</strong> 3-5 sessions, 4-6 weeks apart</p><p><strong>Cost:</strong> $100-200/session</p><h3>Method 4: Subcision</h3><p><strong>Mechanism:</strong> Special needle inserted under scar to cut collagen fibers pulling scar down, releasing scar and stimulating new collagen.</p><p><strong>Best For:</strong> Rolling scars, Boxcar scars with deep tethering</p><p><strong>Pros:</strong></p><ul><li>Immediate effect (scar lifts right away)</li><li>Combines well with other methods (laser, filler)</li><li>Long-lasting results</li></ul><p><strong>Cons:</strong></p><ul><li>May bruise for 1-2 weeks</li><li>Requires local anesthesia</li><li>Not suitable for Ice Pick scars</li><li>Requires expert technique</li></ul><p><strong>Schedule:</strong> 1-3 sessions, 4-6 weeks apart</p><p><strong>Cost:</strong> $150-300/session</p><h3>Method 5: Filler (HA Filler)</h3><p><strong>Mechanism:</strong> Hyaluronic Acid injected under scar to push scar level with skin surface.</p><p><strong>Best For:</strong> Rolling scars, shallow Boxcar scars</p><p><strong>Pros:</strong></p><ul><li>INSTANT results (skin smooths immediately)</li><li>Painless, no downtime</li><li>Safe, can re-inject</li></ul><p><strong>Cons:</strong></p><ul><li>TEMPORARY (6-18 months)</li><li>High cost if frequent injections</li><li>Doesn't treat root cause</li><li>Not suitable for deep or numerous scars</li></ul><p><strong>Schedule:</strong> Re-inject after 6-12 months</p><p><strong>Cost:</strong> $400-800/treatment (depends on filler amount)</p><h3>Quick Comparison Table</h3><table><tr><th>Method</th><th>Effectiveness</th><th>Downtime</th><th>Sessions</th><th>Cost/Session</th></tr><tr><td>CO2 Laser</td><td>⭐⭐⭐⭐⭐</td><td>7-10 days</td><td>3-5</td><td>$300-500</td></tr><tr><td>Microneedling RF</td><td>⭐⭐⭐⭐</td><td>3-5 days</td><td>4-6</td><td>$200-350</td></tr><tr><td>TCA Cross</td><td>⭐⭐⭐⭐⭐ (Ice Pick)</td><td>7-10 days</td><td>3-5</td><td>$100-200</td></tr><tr><td>Subcision</td><td>⭐⭐⭐⭐</td><td>1-2 weeks</td><td>1-3</td><td>$150-300</td></tr><tr><td>Filler</td><td>⭐⭐⭐ (temporary)</td><td>0 days</td><td>Re-inject 6-12 months</td><td>$400-800</td></tr></table><h3>Most Effective Combination Protocol</h3><p><strong>Mixed Scars (Ice Pick + Rolling + Boxcar):</strong></p><ol><li>TCA Cross for Ice Pick scars (3 sessions)</li><li>Subcision for Rolling scars (1-2 sessions)</li><li>CO2 Fractional Laser for entire face (3 sessions)</li><li>Filler for remaining deep scars (if needed)</li></ol><p><strong>Timeline:</strong> 6-9 months<br><strong>Results:</strong> 70-90% improvement</p><h3>Important Notes</h3><ul><li>No method removes 100% of acne scars</li><li>Combining multiple methods yields best results</li><li>Proper post-treatment care determines 50% of results</li><li>STRICT sun protection during and after treatment</li></ul><p><em>Book free consultation at IVY for doctor analysis of scar type and personalized treatment protocol!</em></p>"
    },
    seo: {
      metaTitle: {
        vi: "So Sánh 5 Phương Pháp Trị Sẹo Rỗ Hiệu Quả 2025 | IVY Spa",
        en: "5 Most Effective Acne Scar Treatments Compared 2025 | IVY Spa"
      },
      metaDescription: {
        vi: "Phân tích chi tiết Laser CO2, Microneedling, TCA Cross, Subcision, Filler. Ưu nhược điểm, giá cả, kết quả từ chuyên gia IVY Spa.",
        en: "Detailed analysis of CO2 Laser, Microneedling, TCA Cross, Subcision, Filler. Pros, cons, cost, results from IVY Spa experts."
      },
      keywords: [
        "acne scar treatment",
        "laser co2",
        "microneedling",
        "tca cross",
        "subcision",
        "scar removal"
      ]
    },
    relatedPosts: [
      "laser-pico-pigmentation",
      "hydrafacial-complete-guide",
      "winter-skincare-tips"
    ]
  },
  {
    id: "pmu-lips-care-guide",
    slug: "pmu-lips-care-guide",
    title: {
      vi: "Chăm Sóc Môi Sau Phun PMU: Hướng Dẫn Chi Tiết 7-10 Ngày",
      en: "PMU Lips Aftercare: Detailed 7-10 Day Guide"
    },
    excerpt: {
      vi: "Quy trình chăm sóc sau phun môi PMU từng giai đoạn. Điều nên làm, không nên làm để môi đều màu, lâu phai.",
      en: "Step-by-step PMU lips aftercare process. What to do and avoid for even, long-lasting lip color."
    },
    featuredImage: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&h=600&fit=crop&q=80",
    category: "skincare-tips",
    author: {
      staffId: "ivy-nguyen",
      name: "Ivy Nguyễn",
      role: "Founder & CEO"
    },
    publishedDate: "2025-11-06",
    readTime: 7,
    tags: [
      "pmu-lips",
      "permanent-makeup",
      "lip-care",
      "aftercare"
    ],
    featured: false,
    content: {
      vi: "<h2>5 Giai Đoạn Lành Môi PMU</h2><p><strong>Ngày 1-2: Giai Đoạn Sưng & Đậm Màu</strong><br>Môi sưng nhẹ, màu RẤT đậm (đậm hơn dự kiến 40-50%). HOÀN TOÀN BÌNH THƯỜNG!</p><p><strong>Chăm sóc:</strong> Thoa kem dưỡng mỏng 4-5 lần/ngày, uống nhiều nước qua ống hút.</p><p><strong>Ngày 3-4: Giai Đoạn Khô & Căng</strong><br>Môi bắt đầu khô, căng, có vảy mỏng hình thành.</p><p><strong>Chăm sóc:</strong> TĂNG tần suất thoa kem lên 6-8 lần/ngày. KHÔNG GÃI hoặc BÓC VẢY!</p><p><strong>Ngày 5-7: Giai Đoạn Bong Vảy</strong><br>Vảy bắt đầu bong ra tự nhiên. Môi có thể trông lốm đốm, màu nhạt đi.</p><p><strong>Chăm sóc:</strong> ĐỂ vảy tự bong. Thoa kem dưỡng ẩm thường xuyên.</p><p><strong>Ngày 8-10: Giai Đoạn Hồi Phục</strong><br>Vảy đã bong hết, môi mềm mại trở lại nhưng màu RẤT NHẠT (nhạt 50-70%).</p><p><strong>Chăm sóc:</strong> Giảm tần suất thoa kem xuống 3-4 lần/ngày.</p><p><strong>Tuần 2-4: Giai Đoạn Màu Trở Lại</strong><br>Màu dần \"nổi\" lên từ lớp da sâu. Đây là lúc thấy kết quả thật sự!</p><h3>7 Điều TUYỆT ĐỐI KHÔNG Làm</h3><ol><li>KHÔNG hôn, cọ sát môi (7 ngày đầu)</li><li>KHÔNG ăn đồ cay, nóng, chua (gây kích ứng)</li><li>KHÔNG uống rượu, bia (làm chậm lành vết thương)</li><li>KHÔNG tẩy tế bào chết môi (1 tháng)</li><li>KHÔNG son, lip gloss (10 ngày đầu)</li><li>KHÔNG tắm hơi, bơi (14 ngày)</li><li>KHÔNG dùng ống hút giấy (ma sát)</li></ol><h3>Thực Đơn Nên & Không Nên</h3><p><strong>NÊN ĂN:</strong> Súp ấm, cháo, sinh tố, sữa chua, trứng luộc, thịt mềm</p><p><strong>KHÔNG NÊN:</strong> Bún/phở nóng, lẩu, kim chi, chanh, coca, cafe đen</p><h3>Sản Phẩm Chăm Sóc Môi</h3><ul><li><strong>Ngày 1-10:</strong> Kem dưỡng chuyên dụng (IVY cung cấp)</li><li><strong>Sau 10 ngày:</strong> Son dưỡng không mùi (Vaseline, Aquaphor)</li><li><strong>Sau 1 tháng:</strong> Có thể dùng son màu, lip gloss</li></ul><p><em>Touch-up lần 2 sau 6-8 tuần là BẮT BUỘC để màu đẹp và bền 2-3 năm!</em></p>",
      en: "<h2>5 Stages of PMU Lips Healing</h2><p><strong>Days 1-2: Swelling & Dark Color Stage</strong><br>Slight lip swelling, color VERY dark (40-50% darker than expected). COMPLETELY NORMAL!</p><p><strong>Care:</strong> Apply thin layer of ointment 4-5 times/day, drink water through straw.</p><p><strong>Days 3-4: Dry & Tight Stage</strong><br>Lips start to dry, tighten, thin scabs forming.</p><p><strong>Care:</strong> INCREASE ointment frequency to 6-8 times/day. DO NOT scratch or peel scabs!</p><p><strong>Days 5-7: Scabbing Stage</strong><br>Scabs start to naturally flake off. Lips may look patchy, color fades.</p><p><strong>Care:</strong> LET scabs fall off naturally. Keep lips moisturized.</p><p><strong>Days 8-10: Recovery Stage</strong><br>Scabs completely gone, lips soft again but color VERY LIGHT (50-70% faded).</p><p><strong>Care:</strong> Reduce ointment to 3-4 times/day.</p><p><strong>Weeks 2-4: Color Return Stage</strong><br>Color gradually \"emerges\" from deeper skin layers. This is when you see true results!</p><h3>7 Things You MUST NOT Do</h3><ol><li>NO kissing, rubbing lips (first 7 days)</li><li>NO spicy, hot, acidic foods (causes irritation)</li><li>NO alcohol (slows healing)</li><li>NO lip scrubs (1 month)</li><li>NO lipstick, lip gloss (first 10 days)</li><li>NO sauna, swimming (14 days)</li><li>NO paper straws (friction)</li></ol><h3>Food Do's & Don'ts</h3><p><strong>DO EAT:</strong> Warm soup, porridge, smoothies, yogurt, soft-boiled eggs, tender meat</p><p><strong>AVOID:</strong> Hot noodles, hot pot, kimchi, lemon, soda, black coffee</p><h3>Lip Care Products</h3><ul><li><strong>Days 1-10:</strong> Specialized healing ointment (provided by IVY)</li><li><strong>After 10 days:</strong> Unscented lip balm (Vaseline, Aquaphor)</li><li><strong>After 1 month:</strong> Can use colored lipstick, lip gloss</li></ul><p><em>Touch-up session 2 after 6-8 weeks is MANDATORY for beautiful color lasting 2-3 years!</em></p>"
    },
    seo: {
      metaTitle: {
        vi: "Chăm Sóc Môi Sau Phun PMU: Hướng Dẫn Chi Tiết | IVY Spa",
        en: "PMU Lips Aftercare: Complete Guide | IVY Spa"
      },
      metaDescription: {
        vi: "Hướng dẫn chăm sóc môi sau phun PMU theo từng giai đoạn. 7 điều tuyệt đối không làm, thực đơn nên tránh từ chuyên gia IVY.",
        en: "Stage-by-stage PMU lips aftercare guide. 7 things to never do, foods to avoid from IVY experts."
      },
      keywords: [
        "pmu lips aftercare",
        "permanent makeup lips",
        "lip blushing care",
        "pmu healing",
        "lip tattoo aftercare"
      ]
    },
    relatedPosts: [
      "microblading-aftercare-guide",
      "hydrafacial-complete-guide",
      "bridal-beauty-timeline"
    ]
  },
  {
    id: "lash-extension-maintenance",
    slug: "lash-extension-maintenance",
    title: {
      vi: "7 Bí Quyết Giữ Mi Nối Bền Đẹp Từ 6-8 Tuần",
      en: "7 Secrets to Keep Lash Extensions Beautiful for 6-8 Weeks"
    },
    excerpt: {
      vi: "Cách làm sạch, ngủ, trang điểm đúng cách để mi nối giữ được lâu và đẹp như mới nối.",
      en: "Proper cleaning, sleeping, and makeup techniques to keep lash extensions lasting long and looking fresh."
    },
    featuredImage: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&h=600&fit=crop&q=80",
    category: "beauty-trends",
    author: {
      staffId: "thanh-phan",
      name: "Thanh Phan",
      role: "Brand Director"
    },
    publishedDate: "2025-11-04",
    readTime: 6,
    tags: [
      "lash-extensions",
      "eyelash-care",
      "beauty-tips",
      "maintenance"
    ],
    featured: false,
    content: {
      vi: "<h2>Tại Sao Mi Nối Rụng Nhanh?</h2><p>4 nguyên nhân chính:</p><ul><li>Rửa mặt sai cách (dầu, xà phòng mạnh)</li><li>Nằm úp mặt vào gối</li><li>Không làm sạch keo dính từ mi tự nhiên</li><li>Sờ, gãi, chải quá nhiều</li></ul><h3>7 Bí Quyết Giữ Mi Bền</h3><p><strong>1. Rửa Mi Đúng Cách - Hàng Ngày</strong></p><ul><li>Dùng sữa rửa mặt KHÔNG DẦU cho mi nối</li><li>Rửa nhẹ nhàng theo hướng từ gốc → ngọn</li><li>Làm sạch 2 lần/ngày (sáng & tối)</li><li>Dùng chổi mi mềm để loại bỏ bụi bẩn</li></ul><p><strong>2. Sấy & Chải Mi Sau Mỗi Lần Rửa</strong></p><ul><li>Vỗ nhẹ bằng khăn giấy (KHÔNG lau)</li><li>Sấy khô bằng quạt nhỏ (chế độ mát)</li><li>Chải mi bằng spoolie brush khi đã khô</li></ul><p><strong>3. Ngủ Đúng Tư Thế</strong></p><ul><li>Nằm ngửa hoặc nghiêng nhẹ</li><li>Dùng gối lụa (ít ma sát)</li><li>TRÁNH úp mặt vào gối → mi bẻ cong, rụng hàng loạt</li></ul><p><strong>4. Tránh Dầu & Kem Makeup Quá Đậm</strong></p><ul><li>Kem dưỡng mắt: thoa DƯỚI mi dưới, tránh mi trên</li><li>Tẩy trang: dùng loại nước, KHÔNG dầu</li><li>Mascara: KHÔNG NÊN (nếu bắt buộc: chỉ thoa 1/3 đuôi mi)</li></ul><p><strong>5. Không Xông Hơi, Sauna Quá Nhiều</strong></p><ul><li>Nhiệt độ cao + hơi nước = keo dễ rã</li><li>Nếu phải đi: đeo kính bảo vệ hoặc hạn chế 1 lần/tuần</li></ul><p><strong>6. Đặt Lịch Fill Mi Đúng Hạn</strong></p><ul><li>Fill lần 1: sau 2-3 tuần</li><li>Fill định kỳ: mỗi 3-4 tuần</li><li>KHÔNG để quá 5 tuần → mi thưa, khó fill</li></ul><p><strong>7. Không Kéo, Giật, Tự Gỡ Mi</strong></p><ul><li>Tự gỡ = kéo cả mi thật rụng theo → mi thưa lâu dài</li><li>Đến IVY để gỡ chuyên nghiệp nếu muốn ngưng</li></ul><h3>Sản Phẩm Nên Có</h3><ul><li>Sữa rửa mặt không dầu cho mi nối ($15-25)</li><li>Chổi mi spoolie ($5-10)</li><li>Sealant/coating mi (tùy chọn, $20-30)</li><li>Gối lụa ($30-50)</li></ul><p><em>Nhớ đặt lịch fill mi tại IVY đúng hạn để mi luôn dày đẹp!</em></p>",
      en: "<h2>Why Do Lash Extensions Fall Out Fast?</h2><p>4 main reasons:</p><ul><li>Wrong face washing (oil, harsh soap)</li><li>Sleeping face-down on pillow</li><li>Not cleaning residue from natural lashes</li><li>Touching, rubbing, brushing too much</li></ul><h3>7 Secrets to Long-Lasting Lashes</h3><p><strong>1. Wash Lashes Correctly - Daily</strong></p><ul><li>Use OIL-FREE lash extension cleanser</li><li>Wash gently from root → tip</li><li>Clean 2 times/day (morning & night)</li><li>Use soft lash brush to remove debris</li></ul><p><strong>2. Dry & Brush After Each Wash</strong></p><ul><li>Pat gently with tissue (DO NOT rub)</li><li>Air dry with small fan (cool setting)</li><li>Brush with spoolie brush when dry</li></ul><p><strong>3. Sleep in Correct Position</strong></p><ul><li>Sleep on back or slight side</li><li>Use silk pillowcase (less friction)</li><li>AVOID face-down → lashes bend, fall out in batches</li></ul><p><strong>4. Avoid Oil & Heavy Makeup</strong></p><ul><li>Eye cream: apply BELOW lower lashes, avoid upper</li><li>Makeup remover: use water-based, NO oil</li><li>Mascara: NOT RECOMMENDED (if must: only tip 1/3)</li></ul><p><strong>5. Limit Sauna & Steam</strong></p><ul><li>High heat + steam = adhesive weakens</li><li>If must go: wear protective goggles or limit to once/week</li></ul><p><strong>6. Schedule Fill Appointments On Time</strong></p><ul><li>First fill: after 2-3 weeks</li><li>Regular fills: every 3-4 weeks</li><li>DON'T wait over 5 weeks → sparse lashes, hard to fill</li></ul><p><strong>7. Don't Pull, Tug, or Self-Remove</strong></p><ul><li>Self-removal = pulls natural lashes too → long-term thinning</li><li>Visit IVY for professional removal if stopping</li></ul><h3>Must-Have Products</h3><ul><li>Oil-free lash extension cleanser ($15-25)</li><li>Spoolie brush ($5-10)</li><li>Lash sealant/coating (optional, $20-30)</li><li>Silk pillowcase ($30-50)</li></ul><p><em>Remember to book lash fill at IVY on time for consistently full, beautiful lashes!</em></p>"
    },
    seo: {
      metaTitle: {
        vi: "7 Bí Quyết Giữ Mi Nối Bền Đẹp 6-8 Tuần | IVY Spa",
        en: "7 Secrets for Long-Lasting Lash Extensions | IVY Spa"
      },
      metaDescription: {
        vi: "Hướng dẫn chăm sóc mi nối đúng cách. Cách rửa, ngủ, trang điểm để mi bền đẹp 6-8 tuần từ chuyên gia IVY.",
        en: "Proper lash extension care guide. Washing, sleeping, makeup tips for 6-8 week retention from IVY experts."
      },
      keywords: [
        "lash extensions care",
        "eyelash extension maintenance",
        "lash retention",
        "lash washing",
        "beauty tips"
      ]
    },
    relatedPosts: [
      "pmu-lips-care-guide",
      "bridal-beauty-timeline",
      "spa-etiquette-guide"
    ]
  },
  {
    id: "anti-aging-facial-options",
    slug: "anti-aging-facial-options",
    title: {
      vi: "4 Phương Pháp Facial Chống Lão Hóa Phổ Biến Nhất 2025",
      en: "4 Most Popular Anti-Aging Facial Methods 2025"
    },
    excerpt: {
      vi: "So sánh HydraFacial, Microcurrent, LED Therapy và Chemical Peel. Phương pháp nào phù hợp với bạn?",
      en: "Comparing HydraFacial, Microcurrent, LED Therapy and Chemical Peel. Which method suits you?"
    },
    featuredImage: "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=800&h=600&fit=crop&q=80",
    category: "treatment-guides",
    author: {
      staffId: "ivy-nguyen",
      name: "Ivy Nguyễn",
      role: "Founder & CEO"
    },
    publishedDate: "2025-11-03",
    readTime: 9,
    tags: [
      "anti-aging",
      "facial-treatment",
      "wrinkle-reduction",
      "collagen",
      "skincare"
    ],
    featured: false,
    content: {
      vi: "<h2>Phương Pháp 1: HydraFacial</h2><p><strong>Ưu điểm:</strong> Hiệu quả tức thì, không đau, phù hợp mọi loại da, cải thiện độ ẩm và độ sáng.</p><p><strong>Nhược điểm:</strong> Cần làm thường xuyên (1 lần/tháng), chi phí tích lũy cao.</p><p><strong>Phù hợp:</strong> Da khô, lão hóa nhẹ đến trung bình, muốn kết quả nhanh không downtime.</p><h2>Phương Pháp 2: Microcurrent Facial</h2><p><strong>Ưu điểm:</strong> Nâng cơ, giảm chảy xệ, tăng sản xuất collagen tự nhiên, không đau.</p><p><strong>Nhược điểm:</strong> Cần 6-10 buổi mới thấy rõ, kết quả tích lũy.</p><p><strong>Phù hợp:</strong> Da chảy xệ, mất đàn hồi, muốn lift tự nhiên không phẫu thuật.</p><h2>Phương Pháp 3: LED Light Therapy</h2><p><strong>Ưu điểm:</strong> An toàn, không xâm lấn, kích thích collagen (đỏ) và diệt khuẩn (xanh), thư giãn.</p><p><strong>Nhược điểm:</strong> Hiệu quả chậm (cần 8-12 tuần), không dramatic như laser.</p><p><strong>Phù hợp:</strong> Da nhạy cảm, mụn nhẹ, lão hóa sớm, muốn phương pháp gentle.</p><h2>Phương Pháp 4: Chemical Peel</h2><p><strong>Ưu điểm:</strong> Tẩy tế bào chết sâu, làm sáng da, giảm nếp nhăn rõ rệt, giá hợp lý.</p><p><strong>Nhược điểm:</strong> Bong vảy 3-7 ngày, không phù hợp da nhạy cảm hoặc đang bị kích ứng.</p><p><strong>Phù hợp:</strong> Da dầu, tàn nhang, nám, lão hóa trung bình đến nặng.</p><h3>Bảng So Sánh</h3><table><tr><th>Phương Pháp</th><th>Giá/Buổi</th><th>Downtime</th><th>Hiệu Quả</th></tr><tr><td>HydraFacial</td><td>$200-350</td><td>0</td><td>Tức thì</td></tr><tr><td>Microcurrent</td><td>$150-250</td><td>0</td><td>Tích lũy</td></tr><tr><td>LED Therapy</td><td>$80-150</td><td>0</td><td>Chậm</td></tr><tr><td>Chemical Peel</td><td>$120-300</td><td>3-7 ngày</td><td>Cao</td></tr></table><p><em>Tư vấn miễn phí tại IVY để chọn phương pháp phù hợp!</em></p>",
      en: "<h2>Method 1: HydraFacial</h2><p><strong>Pros:</strong> Instant results, painless, suitable for all skin types, improves hydration and brightness.</p><p><strong>Cons:</strong> Requires regular treatments (monthly), cumulative cost high.</p><p><strong>Best For:</strong> Dry skin, mild to moderate aging, want fast results with no downtime.</p><h2>Method 2: Microcurrent Facial</h2><p><strong>Pros:</strong> Lifts muscles, reduces sagging, boosts natural collagen, painless.</p><p><strong>Cons:</strong> Needs 6-10 sessions for visible results, cumulative effect.</p><p><strong>Best For:</strong> Sagging skin, loss of elasticity, want natural lift without surgery.</p><h2>Method 3: LED Light Therapy</h2><p><strong>Pros:</strong> Safe, non-invasive, stimulates collagen (red) and kills bacteria (blue), relaxing.</p><p><strong>Cons:</strong> Slow results (needs 8-12 weeks), not as dramatic as laser.</p><p><strong>Best For:</strong> Sensitive skin, mild acne, early aging, want gentle method.</p><h2>Method 4: Chemical Peel</h2><p><strong>Pros:</strong> Deep exfoliation, brightens skin, reduces wrinkles significantly, affordable.</p><p><strong>Cons:</strong> Peeling 3-7 days, not suitable for sensitive or irritated skin.</p><p><strong>Best For:</strong> Oily skin, freckles, melasma, moderate to severe aging.</p><h3>Comparison Table</h3><table><tr><th>Method</th><th>Cost/Session</th><th>Downtime</th><th>Results</th></tr><tr><td>HydraFacial</td><td>$200-350</td><td>0</td><td>Instant</td></tr><tr><td>Microcurrent</td><td>$150-250</td><td>0</td><td>Cumulative</td></tr><tr><td>LED Therapy</td><td>$80-150</td><td>0</td><td>Slow</td></tr><tr><td>Chemical Peel</td><td>$120-300</td><td>3-7 days</td><td>High</td></tr></table><p><em>Free consultation at IVY to choose the right method!</em></p>"
    },
    seo: {
      metaTitle: {
        vi: "4 Phương Pháp Facial Chống Lão Hóa Phổ Biến 2025 | IVY Spa",
        en: "4 Most Popular Anti-Aging Facial Methods 2025 | IVY Spa"
      },
      metaDescription: {
        vi: "So sánh chi tiết HydraFacial, Microcurrent, LED Therapy, Chemical Peel. Ưu nhược điểm, giá cả, downtime từ chuyên gia IVY.",
        en: "Detailed comparison of HydraFacial, Microcurrent, LED Therapy, Chemical Peel. Pros, cons, cost, downtime from IVY experts."
      },
      keywords: [
        "anti-aging facial",
        "hydrafacial",
        "microcurrent",
        "led therapy",
        "chemical peel",
        "wrinkle treatment"
      ]
    },
    relatedPosts: [
      "hydrafacial-complete-guide",
      "laser-pico-pigmentation",
      "winter-skincare-tips"
    ]
  },
  {
    id: "winter-skincare-tips",
    slug: "winter-skincare-tips",
    title: {
      vi: "8 Tips Chăm Sóc Da Mùa Đông Để Da Không Khô Nẻ",
      en: "8 Winter Skincare Tips to Prevent Dry, Cracked Skin"
    },
    excerpt: {
      vi: "Hướng dẫn chi tiết cách chăm sóc da mùa đông. Sản phẩm, thói quen cần thay đổi để da luôn ẩm mượt.",
      en: "Detailed winter skincare guide. Products and habits to change for always-moisturized skin."
    },
    featuredImage: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=800&h=600&fit=crop&q=80",
    category: "skincare-tips",
    author: {
      staffId: "thanh-phan",
      name: "Thanh Phan",
      role: "Brand Director"
    },
    publishedDate: "2025-11-02",
    readTime: 7,
    tags: [
      "winter-skincare",
      "dry-skin",
      "moisturizer",
      "seasonal-care",
      "hydration"
    ],
    featured: false,
    content: {
      vi: "<h2>8 Tips Chăm Sóc Da Mùa Đông</h2><p><strong>1. Dùng Máy Tạo Ẩm (Humidifier)</strong><br>Đặt trong phòng ngủ để độ ẩm duy trì 40-60%. Giảm mất nước qua da lên tới 30%.</p><p><strong>2. Chuyển Sang Sữa Rửa Mặt Dạng Kem</strong><br>Tránh gel/foam tạo bọt nhiều. Chọn cleanser có ceramide hoặc glycerin.</p><p><strong>3. Tăng Độ Dày Của Kem Dưỡng</strong><br>Từ lotion → cream → balm. Thoa trong 3 phút sau khi rửa mặt (da còn ẩm).</p><p><strong>4. Thêm Serum Hyaluronic Acid</strong><br>Thoa lên da ẩm, sau đó seal bằng kem dưỡng để lock moisture.</p><p><strong>5. Đừng Bỏ Qua Kem Chống Nắng</strong><br>Tia UV mùa đông vẫn gây lão hóa. Dùng SPF 30+ có thêm ceramide.</p><p><strong>6. Tắm Nước Ấm (KHÔNG NÓNG)</strong><br>Nước quá nóng = da mất dầu tự nhiên → khô hơn. Giảm thời gian tắm xuống 5-10 phút.</p><p><strong>7. Tẩy Tế Bào Chết Nhẹ Nhàng</strong><br>1 lần/tuần với BHA/PHA (tránh AHA gây khô). Sau đó dưỡng ẩm kỹ.</p><p><strong>8. Uống Đủ Nước</strong><br>2-3 lít/ngày. Ăn thực phẩm giàu omega-3 (cá hồi, quả óc chó).</p><h3>Sản Phẩm Nên Có Mùa Đông</h3><ul><li>Cleanser dạng kem (CeraVe, La Roche-Posay)</li><li>Hyaluronic Acid Serum (The Ordinary, Vichy)</li><li>Kem dưỡng dạng cream/balm (Eucerin, Vanicream)</li><li>Sleeping mask (Laneige, Sulwhasoo)</li><li>Kem chống nắng có ceramide (EltaMD, Supergoop)</li></ul><p><em>Đặt lịch HydraFacial tại IVY để cấp ẩm sâu cho da mùa đông!</em></p>",
      en: "<h2>8 Winter Skincare Tips</h2><p><strong>1. Use Humidifier</strong><br>Place in bedroom to maintain 40-60% humidity. Reduces water loss through skin by up to 30%.</p><p><strong>2. Switch to Cream Cleanser</strong><br>Avoid gel/foam cleansers. Choose cleanser with ceramides or glycerin.</p><p><strong>3. Increase Moisturizer Thickness</strong><br>From lotion → cream → balm. Apply within 3 minutes after washing (skin still damp).</p><p><strong>4. Add Hyaluronic Acid Serum</strong><br>Apply to damp skin, then seal with moisturizer to lock moisture.</p><p><strong>5. Don't Skip Sunscreen</strong><br>Winter UV still causes aging. Use SPF 30+ with added ceramides.</p><p><strong>6. Shower with Warm (NOT HOT) Water</strong><br>Too-hot water = skin loses natural oils → drier. Reduce shower time to 5-10 minutes.</p><p><strong>7. Gentle Exfoliation</strong><br>Once/week with BHA/PHA (avoid drying AHA). Follow with thorough moisturizing.</p><p><strong>8. Drink Enough Water</strong><br>2-3 liters/day. Eat omega-3 rich foods (salmon, walnuts).</p><h3>Must-Have Winter Products</h3><ul><li>Cream cleanser (CeraVe, La Roche-Posay)</li><li>Hyaluronic Acid Serum (The Ordinary, Vichy)</li><li>Cream/balm moisturizer (Eucerin, Vanicream)</li><li>Sleeping mask (Laneige, Sulwhasoo)</li><li>Sunscreen with ceramides (EltaMD, Supergoop)</li></ul><p><em>Book HydraFacial at IVY for deep winter skin hydration!</em></p>"
    },
    seo: {
      metaTitle: {
        vi: "8 Tips Chăm Sóc Da Mùa Đông Hiệu Quả | IVY Spa",
        en: "8 Effective Winter Skincare Tips | IVY Spa"
      },
      metaDescription: {
        vi: "Hướng dẫn chi tiết chăm sóc da mùa đông. Sản phẩm, thói quen cần thay đổi để da không khô nẻ từ chuyên gia IVY.",
        en: "Detailed winter skincare guide. Products and habits to prevent dry, cracked skin from IVY experts."
      },
      keywords: [
        "winter skincare",
        "dry skin care",
        "winter moisturizer",
        "hydration tips",
        "seasonal skincare"
      ]
    },
    relatedPosts: [
      "hydrafacial-complete-guide",
      "anti-aging-facial-options",
      "laser-pico-pigmentation"
    ]
  },
  {
    id: "spa-etiquette-guide",
    slug: "spa-etiquette-guide",
    title: {
      vi: "10 Điều Nên Biết Trước Khi Đến Spa Lần Đầu",
      en: "10 Things to Know Before Your First Spa Visit"
    },
    excerpt: {
      vi: "Hướng dẫn spa etiquette để bạn tận hưởng trải nghiệm spa tốt nhất. Từ chuẩn bị trước đến tip sau.",
      en: "Spa etiquette guide for the best experience. From pre-visit prep to post-service tipping."
    },
    featuredImage: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=600&fit=crop&q=80",
    category: "spa-wellness",
    author: {
      staffId: "ivy-nguyen",
      name: "Ivy Nguyễn",
      role: "Founder & CEO"
    },
    publishedDate: "2025-11-01",
    readTime: 6,
    tags: [
      "spa-etiquette",
      "spa-tips",
      "relaxation",
      "wellness",
      "first-time-spa"
    ],
    featured: false,
    content: {
      vi: "<h2>10 Điều Spa Etiquette Cần Biết</h2><p><strong>1. Đến Sớm 10-15 Phút</strong><br>Thời gian check-in, thay đồ, thư giãn trước treatment.</p><p><strong>2. Tắt/Im Lặng Điện Thoại</strong><br>Spa là không gian yên tĩnh cho tất cả khách.</p><p><strong>3. Tắm Trước Khi Đến</strong><br>Tôn trọng therapist và khách hàng khác.</p><p><strong>4. Thông Báo Tình Trạng Sức Khỏe</strong><br>Dị ứng, mang thai, đang dùng thuốc, vết thương.</p><p><strong>5. Giao Tiếp Về Áp Lực/Nhiệt Độ</strong><br>Đừng chịu đựng nếu không thoải mái. Nói ngay!</p><p><strong>6. Tôn Trọng Ranh Giới Cá Nhân</strong><br>Therapist sẽ hướng dẫn về trang phục (thường chỉ giữ lại underwear hoặc nude với khăn che).</p><p><strong>7. Không Nói Chuyện Nhiều</strong><br>Trừ khi therapist chủ động. Đa số khách muốn im lặng thư giãn.</p><p><strong>8. Tip 15-20%</strong><br>Tùy chất lượng dịch vụ. Cash ưu tiên.</p><p><strong>9. Hủy Lịch Trước 24 Giờ</strong><br>Tránh phí hủy hoặc mất deposit.</p><p><strong>10. Không Mang Đồ Giá Trị</strong><br>Để trang sức, ví tại nhà hoặc gửi tủ khóa.</p><h3>Checklist Chuẩn Bị</h3><ul><li>Tắm sạch trước khi đến</li><li>Không dùng nước hoa đậm</li><li>Tháo trang sức</li><li>Mang theo quần áo thoải mái để mặc sau</li><li>Đến đúng giờ (10-15 phút sớm)</li></ul><p><em>Đặt lịch trải nghiệm spa đầu tiên tại IVY - chúng tôi sẽ hướng dẫn tận tình!</em></p>",
      en: "<h2>10 Spa Etiquette Rules</h2><p><strong>1. Arrive 10-15 Minutes Early</strong><br>Time for check-in, changing, relaxing before treatment.</p><p><strong>2. Turn Off/Silence Phone</strong><br>Spa is a quiet space for all guests.</p><p><strong>3. Shower Before Arrival</strong><br>Respect for therapist and other guests.</p><p><strong>4. Disclose Health Conditions</strong><br>Allergies, pregnancy, medications, injuries.</p><p><strong>5. Communicate About Pressure/Temperature</strong><br>Don't endure discomfort. Speak up!</p><p><strong>6. Respect Personal Boundaries</strong><br>Therapist will guide on attire (usually keep underwear or nude with towel draping).</p><p><strong>7. Limit Conversation</strong><br>Unless therapist initiates. Most guests prefer quiet relaxation.</p><p><strong>8. Tip 15-20%</strong><br>Based on service quality. Cash preferred.</p><p><strong>9. Cancel 24 Hours in Advance</strong><br>Avoid cancellation fee or lost deposit.</p><p><strong>10. Don't Bring Valuables</strong><br>Leave jewelry, wallet at home or use locked locker.</p><h3>Preparation Checklist</h3><ul><li>Shower before arrival</li><li>Don't wear strong perfume</li><li>Remove jewelry</li><li>Bring comfortable clothes for after</li><li>Arrive on time (10-15 min early)</li></ul><p><em>Book your first spa experience at IVY - we'll guide you every step!</em></p>"
    },
    seo: {
      metaTitle: {
        vi: "10 Điều Spa Etiquette Nên Biết Trước Khi Đến Spa | IVY",
        en: "10 Spa Etiquette Rules Before Your Visit | IVY Spa"
      },
      metaDescription: {
        vi: "Hướng dẫn đầy đủ spa etiquette cho lần đầu. Chuẩn bị, giao tiếp, tip và những điều cần tránh tại IVY Spa.",
        en: "Complete spa etiquette guide for first-timers. Prep, communication, tipping and what to avoid at IVY Spa."
      },
      keywords: [
        "spa etiquette",
        "spa tips",
        "first spa visit",
        "spa rules",
        "wellness etiquette"
      ]
    },
    relatedPosts: [
      "bridal-beauty-timeline",
      "pmu-lips-care-guide",
      "lash-extension-maintenance"
    ]
  },
  {
    id: "bridal-beauty-timeline",
    slug: "bridal-beauty-timeline",
    title: {
      vi: "Lịch Trình Làm Đẹp Cô Dâu: 6 Tháng Trước Đám Cưới",
      en: "Bridal Beauty Timeline: 6 Months Before Wedding"
    },
    excerpt: {
      vi: "Lộ trình làm đẹp từ 6 tháng trước đám cưới. Liệu trình nào, khi nào làm để đẹp nhất ngày cưới.",
      en: "Beauty roadmap from 6 months before wedding. Which treatments, when to do for best wedding day look."
    },
    featuredImage: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&h=600&fit=crop&q=80",
    category: "beauty-trends",
    author: {
      staffId: "thanh-phan",
      name: "Thanh Phan",
      role: "Brand Director"
    },
    publishedDate: "2025-11-07",
    readTime: 10,
    tags: [
      "bridal-beauty",
      "wedding-prep",
      "beauty-timeline",
      "pre-wedding",
      "bride"
    ],
    featured: true,
    content: {
      vi: "<h2>Lịch Trình 6 Tháng</h2><h3>6 Tháng Trước (T-6 Months)</h3><p><strong>Làm:</strong> Tư vấn toàn diện với chuyên gia, lên phác đồ điều trị da, trial makeup/hair lần 1</p><p><strong>Treatments:</strong> Bắt đầu laser trị nám/sẹo (cần 3-5 buổi), whitening treatments</p><h3>4-5 Tháng Trước (T-4/5 Months)</h3><p><strong>Làm:</strong> HydraFacial định kỳ (1 lần/tháng), bắt đầu chăm sóc cơ thể (body scrub, massage)</p><p><strong>PMU:</strong> Phun mày/môi/mí (nếu có) - CẦN làm sớm để lành hoàn toàn</p><h3>3 Tháng Trước (T-3 Months)</h3><p><strong>Làm:</strong> Nối mi (nếu muốn), chăm sóc tóc (treatment, cắt tỉa)</p><p><strong>Body:</strong> Bắt đầu waxing/laser triệt lông nếu cần</p><h3>2 Tháng Trước (T-2 Months)</h3><p><strong>Làm:</strong> Trial makeup/hair lần 2 (final), teeth whitening</p><p><strong>Nails:</strong> Thử gel/acrylic để tìm style ưng ý</p><h3>1 Tháng Trước (T-1 Month)</h3><p><strong>Làm:</strong> HydraFacial, body scrub, massage toàn thân</p><p><strong>KHÔNG làm:</strong> Thử treatments mới (nguy cơ dị ứng!)</p><h3>1-2 Tuần Trước (T-1/2 Weeks)</h3><p><strong>Làm:</strong> Facial nhẹ nhàng, waxing lần cuối, nails, eyelash lift (nếu không nối mi)</p><p><strong>Tránh:</strong> Laser, chemical peel, retinol</p><h3>2-3 Ngày Trước (T-2/3 Days)</h3><p><strong>Làm:</strong> Chăm sóc da tại nhà (mask, serum), nghỉ ngơi đủ giấc, uống nhiều nước</p><p><strong>KHÔNG làm:</strong> Thử sản phẩm mới!</p><h3>Ngày Cưới (Wedding Day)</h3><p><strong>Sáng:</strong> Rửa mặt nhẹ nhàng, thoa kem dưỡng ẩm, primer</p><p><strong>Makeup/Hair:</strong> 3-4 giờ trước ceremony</p><h3>Checklist Cô Dâu</h3><table><tr><th>Thời Gian</th><th>Treatment</th><th>Ghi Chú</th></tr><tr><td>T-6 months</td><td>Laser trị nám/sẹo</td><td>3-5 buổi</td></tr><tr><td>T-5 months</td><td>PMU mày/môi/mí</td><td>Cần thời gian lành</td></tr><tr><td>T-4 months</td><td>HydraFacial hàng tháng</td><td>Duy trì</td></tr><tr><td>T-3 months</td><td>Nối mi, laser triệt lông</td><td>Nếu cần</td></tr><tr><td>T-2 months</td><td>Trial makeup/hair final</td><td>Quan trọng!</td></tr><tr><td>T-1 month</td><td>Spa day (facial+body)</td><td>Thư giãn</td></tr><tr><td>T-2 weeks</td><td>Waxing, nails, facial nhẹ</td><td>Hoàn thiện</td></tr><tr><td>T-3 days</td><td>Nghỉ ngơi, chăm da tại nhà</td><td>Không thử gì mới</td></tr></table><p><em>Đặt lịch tư vấn Bridal Package tại IVY - chúng tôi sẽ đồng hành cùng bạn!</em></p>",
      en: "<h2>6-Month Timeline</h2><h3>6 Months Before (T-6 Months)</h3><p><strong>Do:</strong> Comprehensive consultation, create skin treatment plan, first makeup/hair trial</p><p><strong>Treatments:</strong> Start laser for pigmentation/scars (needs 3-5 sessions), whitening treatments</p><h3>4-5 Months Before (T-4/5 Months)</h3><p><strong>Do:</strong> Monthly HydraFacial, start body care (scrubs, massage)</p><p><strong>PMU:</strong> Brows/lips/eyeliner (if desired) - MUST do early for full healing</p><h3>3 Months Before (T-3 Months)</h3><p><strong>Do:</strong> Lash extensions (if wanted), hair treatment, trim</p><p><strong>Body:</strong> Start waxing/laser hair removal if needed</p><h3>2 Months Before (T-2 Months)</h3><p><strong>Do:</strong> Final makeup/hair trial, teeth whitening</p><p><strong>Nails:</strong> Try gel/acrylic to find preferred style</p><h3>1 Month Before (T-1 Month)</h3><p><strong>Do:</strong> HydraFacial, body scrub, full body massage</p><p><strong>DON'T:</strong> Try new treatments (risk of reactions!)</p><h3>1-2 Weeks Before (T-1/2 Weeks)</h3><p><strong>Do:</strong> Gentle facial, final waxing, nails, lash lift (if not extensions)</p><p><strong>Avoid:</strong> Laser, chemical peel, retinol</p><h3>2-3 Days Before (T-2/3 Days)</h3><p><strong>Do:</strong> At-home skincare (masks, serums), sleep well, drink lots of water</p><p><strong>DON'T:</strong> Try new products!</p><h3>Wedding Day</h3><p><strong>Morning:</strong> Gentle cleanse, moisturizer, primer</p><p><strong>Makeup/Hair:</strong> 3-4 hours before ceremony</p><h3>Bride Checklist</h3><table><tr><th>Timing</th><th>Treatment</th><th>Notes</th></tr><tr><td>T-6 months</td><td>Laser pigmentation/scars</td><td>3-5 sessions</td></tr><tr><td>T-5 months</td><td>PMU brows/lips/liner</td><td>Needs healing time</td></tr><tr><td>T-4 months</td><td>Monthly HydraFacial</td><td>Maintenance</td></tr><tr><td>T-3 months</td><td>Lash extensions, hair removal</td><td>If needed</td></tr><tr><td>T-2 months</td><td>Final makeup/hair trial</td><td>Important!</td></tr><tr><td>T-1 month</td><td>Spa day (facial+body)</td><td>Relax</td></tr><tr><td>T-2 weeks</td><td>Waxing, nails, gentle facial</td><td>Finishing touches</td></tr><tr><td>T-3 days</td><td>Rest, at-home skincare</td><td>Nothing new</td></tr></table><p><em>Book Bridal Package consultation at IVY - we'll guide your journey!</em></p>"
    },
    seo: {
      metaTitle: {
        vi: "Lịch Trình Làm Đẹp Cô Dâu 6 Tháng Trước Cưới | IVY Spa",
        en: "Bridal Beauty Timeline 6 Months Before Wedding | IVY Spa"
      },
      metaDescription: {
        vi: "Lộ trình làm đẹp cô dâu chi tiết từng tháng. Treatments nào, khi nào để đẹp hoàn hảo ngày cưới. Tư vấn từ IVY Spa.",
        en: "Detailed month-by-month bridal beauty roadmap. Which treatments, when to do for perfect wedding day. Advice from IVY Spa."
      },
      keywords: [
        "bridal beauty timeline",
        "wedding beauty prep",
        "pre-wedding treatments",
        "bride skincare",
        "wedding prep schedule"
      ]
    },
    relatedPosts: [
      "pmu-lips-care-guide",
      "microblading-aftercare-guide",
      "lash-extension-maintenance"
    ]
  }
];
