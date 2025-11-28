# IVY BEAUTY & SPA - Missing Translation Keys Report

**Audit Date:** November 12, 2025  
**Purpose:** Document all missing translation keys needed for complete i18n implementation

---

## 📊 SUMMARY

| Category | Keys Needed | Priority | Status |
|----------|-------------|----------|--------|
| Homepage | 50+ keys | 🔴 Critical | ❌ Not created |
| About Page | 40+ keys | 🔴 Critical | ❌ Not created |
| Service Category Pages | 30+ keys | 🔴 Critical | ❌ Not created |
| Blog | 30+ keys | 🟡 High | ❌ Not created |
| Contact | 20+ keys | 🟡 High | ❌ Not created |
| FAQ | 20+ keys | 🟡 High | ❌ Not created |
| Promotions | 15+ keys | 🟡 High | ❌ Not created |
| Reviews | 15+ keys | 🟡 High | ❌ Not created |
| Videos | 15+ keys | 🟢 Medium | ❌ Not created |
| Meta Tags | 30+ keys | 🔴 Critical | ❌ Not created |
| Forms | 25+ keys | 🟡 High | ❌ Not created |
| Global UI | 20+ keys | 🔴 Critical | ❌ Not created |

**Total Missing Keys:** ~310 keys

---

## 🏠 HOMEPAGE KEYS (50+ keys)

### home.hero.*

```json
{
  "vi": {
    "home": {
      "hero": {
        "slide1": {
          "title": "Vẻ Đẹp Tự Nhiên",
          "titleHighlight": "Chuẩn Y Khoa",
          "description": "Kết hợp tinh hoa dưỡng da phương Đông với công nghệ y khoa tiên tiến",
          "cta": "Đặt Lịch Ngay",
          "cta2": "Xem Dịch Vụ"
        },
        "slide2": {
          "title": "Chăm Sóc Da",
          "titleHighlight": "Chuyên Sâu",
          "description": "Liệu trình điều trị da từ các chuyên gia hàng đầu",
          "cta": "Tư Vấn Miễn Phí"
        },
        "slide3": {
          "title": "Công Nghệ",
          "titleHighlight": "Hiện Đại",
          "description": "Thiết bị y khoa cao cấp nhập khẩu từ Hàn Quốc",
          "cta": "Khám Phá Ngay"
        }
      }
    }
  },
  "en": {
    "home": {
      "hero": {
        "slide1": {
          "title": "Natural Beauty",
          "titleHighlight": "Medical Standard",
          "description": "Combining Eastern skincare essence with advanced medical technology",
          "cta": "Book Now",
          "cta2": "View Services"
        },
        "slide2": {
          "title": "Intensive",
          "titleHighlight": "Skincare",
          "description": "Treatment programs from leading experts",
          "cta": "Free Consultation"
        },
        "slide3": {
          "title": "Advanced",
          "titleHighlight": "Technology",
          "description": "Premium medical equipment imported from Korea",
          "cta": "Discover Now"
        }
      }
    }
  }
}
```

### home.coreValues.*

```json
{
  "vi": {
    "home": {
      "coreValues": {
        "badge": "Giá Trị Cốt Lõi",
        "title": "Tại Sao Chọn IVY?",
        "value1": {
          "title": "Chuyên Nghiệp",
          "description": "Đội ngũ chuyên gia giàu kinh nghiệm, được đào tạo bài bản"
        },
        "value2": {
          "title": "Tận Tâm",
          "description": "Chăm sóc tận tình, lắng nghe và thấu hiểu từng khách hàng"
        },
        "value3": {
          "title": "Hiệu Quả",
          "description": "Cam kết kết quả rõ rệt, an toàn tuyệt đối"
        }
      }
    }
  },
  "en": {
    "home": {
      "coreValues": {
        "badge": "Core Values",
        "title": "Why Choose IVY?",
        "value1": {
          "title": "Professional",
          "description": "Experienced specialists with comprehensive training"
        },
        "value2": {
          "title": "Dedicated",
          "description": "Attentive care, listening and understanding each client"
        },
        "value3": {
          "title": "Effective",
          "description": "Guaranteed visible results with absolute safety"
        }
      }
    }
  }
}
```

### home.about.*

```json
{
  "vi": {
    "home": {
      "about": {
        "badge": "Giới Thiệu",
        "title": "IVY Beauty & Spa",
        "titleHighlight": "Thương Hiệu Uy Tín",
        "description": "Hơn 10 năm kinh nghiệm trong lĩnh vực thẩm mỹ y khoa, IVY Beauty & Spa đã và đang đồng hành cùng hàng ngàn khách hàng trên con đường tìm lại vẻ đẹp tự nhiên và sự tự tin.",
        "stats": {
          "clients": "Khách Hàng",
          "services": "Dịch Vụ",
          "experts": "Chuyên Gia",
          "branches": "Chi Nhánh"
        },
        "cta": "Về Chúng Tôi"
      }
    }
  },
  "en": {
    "home": {
      "about": {
        "badge": "Introduction",
        "title": "IVY Beauty & Spa",
        "titleHighlight": "Trusted Brand",
        "description": "With over 10 years of experience in medical aesthetics, IVY Beauty & Spa has been accompanying thousands of clients on their journey to rediscover natural beauty and confidence.",
        "stats": {
          "clients": "Clients",
          "services": "Services",
          "experts": "Experts",
          "branches": "Branches"
        },
        "cta": "About Us"
      }
    }
  }
}
```

### home.certificates.*

```json
{
  "vi": {
    "home": {
      "certificates": {
        "badge": "Chứng Nhận",
        "title": "Giấy Phép & Chứng Chỉ",
        "subtitle": "Đảm bảo chất lượng dịch vụ chuẩn y khoa"
      }
    }
  },
  "en": {
    "home": {
      "certificates": {
        "badge": "Certifications",
        "title": "Licenses & Certificates",
        "subtitle": "Ensuring medical-standard service quality"
      }
    }
  }
}
```

### home.faq.*

```json
{
  "vi": {
    "home": {
      "faq": {
        "badge": "Câu Hỏi",
        "title": "Câu Hỏi Thường Gặp",
        "subtitle": "Những thắc mắc phổ biến từ khách hàng"
      }
    }
  },
  "en": {
    "home": {
      "faq": {
        "badge": "Questions",
        "title": "Frequently Asked Questions",
        "subtitle": "Common questions from our clients"
      }
    }
  }
}
```

### home.testimonials.*

```json
{
  "vi": {
    "home": {
      "testimonials": {
        "badge": "Đánh Giá",
        "title": "Khách Hàng Nói Gì?",
        "subtitle": "Hơn 5,000 đánh giá 5 sao từ khách hàng thực tế",
        "viewMore": "Xem Thêm Đánh Giá"
      }
    }
  },
  "en": {
    "home": {
      "testimonials": {
        "badge": "Reviews",
        "title": "What Our Clients Say?",
        "subtitle": "Over 5,000 five-star reviews from real clients",
        "viewMore": "View More Reviews"
      }
    }
  }
}
```

### home.mediaGallery.*

```json
{
  "vi": {
    "home": {
      "mediaGallery": {
        "badge": "Kết Quả",
        "title": "Trước & Sau",
        "subtitle": "Hình ảnh thực tế từ khách hàng",
        "viewAll": "Xem Tất Cả"
      }
    }
  },
  "en": {
    "home": {
      "mediaGallery": {
        "badge": "Results",
        "title": "Before & After",
        "subtitle": "Real photos from our clients",
        "viewAll": "View All"
      }
    }
  }
}
```

**Total Homepage Keys:** ~50 keys

---

## 📖 ABOUT PAGE KEYS (40+ keys)

### about.hero.*

```json
{
  "vi": {
    "about": {
      "hero": {
        "badge": "Về Chúng Tôi",
        "title": "IVY Beauty & Spa",
        "titleHighlight": "Câu Chuyện Thương Hiệu",
        "description": "Hành trình 10 năm xây dựng niềm tin với khách hàng"
      }
    }
  },
  "en": {
    "about": {
      "hero": {
        "badge": "About Us",
        "title": "IVY Beauty & Spa",
        "titleHighlight": "Our Brand Story",
        "description": "A 10-year journey building trust with our clients"
      }
    }
  }
}
```

### about.story.*

```json
{
  "vi": {
    "about": {
      "story": {
        "badge": "Câu Chuyện",
        "title": "Khởi Nguồn Thương Hiệu",
        "paragraph1": "IVY Beauty & Spa được thành lập năm 2014 với sứ mệnh mang đến giải pháp làm đẹp toàn diện...",
        "paragraph2": "Với đội ngũ chuyên gia giàu kinh nghiệm và công nghệ tiên tiến...",
        "vision": {
          "title": "Tầm Nhìn",
          "content": "Trở thành thương hiệu làm đẹp hàng đầu tại Việt Nam"
        },
        "mission": {
          "title": "Sứ Mệnh",
          "content": "Mang vẻ đẹp tự nhiên và sự tự tin đến với mọi người"
        },
        "values": {
          "title": "Giá Trị Cốt Lõi",
          "content": "Chuyên nghiệp - Tận tâm - Hiệu quả"
        }
      }
    }
  },
  "en": {
    "about": {
      "story": {
        "badge": "Our Story",
        "title": "Brand Origin",
        "paragraph1": "IVY Beauty & Spa was founded in 2014 with a mission to provide comprehensive beauty solutions...",
        "paragraph2": "With a team of experienced specialists and advanced technology...",
        "vision": {
          "title": "Vision",
          "content": "To become the leading beauty brand in Vietnam"
        },
        "mission": {
          "title": "Mission",
          "content": "Bringing natural beauty and confidence to everyone"
        },
        "values": {
          "title": "Core Values",
          "content": "Professional - Dedicated - Effective"
        }
      }
    }
  }
}
```

### about.team.*

```json
{
  "vi": {
    "about": {
      "team": {
        "badge": "Đội Ngũ",
        "title": "Chuyên Gia IVY",
        "subtitle": "Đội ngũ chuyên gia giàu kinh nghiệm, tận tâm",
        "founder": {
          "role": "Nhà Sáng Lập",
          "bio": "Hơn 15 năm kinh nghiệm trong lĩnh vực thẩm mỹ y khoa"
        },
        "viewAll": "Xem Tất Cả Chuyên Gia"
      }
    }
  },
  "en": {
    "about": {
      "team": {
        "badge": "Our Team",
        "title": "IVY Experts",
        "subtitle": "Experienced and dedicated team of specialists",
        "founder": {
          "role": "Founder",
          "bio": "Over 15 years of experience in medical aesthetics"
        },
        "viewAll": "View All Experts"
      }
    }
  }
}
```

### about.facilities.*

```json
{
  "vi": {
    "about": {
      "facilities": {
        "badge": "Cơ Sở",
        "title": "Hệ Thống Chi Nhánh",
        "subtitle": "3 chi nhánh tại Toronto với cơ sở vật chất hiện đại",
        "features": {
          "modern": "Trang Thiết Bị Hiện Đại",
          "clean": "Vệ Sinh Sạch Sẽ",
          "comfortable": "Không Gian Thoải Mái",
          "professional": "Dịch Vụ Chuyên Nghiệp"
        },
        "visitUs": "Ghé Thăm Chúng Tôi"
      }
    }
  },
  "en": {
    "about": {
      "facilities": {
        "badge": "Facilities",
        "title": "Our Branches",
        "subtitle": "3 branches in Toronto with modern facilities",
        "features": {
          "modern": "Modern Equipment",
          "clean": "Clean & Hygienic",
          "comfortable": "Comfortable Space",
          "professional": "Professional Service"
        },
        "visitUs": "Visit Us"
      }
    }
  }
}
```

### about.awards.*

```json
{
  "vi": {
    "about": {
      "awards": {
        "badge": "Thành Tựu",
        "title": "Giải Thưởng & Danh Hiệu",
        "subtitle": "Những ghi nhận từ khách hàng và ngành nghề"
      }
    }
  },
  "en": {
    "about": {
      "awards": {
        "badge": "Achievements",
        "title": "Awards & Honors",
        "subtitle": "Recognition from clients and the industry"
      }
    }
  }
}
```

**Total About Page Keys:** ~40 keys

---

## 🔖 SERVICE CATEGORY PAGE KEYS (30+ keys)

### category.breadcrumb.*

```json
{
  "vi": {
    "category": {
      "breadcrumb": {
        "home": "Trang Chủ",
        "services": "Dịch Vụ",
        "facial": "Chăm Sóc Da Chuyên Sâu",
        "medical": "Điều Trị Da Y Khoa",
        "advanced": "Điều Trị Da Nâng Cao",
        "antiAging": "Nâng Cơ & Trẻ Hóa",
        "headSpa": "Chăm Sóc Da Đầu",
        "body": "Liệu Trình Body",
        "massage": "Massage & Thư Giãn",
        "pmu": "Phun Xăm Thẩm Mỹ",
        "lashes": "Nối Mi Chuyên Nghiệp",
        "packages": "Gói Ưu Đãi",
        "waxing": "Waxing Triệt Lông",
        "laser": "Triệt Lông Công Nghệ Cao"
      }
    }
  },
  "en": {
    "category": {
      "breadcrumb": {
        "home": "Home",
        "services": "Services",
        "facial": "Intensive Facial Care",
        "medical": "Medical Skin Treatment",
        "advanced": "Advanced Treatment",
        "antiAging": "Anti-Aging & Lifting",
        "headSpa": "Head & Scalp Care",
        "body": "Body Treatment",
        "massage": "Massage & Relaxation",
        "pmu": "Permanent Makeup",
        "lashes": "Professional Lash Extensions",
        "packages": "Special Packages",
        "waxing": "Waxing Hair Removal",
        "laser": "Advanced Laser Hair Removal"
      }
    }
  }
}
```

### category.common.*

```json
{
  "vi": {
    "category": {
      "servicesAvailable": "dịch vụ khả dụng",
      "viewDetails": "Xem Chi Tiết",
      "bookNow": "Đặt Lịch Ngay",
      "startingFrom": "Từ",
      "perSession": "/ buổi",
      "minutes": "phút",
      "relatedCategories": "Danh Mục Liên Quan",
      "popularServices": "Dịch Vụ Phổ Biến"
    }
  },
  "en": {
    "category": {
      "servicesAvailable": "services available",
      "viewDetails": "View Details",
      "bookNow": "Book Now",
      "startingFrom": "From",
      "perSession": "/ session",
      "minutes": "minutes",
      "relatedCategories": "Related Categories",
      "popularServices": "Popular Services"
    }
  }
}
```

**Total Category Keys:** ~30 keys

---

## 📝 BLOG KEYS (30+ keys)

### blog.hero.*

```json
{
  "vi": {
    "blog": {
      "hero": {
        "badge": "Nội Dung",
        "title": "Blog & Tin Tức",
        "subtitle": "Chia sẻ kiến thức làm đẹp và chăm sóc da"
      }
    }
  },
  "en": {
    "blog": {
      "hero": {
        "badge": "Content",
        "title": "Blog & News",
        "subtitle": "Sharing beauty and skincare knowledge"
      }
    }
  }
}
```

### blog.categories.*

```json
{
  "vi": {
    "blog": {
      "categories": {
        "all": "Tất Cả",
        "skincare": "Chăm Sóc Da",
        "beauty": "Làm Đẹp",
        "health": "Sức Khỏe",
        "trends": "Xu Hướng",
        "tips": "Mẹo Hay"
      }
    }
  },
  "en": {
    "blog": {
      "categories": {
        "all": "All",
        "skincare": "Skincare",
        "beauty": "Beauty",
        "health": "Health",
        "trends": "Trends",
        "tips": "Tips"
      }
    }
  }
}
```

### blog.common.*

```json
{
  "vi": {
    "blog": {
      "readMore": "Đọc Tiếp",
      "readingTime": "phút đọc",
      "publishedOn": "Đăng ngày",
      "by": "Bởi",
      "share": "Chia Sẻ",
      "relatedPosts": "Bài Viết Liên Quan",
      "popularPosts": "Bài Viết Phổ Biến",
      "recentPosts": "Bài Viết Mới",
      "searchPlaceholder": "Tìm kiếm bài viết...",
      "noResults": "Không tìm thấy bài viết nào",
      "loadMore": "Tải Thêm"
    }
  },
  "en": {
    "blog": {
      "readMore": "Read More",
      "readingTime": "min read",
      "publishedOn": "Published on",
      "by": "By",
      "share": "Share",
      "relatedPosts": "Related Posts",
      "popularPosts": "Popular Posts",
      "recentPosts": "Recent Posts",
      "searchPlaceholder": "Search articles...",
      "noResults": "No articles found",
      "loadMore": "Load More"
    }
  }
}
```

**Total Blog Keys:** ~30 keys

---

## 📞 CONTACT PAGE KEYS (20+ keys)

### contact.hero.*

```json
{
  "vi": {
    "contact": {
      "hero": {
        "badge": "Liên Hệ",
        "title": "Liên Hệ Với Chúng Tôi",
        "subtitle": "Chúng tôi luôn sẵn sàng hỗ trợ bạn"
      }
    }
  },
  "en": {
    "contact": {
      "hero": {
        "badge": "Contact",
        "title": "Get In Touch",
        "subtitle": "We're always here to help"
      }
    }
  }
}
```

### contact.form.*

```json
{
  "vi": {
    "contact": {
      "form": {
        "title": "Gửi Tin Nhắn",
        "namePlaceholder": "Họ và tên của bạn",
        "emailPlaceholder": "Email của bạn",
        "phonePlaceholder": "Số điện thoại",
        "subjectPlaceholder": "Tiêu đề",
        "messagePlaceholder": "Nội dung tin nhắn...",
        "sendButton": "Gửi Tin Nhắn",
        "sending": "Đang gửi...",
        "successMessage": "Cảm ơn bạn! Chúng tôi sẽ liên hệ sớm nhất.",
        "errorMessage": "Có lỗi xảy ra. Vui lòng thử lại."
      }
    }
  },
  "en": {
    "contact": {
      "form": {
        "title": "Send Message",
        "namePlaceholder": "Your full name",
        "emailPlaceholder": "Your email",
        "phonePlaceholder": "Phone number",
        "subjectPlaceholder": "Subject",
        "messagePlaceholder": "Message content...",
        "sendButton": "Send Message",
        "sending": "Sending...",
        "successMessage": "Thank you! We will contact you soon.",
        "errorMessage": "An error occurred. Please try again."
      }
    }
  }
}
```

**Total Contact Keys:** ~20 keys

---

## ❓ FAQ PAGE KEYS (20+ keys)

### faq.hero.*

```json
{
  "vi": {
    "faq": {
      "hero": {
        "badge": "Hỗ Trợ",
        "title": "Câu Hỏi Thường Gặp",
        "subtitle": "Tìm câu trả lời cho các thắc mắc của bạn"
      }
    }
  },
  "en": {
    "faq": {
      "hero": {
        "badge": "Support",
        "title": "Frequently Asked Questions",
        "subtitle": "Find answers to your questions"
      }
    }
  }
}
```

### faq.categories.*

```json
{
  "vi": {
    "faq": {
      "categories": {
        "all": "Tất Cả",
        "booking": "Đặt Lịch",
        "services": "Dịch Vụ",
        "pricing": "Giá Cả",
        "aftercare": "Chăm Sóc Sau",
        "general": "Chung"
      }
    }
  },
  "en": {
    "faq": {
      "categories": {
        "all": "All",
        "booking": "Booking",
        "services": "Services",
        "pricing": "Pricing",
        "aftercare": "Aftercare",
        "general": "General"
      }
    }
  }
}
```

**Total FAQ Keys:** ~20 keys

---

## 🎁 PROMOTIONS PAGE KEYS (15+ keys)

### promotions.hero.*

```json
{
  "vi": {
    "promotions": {
      "hero": {
        "badge": "Ưu Đãi",
        "title": "Khuyến Mãi Đặc Biệt",
        "subtitle": "Những chương trình ưu đãi hấp dẫn trong tháng"
      }
    }
  },
  "en": {
    "promotions": {
      "hero": {
        "badge": "Offers",
        "title": "Special Promotions",
        "subtitle": "Attractive offers this month"
      }
    }
  }
}
```

### promotions.common.*

```json
{
  "vi": {
    "promotions": {
      "active": "Đang Diễn Ra",
      "expired": "Đã Hết Hạn",
      "validUntil": "Có hiệu lực đến",
      "termsConditions": "Điều Khoản & Điều Kiện",
      "bookNow": "Đặt Lịch Ngay",
      "getOffer": "Nhận Ưu Đãi",
      "save": "Tiết Kiệm",
      "off": "Giảm",
      "free": "Miễn Phí"
    }
  },
  "en": {
    "promotions": {
      "active": "Active",
      "expired": "Expired",
      "validUntil": "Valid until",
      "termsConditions": "Terms & Conditions",
      "bookNow": "Book Now",
      "getOffer": "Get Offer",
      "save": "Save",
      "off": "Off",
      "free": "Free"
    }
  }
}
```

**Total Promotions Keys:** ~15 keys

---

## ⭐ REVIEWS PAGE KEYS (15+ keys)

### reviews.hero.*

```json
{
  "vi": {
    "reviews": {
      "hero": {
        "badge": "Đánh Giá",
        "title": "Khách Hàng Nói Gì?",
        "subtitle": "Hơn 5,000 đánh giá 5 sao từ khách hàng"
      }
    }
  },
  "en": {
    "reviews": {
      "hero": {
        "badge": "Reviews",
        "title": "What Our Clients Say",
        "subtitle": "Over 5,000 five-star reviews from clients"
      }
    }
  }
}
```

### reviews.stats.*

```json
{
  "vi": {
    "reviews": {
      "stats": {
        "overallRating": "Đánh Giá Tổng Thể",
        "totalReviews": "Tổng Số Đánh Giá",
        "recommend": "Khách Hàng Giới Thiệu",
        "satisfaction": "Hài Lòng"
      }
    }
  },
  "en": {
    "reviews": {
      "stats": {
        "overallRating": "Overall Rating",
        "totalReviews": "Total Reviews",
        "recommend": "Clients Recommend",
        "satisfaction": "Satisfaction"
      }
    }
  }
}
```

### reviews.filter.*

```json
{
  "vi": {
    "reviews": {
      "filter": {
        "allServices": "Tất Cả Dịch Vụ",
        "allRatings": "Tất Cả Đánh Giá",
        "stars5": "5 Sao",
        "stars4": "4 Sao",
        "stars3": "3 Sao",
        "sortBy": "Sắp Xếp",
        "newest": "Mới Nhất",
        "highest": "Cao Nhất",
        "lowest": "Thấp Nhất"
      }
    }
  },
  "en": {
    "reviews": {
      "filter": {
        "allServices": "All Services",
        "allRatings": "All Ratings",
        "stars5": "5 Stars",
        "stars4": "4 Stars",
        "stars3": "3 Stars",
        "sortBy": "Sort By",
        "newest": "Newest",
        "highest": "Highest",
        "lowest": "Lowest"
      }
    }
  }
}
```

**Total Reviews Keys:** ~15 keys

---

## 🎥 VIDEOS PAGE KEYS (15+ keys)

### videos.hero.*

```json
{
  "vi": {
    "videos": {
      "hero": {
        "badge": "Video",
        "title": "Thư Viện Video",
        "subtitle": "Khám phá quy trình và kết quả làm đẹp"
      }
    }
  },
  "en": {
    "videos": {
      "hero": {
        "badge": "Videos",
        "title": "Video Library",
        "subtitle": "Explore beauty processes and results"
      }
    }
  }
}
```

### videos.categories.*

```json
{
  "vi": {
    "videos": {
      "categories": {
        "all": "Tất Cả",
        "tutorials": "Hướng Dẫn",
        "beforeAfter": "Trước & Sau",
        "testimonials": "Đánh Giá",
        "facilities": "Cơ Sở"
      }
    }
  },
  "en": {
    "videos": {
      "categories": {
        "all": "All",
        "tutorials": "Tutorials",
        "beforeAfter": "Before & After",
        "testimonials": "Testimonials",
        "facilities": "Facilities"
      }
    }
  }
}
```

**Total Videos Keys:** ~15 keys

---

## 🏷️ META TAGS KEYS (30+ keys)

### meta.pages.*

```json
{
  "vi": {
    "meta": {
      "home": {
        "title": "IVY Beauty & Spa - Vẻ Đẹp Tự Nhiên, Chuẩn Y Khoa",
        "description": "Thẩm mỹ viện chuẩn y khoa hàng đầu tại Toronto. Chuyên về chăm sóc da, phun xăm, nối mi, điều trị da chuyên sâu.",
        "keywords": "spa, thẩm mỹ viện, phun xăm, nối mi, chăm sóc da"
      },
      "about": {
        "title": "Về IVY Beauty & Spa - Câu Chuyện Thương Hiệu",
        "description": "Hơn 10 năm kinh nghiệm trong lĩnh vực thẩm mỹ y khoa. Đội ngũ chuyên gia, công nghệ hiện đại.",
        "keywords": "về ivy spa, thương hiệu, chuyên gia"
      },
      "services": {
        "title": "Dịch Vụ | IVY Beauty & Spa",
        "description": "Hơn 60 dịch vụ làm đẹp chuyên sâu: chăm sóc da, điều trị da, body, phun xăm, nối mi.",
        "keywords": "dịch vụ spa, chăm sóc da, điều trị da"
      }
    }
  },
  "en": {
    "meta": {
      "home": {
        "title": "IVY Beauty & Spa - Natural Beauty, Medical Standard",
        "description": "Leading medical aesthetics spa in Toronto. Specializing in skincare, PMU, lash extensions, intensive treatments.",
        "keywords": "spa, beauty salon, PMU, lash extensions, skincare"
      },
      "about": {
        "title": "About IVY Beauty & Spa - Our Brand Story",
        "description": "Over 10 years of experience in medical aesthetics. Expert team, advanced technology.",
        "keywords": "about ivy spa, brand, experts"
      },
      "services": {
        "title": "Services | IVY Beauty & Spa",
        "description": "Over 60 specialized beauty services: facial care, skin treatment, body, PMU, lash extensions.",
        "keywords": "spa services, skincare, skin treatment"
      }
    }
  }
}
```

**Total Meta Keys:** ~30 keys (10 pages × 3 fields)

---

## 📋 FORM VALIDATION KEYS (25+ keys)

### forms.validation.*

```json
{
  "vi": {
    "forms": {
      "validation": {
        "required": "Trường này là bắt buộc",
        "invalidEmail": "Email không hợp lệ",
        "invalidPhone": "Số điện thoại không hợp lệ",
        "minLength": "Tối thiểu {{min}} ký tự",
        "maxLength": "Tối đa {{max}} ký tự",
        "invalidFormat": "Định dạng không đúng",
        "passwordMismatch": "Mật khẩu không khớp",
        "termsAccept": "Vui lòng đồng ý với điều khoản",
        "selectOption": "Vui lòng chọn một tùy chọn",
        "dateInPast": "Ngày không thể là quá khứ",
        "dateInFuture": "Ngày không thể là tương lai",
        "invalidDate": "Ngày không hợp lệ",
        "invalidTime": "Giờ không hợp lệ",
        "fileTooBig": "File quá lớn (tối đa {{max}}MB)",
        "invalidFileType": "Loại file không được hỗ trợ"
      }
    }
  },
  "en": {
    "forms": {
      "validation": {
        "required": "This field is required",
        "invalidEmail": "Invalid email address",
        "invalidPhone": "Invalid phone number",
        "minLength": "Minimum {{min}} characters",
        "maxLength": "Maximum {{max}} characters",
        "invalidFormat": "Invalid format",
        "passwordMismatch": "Passwords do not match",
        "termsAccept": "Please accept the terms",
        "selectOption": "Please select an option",
        "dateInPast": "Date cannot be in the past",
        "dateInFuture": "Date cannot be in the future",
        "invalidDate": "Invalid date",
        "invalidTime": "Invalid time",
        "fileTooBig": "File too large (max {{max}}MB)",
        "invalidFileType": "File type not supported"
      }
    }
  }
}
```

**Total Form Keys:** ~25 keys

---

## 🌐 GLOBAL UI KEYS (20+ keys)

### ui.navigation.*

```json
{
  "vi": {
    "ui": {
      "navigation": {
        "home": "Trang Chủ",
        "about": "Về IVY",
        "services": "Dịch Vụ",
        "promotions": "Khuyến Mãi",
        "blog": "Blog",
        "videos": "Videos",
        "reviews": "Đánh Giá",
        "faq": "FAQ",
        "contact": "Liên Hệ",
        "bookNow": "Đặt Lịch Ngay"
      }
    }
  },
  "en": {
    "ui": {
      "navigation": {
        "home": "Home",
        "about": "About IVY",
        "services": "Services",
        "promotions": "Promotions",
        "blog": "Blog",
        "videos": "Videos",
        "reviews": "Reviews",
        "faq": "FAQ",
        "contact": "Contact",
        "bookNow": "Book Now"
      }
    }
  }
}
```

### ui.language.*

```json
{
  "vi": {
    "ui": {
      "language": {
        "select": "Chọn Ngôn Ngữ",
        "vi": "Tiếng Việt",
        "en": "English",
        "switchTo": "Chuyển sang {{language}}"
      }
    }
  },
  "en": {
    "ui": {
      "language": {
        "select": "Select Language",
        "vi": "Vietnamese",
        "en": "English",
        "switchTo": "Switch to {{language}}"
      }
    }
  }
}
```

### ui.actions.*

```json
{
  "vi": {
    "ui": {
      "actions": {
        "goToTop": "Lên Đầu Trang",
        "callNow": "Gọi Ngay",
        "chatNow": "Chat Ngay",
        "directions": "Chỉ Đường",
        "share": "Chia Sẻ",
        "print": "In",
        "download": "Tải Xuống",
        "copy": "Sao Chép",
        "copied": "Đã Sao Chép"
      }
    }
  },
  "en": {
    "ui": {
      "actions": {
        "goToTop": "Back to Top",
        "callNow": "Call Now",
        "chatNow": "Chat Now",
        "directions": "Get Directions",
        "share": "Share",
        "print": "Print",
        "download": "Download",
        "copy": "Copy",
        "copied": "Copied"
      }
    }
  }
}
```

**Total Global UI Keys:** ~20 keys

---

## 🎯 IMPLEMENTATION PRIORITY

### Phase 1 - Week 1 (Critical) 🔴

Must have for basic i18n functionality:

1. **Global UI Keys** (20 keys)
   - Navigation menu
   - Language switcher
   - Common actions

2. **Homepage Keys** (50 keys)
   - Hero section
   - Core values
   - All homepage components

3. **Meta Tags** (30 keys)
   - All page titles
   - All descriptions
   - All keywords

4. **Service Category Breadcrumbs** (15 keys)
   - All category names
   - Navigation items

**Total Phase 1:** ~115 keys

### Phase 2 - Week 2 (High Priority) 🟡

5. **About Page Keys** (40 keys)
6. **Blog Keys** (30 keys)
7. **Contact Keys** (20 keys)
8. **FAQ Keys** (20 keys)
9. **Form Validation** (25 keys)

**Total Phase 2:** ~135 keys

### Phase 3 - Week 3-4 (Medium Priority) 🟢

10. **Promotions Keys** (15 keys)
11. **Reviews Keys** (15 keys)
12. **Videos Keys** (15 keys)
13. **Service Category Details** (15 keys)

**Total Phase 3:** ~60 keys

---

## 📝 IMPLEMENTATION CHECKLIST

### For Each Missing Key Section:

- [ ] Define keys in structure above
- [ ] Add Vietnamese (vi) translations
- [ ] Add English (en) translations
- [ ] Test variable interpolation (if used)
- [ ] Verify key naming follows convention
- [ ] Add to common.json
- [ ] Document in I18N-KEYS-ADDED.md
- [ ] Update pages/components with `data-i18n`
- [ ] Test language switching
- [ ] Verify no console errors

---

## 🔗 RELATED FILES

- `i18n-audit-report.md` - Full audit findings
- `i18n-checklist.md` - Implementation tracking
- `assets/data/translations/common.json` - Translation file to update
- `I18N-DOCUMENTATION.md` - Usage guide

---

**Total Missing Keys:** ~310 keys  
**Current Keys in common.json:** ~200 keys  
**Target Total Keys:** ~510 keys

**Status:** 🔴 Critical - Translation keys needed for complete i18n
