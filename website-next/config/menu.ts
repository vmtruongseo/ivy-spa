import { MenuConfig } from '@/types/menu';

export const MENU_CONFIG: MenuConfig = {
  mainNav: [
    {
      id: "about",
      label: { vi: "Về IVY", en: "About IVY" },
      href: "/about",
      megamenu: {
        columns: [
          {
            type: 'standard',
            title: { vi: "Giới Thiệu", en: "Introduction" },
            items: [
              { label: { vi: "Thương Hiệu IVY", en: "IVY Brand" }, href: "/about#brand", icon: "business" },
              { label: { vi: "Founder & Chuyên Gia", en: "Founder & Experts" }, href: "/about#founder", icon: "person" },
              { label: { vi: "Cơ Sở Vật Chất", en: "Facilities" }, href: "/about#facilities", icon: "apartment" },
              { label: { vi: "Địa Chỉ Chi Nhánh", en: "Branch Locations" }, href: "/locations", icon: "place" }
            ]
          },
          {
            type: 'standard',
            title: { vi: "Chứng Nhận & Giải Thưởng", en: "Certifications & Awards" },
            items: [
              { label: { vi: "Giải Thưởng", en: "Awards" }, href: "/about#awards", icon: "emoji_events" },
              { label: { vi: "Công Nghệ Mới", en: "New Technology" }, href: "/about#technology", icon: "biotech" },
              { label: { vi: "Tiêu Chuẩn Health Canada", en: "Health Canada Standards" }, href: "/about#certifications", icon: "verified" }
            ]
          },
          {
            type: 'standard',
            title: { vi: "Liên Hệ & Bản Đồ", en: "Contact & Map" },
            items: [
              { label: { vi: "Liên Hệ", en: "Contact Us" }, href: "/contact", icon: "email" },
              { label: { vi: "Bản Đồ Chi Nhánh", en: "Branch Map" }, href: "/locations#map", icon: "map" },
              { label: { vi: "Giờ Làm Việc", en: "Business Hours" }, href: "/locations#hours", icon: "schedule" }
            ]
          },
          {
            type: 'featured',
            items: [
              {
                title: { vi: "Đến Thăm IVY SPA", en: "Visit IVY SPA" },
                description: { vi: "Trải nghiệm không gian thư giãn đẳng cấp chuẩn Health Canada.", en: "Experience luxurious relaxation space with Health Canada standards." },
                image: "/assets/images/promo-banner.jpg",
                href: "/locations",
                ctaLabel: { vi: "Xem Địa Chỉ", en: "View Locations" }
              }
            ]
          }
        ]
      }
    },
    {
      id: "services",
      label: { vi: "Dịch Vụ", en: "Services" },
      href: "/services",
      megamenu: {
        columns: [
          {
            type: 'standard',
            title: { vi: "Chăm Sóc Da Mặt", en: "Facial Care" },
            items: [
              { label: { vi: "Chăm Sóc Da Chuyên Sâu", en: "Professional Facials" }, href: "/services/category/facial", icon: "spa" },
              { label: { vi: "Hydrafacial", en: "Hydrafacial" }, href: "/services/hydrafacial", icon: "water_drop" },
              { label: { vi: "Oxy LED", en: "Oxy LED" }, href: "/services/oxy-led", icon: "auto_awesome" },
              { label: { vi: "RF Căng Da", en: "RF Skin Tightening" }, href: "/services/rf-cang-da", icon: "face_retouching_natural" }
            ],
            subSections: [
              {
                title: { vi: "Điều Trị Da Y Khoa", en: "Medical Skin Treatments" },
                items: [
                  { label: { vi: "Điều Trị Da Y Khoa", en: "Medical Skin Treatments" }, href: "/services/category/medical-treatment", icon: "medical_services" },
                  { label: { vi: "Điều Trị Da Nâng Cao", en: "Advanced Treatments" }, href: "/services/category/advanced-treatment", icon: "healing" },
                  { label: { vi: "Nâng Cơ & Trẻ Hoá Da", en: "Anti-Aging & Lifting" }, href: "/services/category/anti-aging", icon: "face_retouching_natural" }
                ]
              }
            ]
          },
          {
            type: 'standard',
            title: { vi: "Head Spa & Body", en: "Head Spa & Body" },
            items: [
              { label: { vi: "Head Spa", en: "Head Spa" }, href: "/services/category/head-spa", icon: "self_improvement" },
              { label: { vi: "Liệu Trình Body", en: "Body Treatments" }, href: "/services/category/body-treatment", icon: "accessibility_new" },
              { label: { vi: "Massage & Thư Giãn", en: "Massage & Relaxation" }, href: "/services/category/massage", icon: "hot_tub" }
            ],
            subSections: [
              {
                title: { vi: "Triệt Lông", en: "Hair Removal" },
                items: [
                  { label: { vi: "Waxing", en: "Waxing" }, href: "/services/category/waxing", icon: "cleaning_services" },
                  { label: { vi: "Triệt Lông Laser", en: "Laser Hair Removal" }, href: "/services/category/laser-hair-removal", icon: "flash_on" }
                ]
              }
            ]
          },
          {
            type: 'standard',
            title: { vi: "Phun Xăm Thẩm Mỹ", en: "Permanent Makeup" },
            items: [
              { label: { vi: "Phun Xăm Thẩm Mỹ", en: "Permanent Makeup" }, href: "/services/category/pmu", icon: "brush" },
              { label: { vi: "Chân Mày Ombre", en: "Ombre Brows" }, href: "/services/phun-may-ombre", icon: "gradient" },
              { label: { vi: "Phun Môi Tự Nhiên", en: "Natural Lip Tint" }, href: "/services/phun-moi-collagen", icon: "emoji_emotions" }
            ],
            subSections: [
              {
                title: { vi: "Nối Mi", en: "Eyelash Extensions" },
                items: [
                  { label: { vi: "Nối Mi Chuyên Nghiệp", en: "Eyelash Extensions" }, href: "/services/category/lashes", icon: "visibility" },
                  { label: { vi: "Nối Mi Volume", en: "Volume Lashes" }, href: "/services/noi-mi-volume", icon: "remove_red_eye" },
                  { label: { vi: "Nối Mi Mega Volume", en: "Mega Volume Lashes" }, href: "/services/noi-mi-mega-volume", icon: "auto_awesome" }
                ]
              }
            ]
          },
          {
            type: 'featured',
            items: [
              {
                title: { vi: "🌟 Nổi Bật", en: "🌟 Featured" },
                description: { vi: "Phun Mày Ombre Shading - Công nghệ Hàn Quốc, bảo hành 2 năm", en: "Ombre Brow Shading - Korean Technology, 2-year Warranty" },
                image: "/assets/images/promo-banner.jpg",
                href: "/services/permanent-makeup",
                ctaLabel: { vi: "Xem Chi Tiết", en: "View Details" }
              }
            ]
          }
        ]
      }
    },
    {
      id: "customers",
      label: { vi: "Khách Hàng", en: "Customers" },
      href: "/reviews",
      megamenu: {
        columns: [
          {
            type: 'standard',
            title: { vi: "Đánh Giá & Review", en: "Reviews & Testimonials" },
            items: [
              { label: { vi: "Đánh Giá Dịch Vụ", en: "Service Reviews" }, href: "/reviews", icon: "rate_review" },
              { label: { vi: "Hành Trình Làm Đẹp", en: "Beauty Journeys" }, href: "/beauty-journeys", icon: "auto_stories" },
              { label: { vi: "Câu Chuyện Khách Hàng", en: "Customer Stories" }, href: "/reviews#testimonials", icon: "star" },
              { label: { vi: "Thư Viện Before/After", en: "Before/After Gallery" }, href: "/reviews#gallery", icon: "collections" }
            ]
          },
          {
            type: 'standard',
            title: { vi: "Video & Nội Dung", en: "Videos & Content" },
            items: [
              { label: { vi: "Thư Viện Video", en: "Video Library" }, href: "/videos", icon: "video_library" },
              { label: { vi: "Shorts/Reels", en: "Shorts/Reels" }, href: "/videos#shorts", icon: "play_circle" },
              { label: { vi: "Tutorial Làm Đẹp", en: "Beauty Tutorials" }, href: "/videos#tutorial", icon: "school" }
            ],
            subSections: [
              {
                title: { vi: "Blog & Kiến Thức", en: "Blog & Knowledge" },
                items: [
                  { label: { vi: "Tips Chăm Sóc Da", en: "Skincare Tips" }, href: "/blog#tips", icon: "menu_book" },
                  { label: { vi: "Xu Hướng Làm Đẹp", en: "Beauty Trends" }, href: "/blog#trends", icon: "tips_and_updates" },
                  { label: { vi: "Nghiên Cứu Khoa Học", en: "Scientific Research" }, href: "/blog#science", icon: "science" }
                ]
              }
            ]
          },
          {
            type: 'standard',
            title: { vi: "Khuyến Mãi & Ưu Đãi", en: "Promotions & Offers" },
            items: [
              { label: { vi: "Combo Tiết Kiệm 30%", en: "Save 30% Combo" }, href: "/promotions#combo", icon: "local_offer" },
              { label: { vi: "Gift Voucher 500K", en: "Gift Voucher 500K" }, href: "/promotions#voucher", icon: "card_giftcard" },
              { label: { vi: "Flash Sale Cuối Tuần", en: "Weekend Flash Sale" }, href: "/promotions#flash-sale", icon: "celebration" },
              { label: { vi: "Khách Hàng Thân Thiết", en: "Loyalty Program" }, href: "/promotions#loyalty", icon: "stars" },
              { label: { vi: "Giới Thiệu Bạn Bè", en: "Referral Program" }, href: "/promotions#referral", icon: "group" },
              { label: { vi: "Quà Tặng Sinh Nhật", en: "Birthday Gift" }, href: "/promotions#birthday", icon: "cake" }
            ]
          },
          {
            type: 'featured',
            items: [
              {
                title: { vi: "⭐ Hot Deal Tháng Này", en: "⭐ This Month's Hot Deal" },
                description: { vi: "Giảm 40% Combo Trẻ Hóa Da - Áp dụng cho khách hàng mới. Chỉ còn 15 suất.", en: "40% Off Anti-Aging Combo - For new customers only. Only 15 slots left." },
                image: "/assets/images/promo-banner.jpg",
                href: "/promotions",
                ctaLabel: { vi: "Đặt Ngay", en: "Book Now" }
              }
            ]
          }
        ]
      }
    },
    {
      id: "tools",
      label: { vi: "Tiện Ích", en: "Tools" },
      href: "#",
      megamenu: {
        columns: [
          {
            type: 'standard',
            title: { vi: "Đặt Lịch & Mua Hàng", en: "Booking & Shopping" },
            items: [
              { label: { vi: "Đặt Lịch Dịch Vụ", en: "Book Appointment" }, href: "/booking", icon: "event_available" },
              { label: { vi: "Mua Sản Phẩm", en: "Shop Products" }, href: "/products", icon: "shopping_bag" },
              { label: { vi: "Theo Dõi Đơn Hàng", en: "Track Order" }, href: "/orders/track", icon: "local_shipping" }
            ]
          },
          {
            type: 'standard',
            title: { vi: "Tài Liệu Y Tế", en: "Medical Documents" },
            items: [
              { label: { vi: "Phiếu Cam Kết Điều Trị", en: "Consent Forms" }, href: "/consent-forms", icon: "assignment" },
              { label: { vi: "Hồ Sơ Sức Khỏe", en: "Health Records" }, href: "/consent-forms#health-records", icon: "folder_shared" }
            ]
          },
          {
            type: 'standard',
            title: { vi: "Tài Khoản", en: "Account" },
            items: [
              { label: { vi: "Lịch Hẹn Của Tôi", en: "My Appointments" }, href: "/booking#my-bookings", icon: "calendar_month" },
              { label: { vi: "Đơn Hàng Của Tôi", en: "My Orders" }, href: "/orders/track", icon: "receipt_long" }
            ]
          }
        ]
      }
    },
    {
      id: "faq",
      label: { vi: "FAQ", en: "FAQ" },
      href: "/faq",
      megamenu: {
        columns: [
          {
            type: 'standard',
            title: { vi: "Câu Hỏi Thường Gặp", en: "Frequently Asked" },
            items: [
              { label: { vi: "Câu Hỏi Về Dịch Vụ", en: "Service Questions" }, href: "/faq#services", icon: "help_outline" },
              { label: { vi: "Thanh Toán & Chính Sách", en: "Payment & Policy" }, href: "/faq#payment", icon: "payment" },
              { label: { vi: "Đặt Lịch & Hủy Lịch", en: "Booking & Cancellation" }, href: "/faq#booking", icon: "event" }
            ]
          },
          {
            type: 'standard',
            title: { vi: "Hướng Dẫn", en: "Guides" },
            items: [
              { label: { vi: "Hướng Dẫn Đặt Lịch", en: "Booking Guide" }, href: "/faq#booking-guide", icon: "description" },
              { label: { vi: "Quy Trình Điều Trị", en: "Treatment Process" }, href: "/faq#treatment-process", icon: "autorenew" },
              { label: { vi: "Lưu Ý Trước/Sau Liệu Trình", en: "Pre/Post Care" }, href: "/faq#precautions", icon: "info" }
            ]
          },
          {
            type: 'standard',
            title: { vi: "Chính Sách", en: "Policies" },
            items: [
              { label: { vi: "Chính Sách Bảo Hành", en: "Warranty Policy" }, href: "/faq#warranty", icon: "verified_user" },
              { label: { vi: "Chính Sách Bảo Mật", en: "Privacy Policy" }, href: "/faq#privacy", icon: "lock" },
              { label: { vi: "Chính Sách Hoàn Tiền", en: "Refund Policy" }, href: "/faq#refund", icon: "currency_exchange" }
            ]
          }
        ]
      }
    },
    {
      id: "contact",
      label: { vi: "Liên Hệ", en: "Contact" },
      href: "/contact"
    }
  ]
};
