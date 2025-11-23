import { FooterConfig } from '@/types/footer';

export const FOOTER_CONFIG: FooterConfig = {
  description: {
    vi: "Kết hợp tinh hoa dưỡng da phương Đông với công nghệ y khoa tiên tiến từ Bắc Mỹ, mang đến làn da khỏe đẹp bền vững. Với sự tin yêu của hàng ngàn khách hàng, IVY là nơi bạn tìm thấy sự tái sinh và vẻ đẹp tự tin.",
    en: "Combining Eastern skincare essence with advanced medical technology from North America, bringing sustainable healthy skin. With the trust of thousands of customers, IVY is where you find rebirth and confident beauty."
  },
  socials: [
    {
      platform: "Facebook",
      href: "https://facebook.com/ivybeautyspa",
      icon: "facebook"
    },
    {
      platform: "Instagram",
      href: "https://instagram.com/ivybeautyspa",
      icon: "instagram"
    },
    {
      platform: "YouTube",
      href: "https://youtube.com/@ivybeautyspa",
      icon: "youtube"
    },
    {
      platform: "TikTok",
      href: "https://tiktok.com/@ivybeautyspa",
      icon: "video" // Lucide doesn't have tiktok, using video as placeholder or custom svg later
    }
  ],
  sections: [
    {
      title: { vi: "Dịch Vụ", en: "Services" },
      links: [
        { label: { vi: "Chăm Sóc Da Mặt", en: "Facial Care" }, href: "/services/facial-care" },
        { label: { vi: "Điều Trị Da", en: "Skin Treatment" }, href: "/services/skin-treatment" },
        { label: { vi: "Chăm Sóc Body", en: "Body Care" }, href: "/services/body-care" },
        { label: { vi: "Phun Xăm Thẩm Mỹ", en: "Permanent Makeup" }, href: "/services/permanent-makeup" },
        { label: { vi: "Nối Mi", en: "Lash Extensions" }, href: "/services/lash-extensions" },
        { label: { vi: "Thư Giãn", en: "Relaxation" }, href: "/services/relaxation" }
      ]
    },
    {
      title: { vi: "Về IVY", en: "About IVY" },
      links: [
        { label: { vi: "Giới Thiệu", en: "Introduction" }, href: "/about" },
        { label: { vi: "Câu Chuyện Thương Hiệu", en: "Brand Story" }, href: "/about#story" },
        { label: { vi: "Đội Ngũ Chuyên Gia", en: "Experts" }, href: "/about#experts" },
        { label: { vi: "Cơ Sở Vật Chất", en: "Facilities" }, href: "/about#facilities" },
        { label: { vi: "Chứng Nhận & Giải Thưởng", en: "Certifications" }, href: "/about#certificates" }
      ]
    },
    {
      title: { vi: "Khách Hàng", en: "Customers" },
      links: [
        { label: { vi: "Khách Hàng Đánh Giá", en: "Reviews" }, href: "/reviews" },
        { label: { vi: "Hành Trình Làm Đẹp", en: "Beauty Journeys" }, href: "/beauty-journeys" },
        { label: { vi: "Ưu Đãi & Khuyến Mãi", en: "Promotions" }, href: "/promotions" },
        { label: { vi: "Blog & Tin Tức", en: "Blog & News" }, href: "/blog" },
        { label: { vi: "Câu Hỏi Thường Gặp", en: "FAQ" }, href: "/faq" }
      ]
    }
  ],
  contact: {
    phone: "905-232-7899",
    email: "IvyBeautyAndSpa@gmail.com",
    hours: {
      vi: "Mon-Fri: 10:00 AM – 7:30 PM",
      en: "Mon-Fri: 10:00 AM – 7:30 PM"
    }
  },
  legal: [
    { label: { vi: "Chính Sách Bảo Mật", en: "Privacy Policy" }, href: "/privacy-policy" },
    { label: { vi: "Điều Khoản Sử Dụng", en: "Terms of Service" }, href: "/terms-of-service" },
    { label: { vi: "Cài Đặt Cookie", en: "Cookie Settings" }, href: "#" },
    { label: { vi: "Sitemap", en: "Sitemap" }, href: "/site-map" }
  ]
};
