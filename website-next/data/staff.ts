export interface Staff {
  id: string;
  name: string;
  title: string;
  role: string;
  avatar: string;
  bio: string;
  specialties: string[];
  experience: string;
  education: string;
  locations: string[];
  languages: string[];
  certifications: string[];
  achievements: string[];
  available: boolean;
  featured: boolean;
  displayOrder: number;
  workLocation?: string;
  phone?: string;
  clinics?: {
    name: string;
    address: string;
  }[];
}

export const STAFF: Staff[] = [
  {
    "id": "ivy-nguyen",
    "name": "Ivy Nguyễn",
    "title": "Founder & CEO",
    "role": "Founder & CEO",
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
    "role": "Giám Đốc Y Khoa",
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
  }
];
