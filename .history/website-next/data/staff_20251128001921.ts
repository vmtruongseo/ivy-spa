export interface Staff {
  id: string;
  name: string;
  title: string;
  role: string;
  avatar: string;
  bio: string;
  specialties: string[];
  experience: string;
  education?: string;
  locations: string[];
  languages: string[];
  certifications?: string[];
  achievements?: string[];
  available: boolean;
  featured: boolean;
  displayOrder: number;
  workLocation?: string;
  phone?: string;
  clinics?: {
    name: string;
    address: string;
  }[];
  isDefault?: boolean;
}

export const STAFF: Staff[] = [
  {
    "id": "ivy-nguyen",
    "name": "Ivy Nguyễn",
    "title": "Founder & CEO",
    "role": "supper-manager",
    "avatar": "/images/mock/team-ivy-nguyen-founder.jpg",
    "bio": "19 năm kinh nghiệm trong ngành làm đẹp. Khởi nghiệp từ hai bàn tay trắng với đam mê mãnh liệt, Miss Ivy đã xây dựng Ivy Beauty & Spa thành thương hiệu uy tín trong cộng đồng phụ nữ Việt tại Canada.",
    "specialties": [
      "Phân tích da chuyên sâu",
      "Phun xăm thẩm mỹ",
      "Chăm sóc da cao cấp",
      "Tư vấn làm đẹp toàn diện"
    ],
    "experience": "19 năm",
    "education": "Chuyên gia Thẩm Mỹ Y Khoa",
    "locations": ["scarborough", "woodbridge", "thornhill"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "Master in Aesthetic Medicine",
      "Advanced Skin Analysis",
      "Permanent Makeup Expert"
    ],
    "achievements": [
      "Xây dựng Ivy Beauty & Spa từ 2006",
      "Phục vụ hơn 50,000 khách hàng",
      "Thương hiệu tin cậy trong cộng đồng Việt Canada"
    ],
    "available": true,
    "featured": true,
    "displayOrder": 1
  },
  {
    "id": "thanh-phan",
    "name": "Thanh Phan",
    "title": "Brand Director",
    "role": "Giám Đốc Thương Hiệu",
    "avatar": "/images/mock/team-ms-thanh-phan-brand-director.jpg",
    "bio": "Tác giả cuốn 'The Next Level'. 27 năm kinh nghiệm trong ngành làm đẹp, 21 năm tại các tập đoàn mỹ phẩm hàng đầu thế giới. Tốt nghiệp loại ưu chuyên ngành Thẩm Mỹ Y Khoa tại Anderson College, Canada.",
    "specialties": [
      "Thẩm mỹ y khoa",
      "Chiến lược thương hiệu",
      "Chăm sóc da cao cấp",
      "Tư vấn làm đẹp bền vững"
    ],
    "experience": "27 năm",
    "education": "Medical Aesthetics - Anderson College (Honors)",
    "locations": ["scarborough"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "Medical Aesthetics Specialist",
      "Brand Strategy Expert",
      "Luxury Beauty Consultant"
    ],
    "achievements": [
      "21 năm tại tập đoàn mỹ phẩm quốc tế",
      "Tác giả sách 'The Next Level'",
      "Chuyên gia thẩm mỹ y khoa được chứng nhận"
    ],
    "workLocation": "IVY Scarborough - 3280 Midland Ave, Unit 19 & 20",
    "phone": "416-397-1999",
    "available": true,
    "featured": true,
    "displayOrder": 2
  },
  {
    "id": "johnny-nguyen",
    "name": "Dr. Johnny Nguyễn",
    "title": "Medical Director",
    "role": "supper-manager",
    "avatar": "/images/mock/team-dr-johnny-nguyen-medical-director.jpg",
    "bio": "Bác sĩ người Canada gốc Việt. Điều hành Restoration Medical Woodbridge và Restoration Medical Thornhill. Chuyên gia y tế kết hợp thẩm mỹ y khoa, mang đến hành trình chăm sóc sắc đẹp chuẩn Canada - an toàn, khoa học và hiệu quả lâu dài.",
    "specialties": [
      "Thẩm mỹ y khoa",
      "Điều trị da chuyên sâu",
      "Y học thẩm mỹ",
      "Phục hồi da"
    ],
    "experience": "10+ năm",
    "education": "Doctor of Medicine (MD) - Canada",
    "locations": ["woodbridge", "thornhill"],
    "languages": ["English", "Tiếng Việt"],
    "certifications": [
      "Licensed Medical Doctor - Ontario",
      "Medical Aesthetics Specialist",
      "Advanced Dermatology"
    ],
    "achievements": [
      "Điều hành 2 phòng khám Restoration Medical",
      "Chuyên gia thẩm mỹ y khoa được chứng nhận",
      "Mô hình kết hợp Y tế & Thẩm mỹ tiên tiến"
    ],
    "clinics": [
      {
        "name": "Restoration Medical Woodbridge",
        "address": "Woodbridge, ON"
      },
      {
        "name": "Restoration Medical Thornhill",
        "address": "700 Centre St, Thornhill, ON (inside Walmart)"
      }
    ],
    "available": true,
    "featured": true,
    "displayOrder": 3
  },
  {
    "id": "lan-nguyen",
    "name": "Nguyễn Lan",
    "title": "Senior Aesthetician",
    "role": "Chuyên Viên Phun Xăm",
    "avatar": "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=400&h=400&fit=crop&q=80",
    "bio": "Chuyên gia phun xăm thẩm mỹ với hơn 8 năm kinh nghiệm. Tinh tế trong từng đường nét, chuyên các kỹ thuật phun mày, môi, mí hiện đại nhất.",
    "specialties": [
      "Phun mày Ombre",
      "Phun mày Nano",
      "Phun môi Collagen",
      "Phun mí Digital"
    ],
    "experience": "8 năm",
    "education": "Permanent Makeup Artist Certification",
    "locations": ["scarborough", "woodbridge"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "Advanced Microblading",
      "Ombre Powder Brows",
      "Lip Blush Specialist"
    ],
    "available": true,
    "featured": false,
    "displayOrder": 4
  },
  {
    "id": "kim-tran",
    "name": "Kim Trần",
    "title": "Lash Extension Specialist",
    "role": "Chuyên Viên Nối Mi",
    "avatar": "https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=400&h=400&fit=crop&q=80",
    "bio": "Nghệ nhân nối mi với 7 năm kinh nghiệm. Chuyên các kỹ thuật Classic, Volume, Hybrid với độ cong tự nhiên, bền đẹp lâu dài.",
    "specialties": [
      "Nối mi Classic",
      "Nối mi Volume 5D",
      "Nối mi Hybrid",
      "Nối mi Mega Volume"
    ],
    "experience": "7 năm",
    "education": "Professional Lash Artist Certification",
    "locations": ["scarborough"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "Volume Lash Expert",
      "Mega Volume Specialist"
    ],
    "available": true,
    "featured": false,
    "displayOrder": 5
  },
  {
    "id": "mai-le",
    "name": "Mai Lê",
    "title": "Facial Treatment Expert",
    "role": "Chuyên Viên Chăm Sóc Da",
    "avatar": "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=400&fit=crop&q=80",
    "bio": "Chuyên gia chăm sóc da mặt với 6 năm kinh nghiệm. Thành thạo các liệu trình Hydrafacial, điều trị mụn, lão hóa và các liệu trình cao cấp.",
    "specialties": [
      "Hydrafacial",
      "Điều trị mụn chuyên sâu",
      "Chăm sóc da lão hóa",
      "Oxy-LED Therapy"
    ],
    "experience": "6 năm",
    "education": "Advanced Facial Treatment Certification",
    "locations": ["woodbridge"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "Hydrafacial Certified",
      "Acne Treatment Specialist"
    ],
    "available": true,
    "featured": false,
    "displayOrder": 6
  },
  {
    "id": "linh-pham",
    "name": "Linh Phạm",
    "title": "Body Treatment Specialist",
    "role": "Chuyên Viên Chăm Sóc Toàn Thân",
    "avatar": "https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=400&h=400&fit=crop&q=80",
    "bio": "5 năm kinh nghiệm trong các liệu trình body care. Chuyên massage thái, giảm mỡ, RF cắt da và các dịch vụ thư giãn toàn thân.",
    "specialties": [
      "Massage Thái Thư Giãn",
      "Giảm Mỡ RF",
      "Body Wrapping",
      "Hot Stone Therapy"
    ],
    "experience": "5 năm",
    "education": "Certified Massage Therapist",
    "locations": ["scarborough", "thornhill"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "Thai Massage Certified",
      "RF Body Contouring"
    ],
    "available": true,
    "featured": false,
    "displayOrder": 7
  },
  {
    "id": "huong-nguyen",
    "name": "Hương Nguyễn",
    "title": "Laser Treatment Specialist",
    "role": "Chuyên Viên Laser",
    "avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&q=80",
    "bio": "Chuyên gia điều trị laser với 6 năm kinh nghiệm. Thành thạo Laser Pico, IPL sạc tố và các công nghệ laser hiện đại.",
    "specialties": [
      "Laser Pico",
      "IPL Sạc Tố",
      "Laser Triệt Lông",
      "Điều trị Nám Chuyên Sâu"
    ],
    "experience": "6 năm",
    "education": "Medical Laser Certification",
    "locations": ["woodbridge", "thornhill"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "Pico Laser Certified",
      "IPL Treatment Expert"
    ],
    "available": true,
    "featured": false,
    "displayOrder": 8
  },
  {
    "id": "thuy-vo",
    "name": "Thủy Võ",
    "title": "Nail & Beauty Artist",
    "role": "Chuyên Viên Nail & Trang Điểm",
    "avatar": "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=400&h=400&fit=crop&q=80",
    "bio": "Nghệ sĩ nail và trang điểm với 4 năm kinh nghiệm. Sáng tạo trong từng thiết kế, chuyên nail art cao cấp và makeup tự nhiên.",
    "specialties": [
      "Nail Art Cao Cấp",
      "Gel Polish",
      "Bridal Makeup",
      "Eyelash Tinting"
    ],
    "experience": "4 năm",
    "education": "Professional Nail & Makeup Artist",
    "locations": ["scarborough"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "Nail Art Specialist",
      "Professional Makeup Artist"
    ],
    "available": true,
    "featured": false,
    "displayOrder": 9
  },
  {
    "id": "hong-pham",
    "name": "Hồng Phạm",
    "title": "Skincare Consultant",
    "role": "Chuyên Viên Tư Vấn Da",
    "avatar": "https://images.unsplash.com/photo-1534751516642-a1af1ef26a56?w=400&h=400&fit=crop&q=80",
    "bio": "Chuyên viên tư vấn da với 5 năm kinh nghiệm. Phân tích da chuyên sâu, tư vấn liệu trình phù hợp cho từng loại da.",
    "specialties": [
      "Phân tích da chuyên sâu",
      "Tư vấn skincare",
      "Điều trị da nhạy cảm",
      "Anti-aging consultation"
    ],
    "experience": "5 năm",
    "education": "Skin Analysis Certification",
    "locations": ["thornhill"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "Advanced Skin Analysis",
      "Skincare Consultant"
    ],
    "available": true,
    "featured": false,
    "displayOrder": 10
  },
  {
    "id": "vy-nguyen",
    "name": "Vy Nguyễn",
    "title": "Spa Therapist",
    "role": "Chuyên Viên Spa",
    "avatar": "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&h=400&fit=crop&q=80",
    "bio": "Chuyên gia spa therapy với 6 năm kinh nghiệm. Thành thạo massage mặt, body wrapping và các liệu trình thư giãn cao cấp.",
    "specialties": [
      "Massage Mặt Chuyên Sâu",
      "Aromatherapy",
      "Body Wrapping",
      "Relaxation Therapy"
    ],
    "experience": "6 năm",
    "education": "Certified Spa Therapist",
    "locations": ["woodbridge", "thornhill"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "Spa Therapy Certified",
      "Aromatherapy Specialist"
    ],
    "available": true,
    "featured": false,
    "displayOrder": 11
  },
  {
    "id": "tram-le",
    "name": "Trâm Lê",
    "title": "Aesthetic Technician",
    "role": "Kỹ Thuật Viên Thẩm Mỹ",
    "avatar": "https://images.unsplash.com/photo-1614204424926-196a80bf0be8?w=400&h=400&fit=crop&q=80",
    "bio": "Kỹ thuật viên thẩm mỹ với 4 năm kinh nghiệm. Chuyên vận hành máy móc công nghệ cao, RF cắt da, Oxy-LED và các thiết bị hiện đại.",
    "specialties": [
      "RF Skin Tightening",
      "Oxy-LED Treatment",
      "Microdermabrasion",
      "IPL Technology"
    ],
    "experience": "4 năm",
    "education": "Aesthetic Technology Certification",
    "locations": ["scarborough", "woodbridge"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "RF Treatment Certified",
      "LED Therapy Expert"
    ],
    "available": true,
    "featured": false,
    "displayOrder": 12
  },
  {
    "id": "anh-tran",
    "name": "Anh Trần",
    "title": "Advanced Facial Specialist",
    "role": "Chuyên Viên Facial Cao Cấp",
    "avatar": "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=400&h=400&fit=crop&q=80",
    "bio": "Chuyên viên facial với 7 năm kinh nghiệm. Thành thạo các liệu trình Lift & Tone, Nano Diamond và các công nghệ facial tiên tiến.",
    "specialties": [
      "Lift & Tone Facial",
      "Nano Diamond Silk",
      "24K Gold Facial",
      "Eye Collagen Treatment"
    ],
    "experience": "7 năm",
    "education": "Advanced Facial Therapy Certification",
    "locations": ["scarborough", "woodbridge"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "Microcurrent Specialist",
      "Gold Facial Certified"
    ],
    "available": true,
    "featured": false,
    "displayOrder": 13
  },
  {
    "id": "quynh-nguyen",
    "name": "Quỳnh Nguyễn",
    "title": "Skin Analysis Expert",
    "role": "Chuyên Viên Phân Tích Da",
    "avatar": "https://images.unsplash.com/photo-1588516903720-8ceb67f9ef84?w=400&h=400&fit=crop&q=80",
    "bio": "Chuyên gia phân tích da và điều trị mụn với 5 năm kinh nghiệm. Tư vấn liệu trình phù hợp dựa trên phân tích da chuyên sâu.",
    "specialties": [
      "Skin Analysis",
      "Acne Treatment",
      "Detox CO₂ Facial",
      "Back Facial"
    ],
    "experience": "5 năm",
    "education": "Dermatology & Skin Analysis Certification",
    "locations": ["thornhill"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "Skin Analysis Expert",
      "Acne Specialist"
    ],
    "available": true,
    "featured": false,
    "displayOrder": 14
  },
  {
    "id": "phuong-le",
    "name": "Phương Lê",
    "title": "Medical Aesthetics Specialist",
    "role": "Chuyên Viên Thẩm Mỹ Y Khoa",
    "avatar": "https://images.unsplash.com/photo-1619895092538-128341789043?w=400&h=400&fit=crop&q=80",
    "bio": "Chuyên viên thẩm mỹ y khoa với 6 năm kinh nghiệm. Thành thạo các liệu trình XERF, điều trị nám, tàn nhang và các vấn đề da cao cấp.",
    "specialties": [
      "XERF Skin Lifting",
      "Melasma Treatment",
      "Pigmentation Removal",
      "Medical-grade Facials"
    ],
    "experience": "6 năm",
    "education": "Medical Aesthetics - Advanced Certification",
    "locations": ["woodbridge", "thornhill"],
    "languages": ["Tiếng Việt", "English"],
    "certifications": [
      "XERF Certified Specialist",
      "Medical Aesthetics Expert"
    ],
    "available": true,
    "featured": false,
    "displayOrder": 15
  },
  {
    "id": "staff-any",
    "name": "Bất Kỳ",
    "title": "Available Staff",
    "role": "Chuyên Viên Sẵn Sàng",
    "avatar": "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=400&h=400&fit=crop&q=80",
    "bio": "Hệ thống sẽ tự động chọn chuyên viên phù hợp nhất có lịch trống cho bạn.",
    "specialties": ["Tất cả dịch vụ"],
    "experience": "Đa dạng",
    "locations": ["scarborough", "woodbridge", "thornhill"],
    "languages": ["Tiếng Việt", "English"],
    "available": true,
    "featured": false,
    "isDefault": true,
    "displayOrder": 999
  }
];
