export type { Service, ServiceCategory } from "../types/service";
import { Service, ServiceCategory } from "../types/service";

export const CATEGORIES: ServiceCategory[] = [
  {
    "id": "facial",
    "slug": "facial",
    "name": {
      "en": "Professional Facials",
      "vi": "Chăm Sóc Da Chuyên Sâu"
    },
    "icon": "spa",
    "image": "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Deep Cleansing · Relaxation · Radiant Glow",
      "vi": "Làm sạch sâu · Thư giãn · Bừng sáng làn da"
    }
  },
  {
    "id": "medical-treatment",
    "slug": "medical-treatment",
    "name": {
      "en": "Medical Skin Treatments",
      "vi": "Điều Trị Da Chuyên Sâu – Y Khoa"
    },
    "icon": "medical_services",
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Melasma · Acne · Aging · Total Skin Rejuvenation",
      "vi": "Nám · Mụn · Lão hóa · Tái sinh toàn diện làn da"
    }
  },
  {
    "id": "advanced-treatment",
    "slug": "advanced-treatment",
    "name": {
      "en": "Skin Conditions - Advanced Treatments",
      "vi": "Điều Trị Da Nâng Cao"
    },
    "icon": "healing",
    "image": "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "For Acne · Scars · Oily Skin · Enlarged Pores",
      "vi": "Mụn · Sẹo · Dầu thừa · Lỗ chân lông to"
    }
  },
  {
    "id": "anti-aging",
    "slug": "anti-aging",
    "name": {
      "en": "Anti-Aging & Skin Lifting",
      "vi": "Nâng Cơ & Trẻ Hoá Da"
    },
    "icon": "face_retouching_natural",
    "image": "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Firming · Contouring · Youth Reawakening",
      "vi": "Săn chắc · Định hình đường nét · Tái sinh làn da"
    }
  },
  {
    "id": "head-spa",
    "slug": "head-spa",
    "name": {
      "en": "Head Spa",
      "vi": "Chăm Sóc Da Đầu & Tóc"
    },
    "icon": "self_improvement",
    "image": "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Rooted in Ritual · Relaxation for Mind & Scalp",
      "vi": "Thư giãn truyền thống – Nuôi dưỡng sâu từ gốc"
    }
  },
  {
    "id": "body-treatment",
    "slug": "body-treatment",
    "name": {
      "en": "Body Treatments",
      "vi": "Liệu Trình Body"
    },
    "icon": "accessibility_new",
    "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Smooth · Brighten · Renew",
      "vi": "Mịn màng · Sáng bật · Tái sinh làn da toàn thân"
    }
  },
  {
    "id": "massage",
    "slug": "massage",
    "name": {
      "en": "Relaxation Massage",
      "vi": "Massage & Thư Giãn"
    },
    "icon": "hot_tub",
    "image": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Ease the body. Quiet the mind.",
      "vi": "Thả lỏng cơ thể – Lắng dịu tâm trí"
    }
  },
  {
    "id": "pmu",
    "slug": "pmu",
    "name": {
      "en": "Permanent Makeup",
      "vi": "Phun Xăm Thẩm Mỹ"
    },
    "icon": "brush",
    "image": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Effortless beauty, precisely defined",
      "vi": "Vẻ đẹp sắc nét – tự nhiên – không tốn công chăm sóc"
    }
  },
  {
    "id": "lashes",
    "slug": "lashes",
    "name": {
      "en": "Eyelash Extensions",
      "vi": "Nối Mi Chuyên Nghiệp"
    },
    "icon": "visibility",
    "image": "https://images.unsplash.com/photo-1511207538754-e8555f2bc187?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Volume · Definition · All-day glamour",
      "vi": "Độ dày · Độ cong · Sắc nét cả ngày dài"
    }
  },
  {
    "id": "packages",
    "slug": "packages",
    "name": {
      "en": "Value Packages",
      "vi": "Gói Chăm Sóc Ưu Đãi"
    },
    "icon": "card_giftcard",
    "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Curated experiences – better together",
      "vi": "Lấy cảm hứng từ thiên nhiên – Làm dịu cơ thể & khơi sáng tâm hồn"
    }
  },
  {
    "id": "waxing",
    "slug": "waxing",
    "name": {
      "en": "Waxing",
      "vi": "Waxing – Triệt Lông Thẩm Mỹ"
    },
    "icon": "soap",
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Smooth skin, perfectly defined",
      "vi": "Làn da mịn màng – Đường nét sắc sảo"
    }
  },
  {
    "id": "body",
    "slug": "body",
    "name": {
      "en": "Body Care & Wellness",
      "vi": "Chăm Sóc & Trị Liệu Toàn Thân"
    },
    "icon": "accessibility_new",
    "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Body treatments, massage, and wellness therapies",
      "vi": "Các liệu trình dưỡng thể, massage và thư giãn toàn diện"
    }
  },
  {
    "id": "laser",
    "slug": "laser",
    "name": {
      "en": "Laser & Advanced Technology",
      "vi": "Công Nghệ Laser & Trị Liệu Cao Cấp"
    },
    "icon": "flash_on",
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Advanced laser treatments for skin rejuvenation and hair removal",
      "vi": "Các liệu trình laser tiên tiến cho trẻ hóa da và triệt lông"
    }
  },
  {
    "id": "laser-hair-removal",
    "slug": "laser-hair-removal",
    "name": {
      "en": "Laser Hair Removal",
      "vi": "Triệt Lông Công Nghệ Cao (Laser)"
    },
    "icon": "flash_on",
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "description": {
      "en": "Safe · Effective · Comfort · Long-lasting smoothness",
      "vi": "An toàn · Êm dịu · Không nóng rát · Hiệu quả lâu dài"
    }
  }
];

export const SERVICES: Service[] = [
  {
    "id": "skin-analysis",
    "categoryId": "facial",
    "name": {
      "en": "Skin Analysis by Medical Esthetician",
      "vi": "Phân Tích Da Bởi Chuyên Gia Y Khoa"
    },
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "duration": 30,
    "price": 0,
    "description": {
      "en": "Complimentary professional skin analysis for first-time clients",
      "vi": "Phân tích da miễn phí cho khách hàng lần đầu"
    },
    "slug": "skin-analysis",
    "isFree": true,
    "isFirstTimeOnly": true,
    "highlights": [
      {
        "icon": "science",
        "text": {
          "vi": "Công nghệ y khoa",
          "en": "Medical Technology"
        }
      },
      {
        "icon": "verified",
        "text": {
          "vi": "Chuyên gia da liễu",
          "en": "Licensed Esthetician"
        }
      }
    ]
  },
  {
    "id": "ivy-signature-facial",
    "categoryId": "facial",
    "name": {
      "en": "Ivy's Signature Facial",
      "vi": "Ivy's Standard Facial"
    },
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 125,
    "description": {
      "en": "A fully customized facial based on expert skin analysis. This treatment deeply cleanses, hydrates, and restores your skin's natural glow. Ideal for all skin types looking for balanced, radiant skin.",
      "vi": "Liệu trình cá nhân hoá 100% dựa trên phân tích làn da chuyên sâu. Làm sạch sâu, cấp ẩm và phục hồi ánh sáng tự nhiên cho da. Phù hợp với mọi loại da đang cần sự cân bằng và tươi mới."
    },
    "benefits": [
      {
        "icon": "psychology",
        "title": {
          "vi": "Phân Tích Da Chuyên Sâu",
          "en": "Expert Skin Analysis"
        },
        "description": {
          "vi": "Đánh giá tình trạng da bằng công nghệ hiện đại, tùy chỉnh liệu trình 100% phù hợp với nhu cầu của bạn",
          "en": "Modern technology skin assessment with 100% customized treatment tailored to your needs"
        }
      },
      {
        "icon": "water_drop",
        "title": {
          "vi": "Làm Sạch & Cấp Ẩm Sâu",
          "en": "Deep Cleansing & Hydration"
        },
        "description": {
          "vi": "Loại bỏ tế bào chết và bụi bẩn tích tụ sâu trong lỗ chân lông, cấp ẩm tức thì cho làn da khỏe đẹp",
          "en": "Remove dead cells and deep-seated dirt from pores, instant hydration for healthy glowing skin"
        }
      },
      {
        "icon": "auto_awesome",
        "title": {
          "vi": "Da Sáng Rạng Rỡ Tự Nhiên",
          "en": "Natural Radiant Glow"
        },
        "description": {
          "vi": "Phục hồi ánh sáng tự nhiên của da, cân bằng độ ẩm, mang lại làn da mịn màng tươi trẻ rạng rỡ",
          "en": "Restore skin's natural luminosity, balance moisture levels, achieve smooth youthful radiant skin"
        }
      }
    ]
  },
  {
    "id": "lift-tone-facial",
    "categoryId": "facial",
    "name": {
      "en": "Lift & Tone Facial",
      "vi": "Lift & Tone Facial"
    },
    "image": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 250,
    "description": {
      "en": "A non-invasive facial workout. Microcurrent lifts and tones facial muscles, while radiofrequency firms and tightens the skin. Reduces fine lines, boosts collagen, and restores youthful definition.",
      "vi": "\"Gym\" cho làn da - sử dụng dòng điện vi mô nâng cơ, kết hợp sóng RF để làm săn chắc tức thì. Giảm nếp nhăn, tái tạo độ đàn hồi và định hình đường nét gương mặt."
    },
    "aftercareId": "lift-tone-facial"
  },
  {
    "id": "detox-co2-facial",
    "categoryId": "facial",
    "name": {
      "en": "Detox CO₂ Facial",
      "vi": "Detox CO₂ Facial"
    },
    "image": "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 190,
    "description": {
      "en": "A skin detox powerhouse. CO₂ infusion removes toxins, targets acne-causing bacteria, and oxygenates the skin - leaving it visibly clearer, brighter, and refreshed.",
      "vi": "Liệu trình thải độc và làm sạch da chuyên sâu. CO₂ giúp loại bỏ độc tố, tiêu diệt vi khuẩn gây mụn và tăng cường oxy cho làn da sáng sạch, khỏe khoắn từ bên trong."
    }
  },
  {
    "id": "snow-white-facial",
    "categoryId": "facial",
    "name": {
      "en": "Snow White Brightening Facial",
      "vi": "Snow White Brightening Facial"
    },
    "image": "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 250,
    "description": {
      "en": "Designed to combat dullness and uneven skin tone. Helps fade dark spots and acne marks, unveiling a brighter, more luminous complexion.",
      "vi": "Chuyên biệt dành cho da xỉn màu, thâm sạm. Làm đều màu da, làm mờ đốm nâu và vết thâm mụn, giúp da trắng sáng, rạng rỡ như tuyết đầu mùa."
    }
  },
  {
    "id": "hydrafacial",
    "categoryId": "facial",
    "name": {
      "en": "HydraFacial",
      "vi": "HydraFacial"
    },
    "image": "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 250,
    "description": {
      "en": "A multi-step, high-performance facial using advanced Vortex technology. Gently exfoliates, extracts impurities, and delivers intense hydration for instantly smoother, glowing skin.",
      "vi": "Liệu trình đa bước với công nghệ Vortex hiện đại. Tẩy tế bào chết nhẹ nhàng, hút sạch bã nhờn và dưỡng ẩm sâu cho làn da tức thì mịn mướt, sáng khoẻ."
    },
    "slug": "hydrafacial",
    "highlights": [
      {
        "icon": "opacity",
        "text": {
          "vi": "Cấp ẩm sâu",
          "en": "Deep Hydration"
        }
      },
      {
        "icon": "soap",
        "text": {
          "vi": "Làm sạch sâu",
          "en": "Deep Cleansing"
        }
      },
      {
        "icon": "wb_sunny",
        "text": {
          "vi": "Da sáng ngay sau 1 buổi",
          "en": "Instant Glow"
        }
      }
    ],
    "aftercareId": "hydrafacial"
  },
  {
    "id": "nano-diamond-facial",
    "categoryId": "facial",
    "name": {
      "en": "Nano Diamond Silk Facial",
      "vi": "Nano Diamond Silk Facial"
    },
    "image": "https://images.unsplash.com/photo-1596178060810-4dd9470d40d9?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 250,
    "description": {
      "en": "Luxury meets performance. Diamond nano-particles help reconnect collagen fibers, boost cellular regeneration, and improve nutrient absorption - resulting in firmer, more elastic skin.",
      "vi": "Công nghệ kim cương nano kết hợp tinh chất sinh học giúp kết nối lại sợi collagen bị đứt gãy, kích hoạt tế bào, hỗ trợ hấp thu dưỡng chất và tăng độ đàn hồi cho da."
    }
  },
  {
    "id": "24k-gold-facial",
    "categoryId": "facial",
    "name": {
      "en": "24K Pure Gold Facial",
      "vi": "24K Pure Gold Facial"
    },
    "image": "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 290,
    "description": {
      "en": "An opulent facial experience using 24K gold to stimulate collagen, firm the skin, and deliver a radiant, \"red carpet\" glow. The ultimate indulgence for aging or tired skin.",
      "vi": "Trải nghiệm đỉnh cao của sự xa xỉ với mặt nạ vàng 24K. Kích thích sản sinh collagen, làm săn chắc da và mang lại làn da căng bóng, toả sáng như trên thảm đỏ."
    },
    "aftercareId": "24k-gold-facial"
  },
  {
    "id": "eye-collagen",
    "categoryId": "facial",
    "name": {
      "en": "Eye Collagen Treatment",
      "vi": "Eye Collagen Treatment"
    },
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "duration": 60,
    "price": 100,
    "description": {
      "en": "A targeted treatment to reduce puffiness, dark circles, and fine lines. Infused with collagen to restore firmness and refresh the delicate eye area.",
      "vi": "Giải pháp phục hồi vùng mắt: giảm bọng, quầng thâm và nếp nhăn. Collagen giúp tái tạo, tăng đàn hồi và làm sáng vùng da mắt mỏng manh."
    }
  },
  {
    "id": "back-facial",
    "categoryId": "facial",
    "name": {
      "en": "Back Facial",
      "vi": "Back Facial"
    },
    "image": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 350,
    "description": {
      "en": "A deep-cleansing and exfoliating treatment designed for back acne. Clarifies pores, smooths skin texture, and promotes a clean, healthy back.",
      "vi": "Đặc biệt dành cho da lưng bị mụn. Làm sạch sâu và tẩy tế bào chết cho vùng lưng. Làm thông thoáng lỗ chân lông, mịn da và mang lại làn da lưng tươi mới, khoẻ mạnh."
    }
  },
  {
    "id": "skin-detox",
    "categoryId": "medical-treatment",
    "name": {
      "en": "Skin Detox",
      "vi": "Thải Độc Da Chuyên Sâu"
    },
    "image": "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=1200&h=800&fit=crop&q=85",
    "duration": 60,
    "price": 500,
    "description": {
      "en": "Hit reset on your skin. This deep-cleansing treatment flushes out toxins, unclogs pores, and reboots your skin's clarity from within.",
      "vi": "Làm mới làn da từ bên trong. Liệu trình làm sạch sâu, loại bỏ độc tố và bít tắc tận gốc, giúp da thông thoáng, tươi sáng và khoẻ mạnh tức thì."
    }
  },
  {
    "id": "skin-renewal",
    "categoryId": "medical-treatment",
    "name": {
      "en": "Skin Renewal Treatment",
      "vi": "Tái Tạo Làn Da Toàn Diện"
    },
    "image": "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 800,
    "description": {
      "en": "Say goodbye to dull, tired skin. This advanced treatment restores smoothness, bounce, and a healthy glow in just one session.",
      "vi": "Giải pháp cho làn da xỉn màu, thiếu sức sống. Chỉ sau một buổi, làn da trở nên mịn màng, săn chắc và bừng sáng khoẻ khoắn."
    }
  },
  {
    "id": "vip-whitening",
    "categoryId": "medical-treatment",
    "name": {
      "en": "VIP Whitening Program",
      "vi": "Liệu Trình Trắng Sáng Da VIP"
    },
    "image": "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 1800,
    "description": {
      "en": "Turn up the radiance. This exclusive brightening series evens out skin tone, fades discoloration, and reveals a glowing, luminous complexion.",
      "vi": "Thắp sáng làn da của bạn. Bộ liệu trình cao cấp giúp làm đều màu, giảm thâm sạm, và khơi dậy vẻ trắng sáng, rạng rỡ từ bên trong."
    }
  },
  {
    "id": "melasma-treatment",
    "categoryId": "medical-treatment",
    "name": {
      "en": "Melasma & Freckles Solution",
      "vi": "Điều Trị Nám & Tàn Nhang Chuyên Sâu"
    },
    "image": "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 2000,
    "description": {
      "en": "Targeted, powerful, proven. Designed to break down stubborn pigmentation and melasma for clearer, more even-toned skin.",
      "vi": "Tác động chính xác, hiệu quả rõ rệt. Đánh bay các mảng nám cứng đầu và đốm sắc tố, phục hồi làn da đều màu, tươi sáng hơn từng ngày."
    }
  },
  {
    "id": "skin-tag-removal",
    "categoryId": "medical-treatment",
    "name": {
      "en": "Skin Tag & Mole Removal",
      "vi": "Loại Bỏ Mụn Thịt / Nốt Ruồi"
    },
    "image": "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=1200&h=800&fit=crop&q=85",
    "duration": 30,
    "price": 50,
    "description": {
      "en": "Quick, safe, and precise. Remove unwanted skin tags or moles with zero hassle and minimal downtime.",
      "vi": "Loại bỏ nhanh chóng và an toàn các nốt mụn thịt hay nốt ruồi nhỏ – không đau, không để lại dấu vết, không cần thời gian nghỉ dưỡng."
    }
  },
  {
    "id": "ivy-signature-package",
    "categoryId": "medical-treatment",
    "name": {
      "en": "The Ivy Signature Package",
      "vi": "Gói Điều Trị Y Khoa Cao Cấp Ivy Signature"
    },
    "image": "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&h=800&fit=crop&q=85",
    "duration": 0,
    "price": 5000,
    "description": {
      "en": "Treatment journey gives skin revolution. This fully personalized program combines top-tier medical technologies to dramatically transform your skin. Built on science. Backed by results. Trusted by thousands.",
      "vi": "Liệu trình điều trị mang đến cuộc cách mạng cho làn da. Phác đồ cá nhân hoá toàn diện, kết hợp các công nghệ y khoa hàng đầu để biến đổi làn da mạnh mẽ. Dựa trên khoa học - Kiểm chứng bằng kết quả - Tin tưởng bởi hàng ngàn khách hàng."
    }
  },
  {
    "id": "acne-scar-treatment",
    "categoryId": "advanced-treatment",
    "name": {
      "en": "Acne Scars & Blemish Revision",
      "vi": "Xoá Sẹo Mụn & Làm Đều Màu Da"
    },
    "image": "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=1200&h=800&fit=crop&q=85",
    "duration": 60,
    "price": 200,
    "description": {
      "en": "Designed for post-acne recovery, this corrective treatment fades scars, minimizes enlarged pores, and evens out tone for smooth, renewed skin.",
      "vi": "Liệu trình phục hồi sau mụn giúp mờ sẹo, thu nhỏ lỗ chân lông và làm đều sắc tố – tái tạo làn da láng mịn, đầy sức sống."
    },
    "slug": "acne-scar-treatment",
    "highlights": [
      {
        "icon": "healing",
        "text": {
          "vi": "Xóa sẹo hiệu quả",
          "en": "Effective scar removal"
        }
      },
      {
        "icon": "verified",
        "text": {
          "vi": "Bảo hành 6 tháng",
          "en": "6-month warranty"
        }
      },
      {
        "icon": "science",
        "text": {
          "vi": "Công nghệ y khoa",
          "en": "Medical Technology"
        }
      }
    ],
    "aftercareId": "acne-scar-treatment"
  },
  {
    "id": "back-acne-treatment",
    "categoryId": "advanced-treatment",
    "name": {
      "en": "Back Acne & Folliculitis Solution",
      "vi": "Điều Trị Mụn Lưng & Viêm Nang Lông"
    },
    "image": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 2500,
    "description": {
      "en": "A powerful protocol for stubborn body breakouts. Combining biological peels and nano light therapy, it clears active acne, soothes inflammation, and prevents future flare-ups.",
      "vi": "Kết hợp peeling sinh học và công nghệ ánh sáng nano – làm sạch sâu, tiêu viêm và ngăn ngừa tái phát hiệu quả."
    },
    "highlights": [
      {
        "icon": "healing",
        "text": {
          "vi": "Trị mụn hiệu quả",
          "en": "Effective Acne Treatment"
        }
      },
      {
        "icon": "tungsten",
        "text": {
          "vi": "Công nghệ ánh sáng nano",
          "en": "Nano Light Therapy"
        }
      },
      {
        "icon": "event_repeat",
        "text": {
          "vi": "3 buổi liệu trình",
          "en": "3 Sessions Included"
        }
      }
    ]
  },
  {
    "id": "xerf-skin-lifting",
    "categoryId": "anti-aging",
    "name": {
      "en": "XERF Skin Lifting – The Future of Non-Invasive Rejuvenation",
      "vi": "XERF – Giải Pháp Nâng Cơ Không Xâm Lấn Hàng Đầu"
    },
    "image": "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 2000,
    "description": {
      "en": "No pain. No needles. No downtime. Immediate firming effect on jawline, cheeks, brow, and eyes. Structural rejuvenation that lasts. Harnessing SOFT™ technology by Cynosure Lutronic, XERF reaches where aging begins—deep in the dermis and subcutaneous layers. It rebuilds collagen and elastin from within, naturally lifting and redefining facial contours.",
      "vi": "Không đau – Không kim tiêm – Không nghỉ dưỡng. Nâng cơ rõ rệt ở vùng hàm, má, trán và quanh mắt. Hiệu quả trẻ hoá cấu trúc sâu – không chỉ bề mặt. Sử dụng công nghệ SOFT™ từ Cynosure Lutronic, XERF tác động chính xác vào lớp trung bì và mô mỡ dưới da – nơi lão hoá bắt đầu."
    }
  },
  {
    "id": "oriental-head-spa",
    "categoryId": "head-spa",
    "name": {
      "en": "IVY Oriental Head Spa",
      "vi": "IVY Oriental Head Spa"
    },
    "image": "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 110,
    "description": {
      "en": "Indulge in an Eastern-inspired renewal ritual. A botanical herbal shampoo merges with acupressure massage across the scalp, neck, shoulders, and back, followed by a lifting mini facial. More than just a treatment—it's a sanctuary of stillness and restoration for both skin and spirit.",
      "vi": "Một nghi lễ dưỡng sinh phục hồi từ Đông phương. Gội đầu bằng thảo dược thiên nhiên kết hợp massage bấm huyệt vùng da đầu, cổ, vai, lưng, cùng với mini facial nâng cơ thư giãn. Hơn cả một liệu trình – đây là khoảng lặng chữa lành cho làn da và tâm trí."
    }
  },
  {
    "id": "body-scrub-whitening",
    "categoryId": "body-treatment",
    "name": {
      "en": "Full Body Scrub & Whitening",
      "vi": "Tẩy Tế Bào Chết & Dưỡng Trắng Toàn Thân"
    },
    "image": "https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 2000,
    "description": {
      "en": "Reveal smoother, more luminous skin with this luxurious trio. Gentle exfoliation removes dull buildup, brightens tone, and revives your body with lasting radiance and confidence.",
      "vi": "Lột bỏ lớp sần xỉn màu, đánh thức làn da mượt mà và rạng rỡ. Bộ ba liệu trình giúp tái tạo bề mặt da, làm đều màu và tiếp thêm sự tự tin từ làn da sáng khỏe."
    }
  },
  {
    "id": "underarm-treatment",
    "categoryId": "body-treatment",
    "name": {
      "en": "Underarm Odor & Brightening Therapy",
      "vi": "Liệu Pháp Khử Mùi & Làm Sáng Vùng Dưới Cánh Tay"
    },
    "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=800&fit=crop&q=85",
    "duration": 60,
    "price": 1200,
    "description": {
      "en": "A focused protocol combining biological peeling and laser care to neutralize odor and visibly lighten underarm skin—leaving you fresh, even-toned, and confidently bare.",
      "vi": "Chăm sóc chuyên biệt cho vùng da nhạy cảm. Kết hợp peeling sinh học và laser hiện đại để loại bỏ mùi, làm sáng và giúp vùng dưới cánh tay đều màu, sạch thoáng, tự tin khoe da."
    }
  },
  {
    "id": "keratosis-pilaris",
    "categoryId": "body-treatment",
    "name": {
      "en": "Keratosis Pilaris Smoothing Treatment",
      "vi": "Điều Trị Viêm Nang Lông & Dày Sừng Nang Lông"
    },
    "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=800&fit=crop&q=85",
    "duration": 60,
    "price": 2000,
    "description": {
      "en": "Target rough, bumpy skin with this gentle resurfacing solution. Dissolves keratin buildup and improves ingrown hair concerns, revealing smoother, softer skin on arms or thighs.",
      "vi": "Dành riêng cho làn da sần sùi ở tay, đùi. Liệu trình giúp loại bỏ lớp sừng tắc nghẽn, cải thiện tình trạng lông mọc ngược, làm dịu và làm mềm da hiệu quả."
    }
  },
  {
    "id": "hot-stone-massage-30",
    "categoryId": "massage",
    "name": {
      "en": "Hot Stone Body Massage - 30 min",
      "vi": "Massage Đá Nóng Toàn Thân - 30 phút"
    },
    "image": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&h=800&fit=crop&q=85",
    "duration": 30,
    "price": 60,
    "description": {
      "en": "Warm basalt stones melt away tension, paired with expert strokes to restore balance and deep relaxation throughout the body.",
      "vi": "Đá nóng tự nhiên kết hợp kỹ thuật massage chuyên sâu giúp giải phóng căng thẳng, làm dịu cơ bắp và khơi lại trạng thái cân bằng trọn vẹn."
    }
  },
  {
    "id": "hot-stone-massage-60",
    "categoryId": "massage",
    "name": {
      "en": "Hot Stone Body Massage - 60 min",
      "vi": "Massage Đá Nóng Toàn Thân - 60 phút"
    },
    "image": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&h=800&fit=crop&q=85",
    "duration": 60,
    "price": 100,
    "description": {
      "en": "Warm basalt stones melt away tension, paired with expert strokes to restore balance and deep relaxation throughout the body.",
      "vi": "Đá nóng tự nhiên kết hợp kỹ thuật massage chuyên sâu giúp giải phóng căng thẳng, làm dịu cơ bắp và khơi lại trạng thái cân bằng trọn vẹn."
    }
  },
  {
    "id": "hot-stone-massage-90",
    "categoryId": "massage",
    "name": {
      "en": "Hot Stone Body Massage - 90 min",
      "vi": "Massage Đá Nóng Toàn Thân - 90 phút"
    },
    "image": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 140,
    "description": {
      "en": "Warm basalt stones melt away tension, paired with expert strokes to restore balance and deep relaxation throughout the body.",
      "vi": "Đá nóng tự nhiên kết hợp kỹ thuật massage chuyên sâu giúp giải phóng căng thẳng, làm dịu cơ bắp và khơi lại trạng thái cân bằng trọn vẹn."
    }
  },
  {
    "id": "hot-stone-massage-120",
    "categoryId": "massage",
    "name": {
      "en": "Hot Stone Body Massage - 120 min",
      "vi": "Massage Đá Nóng Toàn Thân - 120 phút"
    },
    "image": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&h=800&fit=crop&q=85",
    "duration": 120,
    "price": 180,
    "description": {
      "en": "Warm basalt stones melt away tension, paired with expert strokes to restore balance and deep relaxation throughout the body.",
      "vi": "Đá nóng tự nhiên kết hợp kỹ thuật massage chuyên sâu giúp giải phóng căng thẳng, làm dịu cơ bắp và khơi lại trạng thái cân bằng trọn vẹn."
    }
  },
  {
    "id": "foot-massage-30",
    "categoryId": "massage",
    "name": {
      "en": "Herbal Foot Massage - 30 min",
      "vi": "Massage Chân Thảo Dược - 30 phút"
    },
    "image": "https://images.unsplash.com/photo-1598662779094-110c2bad80b5?w=1200&h=800&fit=crop&q=85",
    "duration": 30,
    "price": 60,
    "description": {
      "en": "This revitalizing therapy combines ancient herbal compress and reflexology techniques to relieve leg fatigue, promote circulation, and restore grounded calm.",
      "vi": "Liệu pháp truyền thống kết hợp túi thảo dược và ấn huyệt vùng bàn chân giúp giảm mỏi, tăng tuần hoàn và mang lại cảm giác thư giãn trọn vẹn từ bước chân."
    }
  },
  {
    "id": "foot-massage-60",
    "categoryId": "massage",
    "name": {
      "en": "Herbal Foot Massage - 60 min",
      "vi": "Massage Chân Thảo Dược - 60 phút"
    },
    "image": "https://images.unsplash.com/photo-1598662779094-110c2bad80b5?w=1200&h=800&fit=crop&q=85",
    "duration": 60,
    "price": 100,
    "description": {
      "en": "This revitalizing therapy combines ancient herbal compress and reflexology techniques to relieve leg fatigue, promote circulation, and restore grounded calm.",
      "vi": "Liệu pháp truyền thống kết hợp túi thảo dược và ấn huyệt vùng bàn chân giúp giảm mỏi, tăng tuần hoàn và mang lại cảm giác thư giãn trọn vẹn từ bước chân."
    }
  },
  {
    "id": "belly-massage",
    "categoryId": "massage",
    "name": {
      "en": "Downsize Belly Sculpting Massage",
      "vi": "Massage Tạo Dáng Vùng Bụng"
    },
    "image": "https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=1200&h=800&fit=crop&q=85",
    "duration": 60,
    "price": 160,
    "description": {
      "en": "Firm, tone, and detox. A focused abdominal massage stimulates circulation, supports internal cleansing, and defines the waistline. Ideal for postnatal care or targeted slimming.",
      "vi": "Định hình cơ bụng là trọng tâm. Massage chuyên sâu vùng bụng giúp kích hoạt tuần hoàn máu, hỗ trợ thải độc, giải phóng khí tồn đọng và làm gọn vòng eo rõ rệt. Hoàn hảo cho phụ nữ sau sinh hoặc người cần cải thiện vóc dáng vùng bụng."
    }
  },
  {
    "id": "pmu-brows-ombre",
    "categoryId": "pmu",
    "name": {
      "en": "Ombre Shading Brows",
      "vi": "Chân Mày Ombre Shading"
    },
    "image": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1200&h=800&fit=crop&q=85",
    "duration": 120,
    "price": 500,
    "description": {
      "en": "Softly shaded brows with a gradient finish for a naturally fuller look.",
      "vi": "Hiệu ứng chuyển sắc tự nhiên, tạo dáng mày mềm mại, đều màu, giúp khuôn mặt rạng rỡ mà vẫn giữ nét hài hòa."
    },
    "highlights": [
      {
        "icon": "brush",
        "text": {
          "vi": "Tạo dáng tự nhiên",
          "en": "Natural Shaping"
        }
      },
      {
        "icon": "palette",
        "text": {
          "vi": "Chuyển sắc ombre",
          "en": "Gradient Ombre"
        }
      },
      {
        "icon": "schedule",
        "text": {
          "vi": "Bao gồm dặm lại",
          "en": "Touch-up Included"
        }
      }
    ],
    "aftercareId": "pmu-brows-ombre"
  },
  {
    "id": "pmu-brows-correction",
    "categoryId": "pmu",
    "name": {
      "en": "Brows Correction",
      "vi": "Sửa Dáng/Màu Chân Mày"
    },
    "image": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1200&h=800&fit=crop&q=85",
    "duration": 120,
    "price": 600,
    "description": {
      "en": "Revise shape or color from previous work. Includes detailed reshaping and tonal correction.",
      "vi": "Hiệu chỉnh dáng hoặc màu mày đã xăm cũ. Thiết kế lại đường nét chuẩn xác, lên màu cân đối và khắc phục lỗi cũ."
    }
  },
  {
    "id": "pmu-brows-removal",
    "categoryId": "pmu",
    "name": {
      "en": "Combo Laser Removal & Correction",
      "vi": "Xoá + Chỉnh Sửa Chân Mày"
    },
    "image": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1200&h=800&fit=crop&q=85",
    "duration": 0,
    "price": 0,
    "description": {
      "en": "For brows with old pigment or incorrect shapes, we offer tailored plans to remove and redefine with precision.",
      "vi": "Dành cho chân mày có mực cũ hoặc dáng sai lệch. Kết hợp công nghệ xoá mực và chỉnh sửa để tái tạo dáng mày mới, chuẩn từng đường nét."
    }
  },
  {
    "id": "pmu-lips",
    "categoryId": "pmu",
    "name": {
      "en": "Lip Tint / Shading",
      "vi": "Phun Môi Tự Nhiên"
    },
    "image": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200&h=800&fit=crop&q=85",
    "duration": 120,
    "price": 650,
    "description": {
      "en": "Adds a soft flush of color and youthful definition to lips. Evens tone and enhances shape naturally.",
      "vi": "Tạo sắc môi hồng hào, tươi tắn và mềm mịn. Che khuyết điểm môi thâm, cải thiện viền môi nhạt màu."
    },
    "aftercareId": "pmu-lips"
  },
  {
    "id": "pmu-eyeliner-top",
    "categoryId": "pmu",
    "name": {
      "en": "Top Eyeliner",
      "vi": "Mí Trên"
    },
    "image": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 500,
    "description": {
      "en": "Defines and lifts the eyes with a precise line that stays smudge-free, all day.",
      "vi": "Tạo đường kẻ mắt sắc nét, nâng mí nhẹ nhàng giúp đôi mắt trông sâu và có hồn."
    },
    "aftercareId": "pmu-eyeliner-top"
  },
  {
    "id": "pmu-eyeliner-bottom",
    "categoryId": "pmu",
    "name": {
      "en": "Bottom Eyeliner",
      "vi": "Mí Dưới"
    },
    "image": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1200&h=800&fit=crop&q=85",
    "duration": 60,
    "price": 350,
    "description": {
      "en": "Enhances the lower lash line subtly for extra depth and balance.",
      "vi": "Nhấn mí dưới nhẹ nhàng, cân đối ánh nhìn và tăng chiều sâu tự nhiên cho đôi mắt."
    }
  },
  {
    "id": "lash-classic",
    "categoryId": "lashes",
    "name": {
      "en": "Classic Lashes",
      "vi": "Nối Mi Classic"
    },
    "image": "https://images.unsplash.com/photo-1511207538754-e8555f2bc187?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 120,
    "description": {
      "en": "One extension per lash for a clean, natural enhancement.",
      "vi": "Nối 1 sợi/mi tự nhiên, phù hợp phong cách nhẹ nhàng, thanh lịch."
    },
    "aftercareId": "lash-extensions-classic"
  },
  {
    "id": "lash-volume",
    "categoryId": "lashes",
    "name": {
      "en": "Volume Lashes",
      "vi": "Nối Mi Volume"
    },
    "image": "https://images.unsplash.com/photo-1511207538754-e8555f2bc187?w=1200&h=800&fit=crop&q=85",
    "duration": 120,
    "price": 170,
    "description": {
      "en": "Multiple ultra-light lashes per natural lash to build fullness.",
      "vi": "Nối nhiều sợi siêu mảnh/mi tạo độ dày vừa phải, mềm mại và nổi bật."
    }
  },
  {
    "id": "lash-mega-volume",
    "categoryId": "lashes",
    "name": {
      "en": "Mega Volume Lashes",
      "vi": "Nối Mi Mega Volume"
    },
    "image": "https://images.unsplash.com/photo-1511207538754-e8555f2bc187?w=1200&h=800&fit=crop&q=85",
    "duration": 150,
    "price": 200,
    "description": {
      "en": "Dramatic, ultra-dense volume for maximum impact.",
      "vi": "Phong cách đậm nét, ấn tượng – phù hợp đi tiệc hoặc muốn thu hút ánh nhìn."
    }
  },
  {
    "id": "lash-removal",
    "categoryId": "lashes",
    "name": {
      "en": "Lash Removal",
      "vi": "Tháo Mi"
    },
    "image": "https://images.unsplash.com/photo-1511207538754-e8555f2bc187?w=1200&h=800&fit=crop&q=85",
    "duration": 30,
    "price": 25,
    "description": {
      "en": "Safe and gentle removal of lash extensions.",
      "vi": "Tháo mi an toàn và nhẹ nhàng."
    }
  },
  {
    "id": "package-breeze",
    "categoryId": "packages",
    "name": {
      "en": "Breeze (Gió)",
      "vi": "Gió (Breeze)"
    },
    "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=800&fit=crop&q=85",
    "duration": 120,
    "price": 190,
    "description": {
      "en": "Facial treatment combined with full body massage for complete relaxation.",
      "vi": "Liệu trình chăm sóc da mặt kết hợp massage toàn thân để thư giãn trọn vẹn."
    }
  },
  {
    "id": "package-blossom",
    "categoryId": "packages",
    "name": {
      "en": "Blossom (Hoa)",
      "vi": "Hoa (Blossom)"
    },
    "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=800&fit=crop&q=85",
    "duration": 120,
    "price": 190,
    "description": {
      "en": "Facial treatment with relaxing hair wash ritual.",
      "vi": "Liệu trình chăm sóc da mặt kết hợp gội đầu dưỡng sinh."
    }
  },
  {
    "id": "package-wave",
    "categoryId": "packages",
    "name": {
      "en": "Wave (Sóng)",
      "vi": "Sóng (Wave)"
    },
    "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=800&fit=crop&q=85",
    "duration": 120,
    "price": 190,
    "description": {
      "en": "Full body massage combined with hair wash for total relaxation.",
      "vi": "Massage toàn thân kết hợp gội đầu để thư giãn hoàn toàn."
    }
  },
  {
    "id": "package-cloud",
    "categoryId": "packages",
    "name": {
      "en": "Cloud (Mây)",
      "vi": "Mây (Cloud)"
    },
    "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=800&fit=crop&q=85",
    "duration": 120,
    "price": 190,
    "description": {
      "en": "Facial treatment with therapeutic foot massage.",
      "vi": "Liệu trình chăm sóc da mặt kết hợp massage chân thảo dược."
    }
  },
  {
    "id": "package-stream",
    "categoryId": "packages",
    "name": {
      "en": "Stream (Suối) - Best Seller",
      "vi": "Suối (Stream) - Khách Yêu Thích Nhất"
    },
    "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=800&fit=crop&q=85",
    "duration": 180,
    "price": 280,
    "description": {
      "en": "Complete wellness package combining facial, body massage, and hair wash.",
      "vi": "Gói chăm sóc toàn diện kết hợp facial, massage body và gội đầu."
    }
  },
  {
    "id": "package-flora",
    "categoryId": "packages",
    "name": {
      "en": "Flora (Hoa nở)",
      "vi": "Hoa Nở (Flora)"
    },
    "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&h=800&fit=crop&q=85",
    "duration": 240,
    "price": 360,
    "description": {
      "en": "The ultimate relaxation experience with facial, body massage, foot massage, and hair wash.",
      "vi": "Trải nghiệm thư giãn tối đa với facial, massage body, massage chân và gội đầu."
    }
  },
  {
    "id": "wax-eyebrows",
    "categoryId": "waxing",
    "name": {
      "en": "Eyebrows",
      "vi": "Chân mày"
    },
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "duration": 15,
    "price": 15
  },
  {
    "id": "wax-upper-lip",
    "categoryId": "waxing",
    "name": {
      "en": "Upper Lip",
      "vi": "Mé môi"
    },
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "duration": 10,
    "price": 12
  },
  {
    "id": "wax-chin",
    "categoryId": "waxing",
    "name": {
      "en": "Chin",
      "vi": "Cằm"
    },
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "duration": 10,
    "price": 12
  },
  {
    "id": "wax-full-legs",
    "categoryId": "waxing",
    "name": {
      "en": "Full Legs",
      "vi": "Chân (cả)"
    },
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "duration": 45,
    "price": 60
  },
  {
    "id": "wax-half-legs",
    "categoryId": "waxing",
    "name": {
      "en": "Half Legs",
      "vi": "Chân (nửa)"
    },
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "duration": 30,
    "price": 35
  },
  {
    "id": "wax-full-arms",
    "categoryId": "waxing",
    "name": {
      "en": "Full Arms",
      "vi": "Tay (cả)"
    },
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "duration": 30,
    "price": 40
  },
  {
    "id": "wax-half-arms",
    "categoryId": "waxing",
    "name": {
      "en": "Half Arms",
      "vi": "Tay (nửa)"
    },
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "duration": 20,
    "price": 30
  },
  {
    "id": "wax-underarms",
    "categoryId": "waxing",
    "name": {
      "en": "Underarms",
      "vi": "Nách"
    },
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "duration": 15,
    "price": 20
  },
  {
    "id": "wax-full-face",
    "categoryId": "waxing",
    "name": {
      "en": "Full Face",
      "vi": "Toàn mặt"
    },
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "duration": 30,
    "price": 45
  },
  {
    "id": "wax-brazilian",
    "categoryId": "waxing",
    "name": {
      "en": "Brazilian",
      "vi": "Vùng bikini"
    },
    "image": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=1200&h=800&fit=crop&q=85",
    "duration": 30,
    "price": 60,
    "description": {
      "en": "Starting from $60",
      "vi": "Từ 60$"
    }
  },
  {
    "id": "laser-lips",
    "categoryId": "laser-hair-removal",
    "name": {
      "en": "Lips",
      "vi": "Môi"
    },
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "duration": 20,
    "price": 65
  },
  {
    "id": "laser-chin",
    "categoryId": "laser-hair-removal",
    "name": {
      "en": "Chin",
      "vi": "Cằm"
    },
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "duration": 20,
    "price": 70
  },
  {
    "id": "laser-full-face",
    "categoryId": "laser-hair-removal",
    "name": {
      "en": "Full Face",
      "vi": "Toàn mặt"
    },
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "duration": 40,
    "price": 130
  },
  {
    "id": "laser-underarms",
    "categoryId": "laser-hair-removal",
    "name": {
      "en": "Underarms",
      "vi": "Nách"
    },
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "duration": 20,
    "price": 70,
    "slug": "laser-underarms",
    "highlights": [
      {
        "icon": "flash_on",
        "text": {
          "vi": "Công nghệ Laser an toàn",
          "en": "Safe Laser Technology"
        }
      },
      {
        "icon": "verified",
        "text": {
          "vi": "Triệt lông vĩnh viễn",
          "en": "Permanent Hair Removal"
        }
      },
      {
        "icon": "spa",
        "text": {
          "vi": "Không đau không kích ứng",
          "en": "Painless & Gentle"
        }
      }
    ]
  },
  {
    "id": "laser-full-arms",
    "categoryId": "laser-hair-removal",
    "name": {
      "en": "Full Arms",
      "vi": "Tay (cả)"
    },
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "duration": 60,
    "price": 200
  },
  {
    "id": "laser-chest",
    "categoryId": "laser-hair-removal",
    "name": {
      "en": "Chest",
      "vi": "Ngực"
    },
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "duration": 45,
    "price": 210
  },
  {
    "id": "laser-bikini",
    "categoryId": "laser-hair-removal",
    "name": {
      "en": "Bikini Line",
      "vi": "Viền bikini"
    },
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "duration": 30,
    "price": 80
  },
  {
    "id": "laser-full-legs",
    "categoryId": "laser-hair-removal",
    "name": {
      "en": "Full Legs",
      "vi": "Chân (cả)"
    },
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "duration": 90,
    "price": 290
  },
  {
    "id": "laser-full-body",
    "categoryId": "laser-hair-removal",
    "name": {
      "en": "Full Body",
      "vi": "Toàn thân"
    },
    "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=1200&h=800&fit=crop&q=85",
    "duration": 180,
    "price": 780,
    "description": {
      "en": "Free consultation available. Please shave the area within 24 hours of your session to maximise the effect.",
      "vi": "Miễn phí tư vấn. Quý khách vui lòng cạo vùng da cần triệt lông trong vòng 24h trước buổi hẹn để đạt hiệu quả tối ưu."
    }
  },
  {
    "id": "body-care",
    "categoryId": "body",
    "name": {
      "vi": "Chăm Sóc Toàn Thân",
      "en": "Body Care"
    },
    "image": "/assets/images/services/body-care.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Chăm Sóc Toàn Thân chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Body Care service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "body-care",
    "isFree": false,
    "highlights": [
      {
        "icon": "spa",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "massage-body",
    "categoryId": "body",
    "name": {
      "vi": "Massage Toàn Thân",
      "en": "Full Body Massage"
    },
    "image": "/assets/images/services/massage-body.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Massage Toàn Thân chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Full Body Massage service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "massage-body",
    "isFree": false,
    "highlights": [
      {
        "icon": "self_improvement",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "massage-mat",
    "categoryId": "body",
    "name": {
      "vi": "Massage Mặt",
      "en": "Facial Massage"
    },
    "image": "/assets/images/services/massage-mat.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Massage Mặt chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Facial Massage service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "massage-mat",
    "isFree": false,
    "highlights": [
      {
        "icon": "face_retouching_natural",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "massage-thai",
    "categoryId": "body",
    "name": {
      "vi": "Massage Thái",
      "en": "Thai Massage"
    },
    "image": "/assets/images/services/massage-thai.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Massage Thái chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Thai Massage service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "massage-thai",
    "isFree": false,
    "highlights": [
      {
        "icon": "fitness_center",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "tam-trang",
    "categoryId": "body",
    "name": {
      "vi": "Tẩy Tế Bào Chết & Làm Sáng Toàn Thân",
      "en": "Full Body Whitening Scrub"
    },
    "image": "/assets/images/services/tam-trang.jpg",
    "duration": 120,
    "price": 667,
    "description": {
      "vi": "Liệu trình sử dụng hỗn hợp tẩy tế bào chết từ đường, muối khoáng và tinh dầu thiên nhiên, giúp loại bỏ lớp sừng và tế bào chết trên bề mặt da. Kết hợp massage kích thích tuần hoàn và tái tạo tế bào, mang lại làn da mịn màng, tươi sáng, đều màu và giúp ngăn ngừa mụn cơ thể.",
      "en": "Treatment using sugar, mineral salt and natural essential oils to remove dead skin cells. Combined with circulation-boosting massage for smooth, bright, even-toned skin that prevents body acne."
    },
    "slug": "tam-trang",
    "isFree": false,
    "highlights": [
      {
        "icon": "water_drop",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ],
    "benefits": [
      {
        "icon": "auto_fix_high",
        "title": {
          "vi": "Tẩy tế bào chết",
          "en": "Deep Exfoliation"
        },
        "description": {
          "vi": "Loại bỏ lớp sừng, da chết",
          "en": "Removes dead skin cells"
        }
      },
      {
        "icon": "wb_sunny",
        "title": {
          "vi": "Làm sáng da",
          "en": "Skin Brightening"
        },
        "description": {
          "vi": "Da đều màu, tươi sáng",
          "en": "Even, radiant skin tone"
        }
      },
      {
        "icon": "spa",
        "title": {
          "vi": "Mịn màng",
          "en": "Silky Smooth"
        },
        "description": {
          "vi": "Da mềm mại, không khô ráp",
          "en": "Soft, hydrated skin"
        }
      }
    ]
  },
  {
    "id": "giam-mo",
    "categoryId": "body",
    "name": {
      "vi": "Giảm Mỡ & Săn Cơ Vùng Bụng",
      "en": "Belly Contouring"
    },
    "image": "/assets/images/services/giam-mo.jpg",
    "duration": 90,
    "price": 160,
    "description": {
      "vi": "Liệu trình kết hợp kỹ thuật massage thủ công chuyên sâu cùng thiết bị tạo hình cơ thể hiện đại, giúp tác động trực tiếp vào lớp mỡ dưới da, hỗ trợ phân giải mỡ thừa và săn chắc vùng bụng một cách an toàn, hiệu quả.",
      "en": "Treatment combining expert manual massage with modern body contouring devices to directly target subcutaneous fat, helping break down excess fat and firm the belly area safely and effectively."
    },
    "slug": "giam-mo",
    "isFree": false,
    "highlights": [
      {
        "icon": "monitor_weight",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ],
    "benefits": [
      {
        "icon": "fitness_center",
        "title": {
          "vi": "Giảm mỡ bụng",
          "en": "Fat Reduction"
        },
        "description": {
          "vi": "Phân giải mỡ thừa",
          "en": "Breaks down excess fat"
        }
      },
      {
        "icon": "straighten",
        "title": {
          "vi": "Săn chắc",
          "en": "Firming"
        },
        "description": {
          "vi": "Tạo hình vùng bụng",
          "en": "Contours belly area"
        }
      },
      {
        "icon": "spa",
        "title": {
          "vi": "An toàn",
          "en": "Safe & Effective"
        },
        "description": {
          "vi": "Không xâm lấn",
          "en": "Non-invasive"
        }
      }
    ]
  },
  {
    "id": "cham-soc-toan-than",
    "categoryId": "body",
    "name": {
      "vi": "Chăm Sóc Toàn Diện",
      "en": "Complete Body Care"
    },
    "image": "/assets/images/services/cham-soc-toan-than.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Chăm Sóc Toàn Diện chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Complete Body Care service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "cham-soc-toan-than",
    "isFree": false,
    "highlights": [
      {
        "icon": "favorite",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "facial-care",
    "categoryId": "facial",
    "name": {
      "vi": "Chăm Sóc Da Mặt",
      "en": "Facial Care"
    },
    "image": "/assets/images/services/facial-care.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Chăm Sóc Da Mặt chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Facial Care service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "facial-care",
    "isFree": false,
    "highlights": [
      {
        "icon": "face",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "skin-treatment",
    "categoryId": "facial",
    "name": {
      "vi": "Điều Trị Da",
      "en": "Skin Treatment"
    },
    "image": "/assets/images/services/skin-treatment.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Điều Trị Da chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Skin Treatment service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "skin-treatment",
    "isFree": false,
    "highlights": [
      {
        "icon": "healing",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "cham-soc-mun",
    "categoryId": "facial",
    "name": {
      "vi": "Chăm Sóc Mụn",
      "en": "Acne Care"
    },
    "image": "/assets/images/services/cham-soc-mun.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Chăm Sóc Mụn chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Acne Care service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "cham-soc-mun",
    "isFree": false,
    "highlights": [
      {
        "icon": "auto_fix_high",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "cham-soc-lao-hoa",
    "categoryId": "facial",
    "name": {
      "vi": "Chăm Sóc Lão Hóa",
      "en": "Anti-Aging Care"
    },
    "image": "/assets/images/services/cham-soc-lao-hoa.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Chăm Sóc Lão Hóa chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Anti-Aging Care service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "cham-soc-lao-hoa",
    "isFree": false,
    "highlights": [
      {
        "icon": "face_retouching_natural",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "oxy-led",
    "categoryId": "facial",
    "name": {
      "vi": "Oxy LED",
      "en": "Oxy LED Therapy"
    },
    "image": "/assets/images/services/oxy-led.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Oxy LED chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Oxy LED Therapy service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "oxy-led",
    "isFree": false,
    "highlights": [
      {
        "icon": "lightbulb",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "laser-pico",
    "categoryId": "laser",
    "name": {
      "vi": "Laser Pico",
      "en": "Pico Laser"
    },
    "image": "/assets/images/services/laser-pico.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Laser Pico chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Pico Laser service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "laser-pico",
    "isFree": false,
    "highlights": [
      {
        "icon": "flash_on",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ],
    "aftercareId": "laser-pico"
  },
  {
    "id": "ipl-sac-to",
    "categoryId": "laser",
    "name": {
      "vi": "IPL Sạc Tố",
      "en": "IPL Pigmentation Treatment"
    },
    "image": "/assets/images/services/ipl-sac-to.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ IPL Sạc Tố chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional IPL Pigmentation Treatment service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "ipl-sac-to",
    "isFree": false,
    "highlights": [
      {
        "icon": "wb_sunny",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "triet-long",
    "categoryId": "laser",
    "name": {
      "vi": "Triệt Lông",
      "en": "Hair Removal"
    },
    "image": "/assets/images/services/triet-long.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Triệt Lông chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Hair Removal service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "triet-long",
    "isFree": false,
    "highlights": [
      {
        "icon": "content_cut",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "xoa-xam-cu",
    "categoryId": "laser",
    "name": {
      "vi": "Xóa Xăm Cũ",
      "en": "Tattoo Removal"
    },
    "image": "/assets/images/services/xoa-xam-cu.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Xóa Xăm Cũ chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Tattoo Removal service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "xoa-xam-cu",
    "isFree": false,
    "highlights": [
      {
        "icon": "delete_forever",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "lash-extensions",
    "categoryId": "lashes",
    "name": {
      "vi": "Nối Mi",
      "en": "Eyelash Extensions"
    },
    "image": "/assets/images/services/lash-extensions.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Nối Mi chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Eyelash Extensions service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "lash-extensions",
    "isFree": false,
    "highlights": [
      {
        "icon": "visibility",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "noi-mi-classic",
    "categoryId": "lashes",
    "name": {
      "vi": "Nối Mi Classic - Full Set",
      "en": "Classic Lash Extensions - Full Set"
    },
    "image": "/assets/images/services/noi-mi-classic.jpg",
    "duration": 120,
    "price": 100,
    "description": {
      "vi": "Phong cách Classic – mỗi sợi mi giả nối vào một sợi mi thật, mang lại vẻ đẹp tự nhiên, thanh lịch và tinh tế. Phù hợp cho khách hàng thích phong cách nhẹ nhàng, dễ chăm sóc hàng ngày.",
      "en": "Classic style - one extension per natural lash for natural, elegant and refined beauty. Perfect for clients preferring gentle style with easy daily care."
    },
    "slug": "noi-mi-classic",
    "isFree": false,
    "highlights": [
      {
        "icon": "remove_red_eye",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "noi-mi-volume",
    "categoryId": "lashes",
    "name": {
      "vi": "Nối Mi Volume - Full Set",
      "en": "Volume Lash Extensions - Full Set"
    },
    "image": "/assets/images/services/noi-mi-volume.jpg",
    "duration": 150,
    "price": 120,
    "description": {
      "vi": "Tạo hàng mi dày vừa phải, tơi nhẹ và mềm mại, giúp ánh nhìn sâu và cuốn hút mà vẫn tự nhiên.",
      "en": "Creates moderately thick, fluffy and soft lashes for deep, attractive yet natural gaze."
    },
    "slug": "noi-mi-volume",
    "isFree": false,
    "highlights": [
      {
        "icon": "visibility",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "noi-mi-hybrid",
    "categoryId": "lashes",
    "name": {
      "vi": "Nối Mi Hybrid",
      "en": "Hybrid Lash Extensions"
    },
    "image": "/assets/images/services/noi-mi-hybrid.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Nối Mi Hybrid chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Hybrid Lash Extensions service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "noi-mi-hybrid",
    "isFree": false,
    "highlights": [
      {
        "icon": "auto_awesome",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "noi-mi-3d",
    "categoryId": "lashes",
    "name": {
      "vi": "Nối Mi 3D",
      "en": "3D Lash Extensions"
    },
    "image": "/assets/images/services/noi-mi-3d.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Nối Mi 3D chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional 3D Lash Extensions service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "noi-mi-3d",
    "isFree": false,
    "highlights": [
      {
        "icon": "view_in_ar",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "noi-mi-4d",
    "categoryId": "lashes",
    "name": {
      "vi": "Nối Mi 4D",
      "en": "4D Lash Extensions"
    },
    "image": "/assets/images/services/noi-mi-4d.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Nối Mi 4D chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional 4D Lash Extensions service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "noi-mi-4d",
    "isFree": false,
    "highlights": [
      {
        "icon": "view_in_ar",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "noi-mi-5d",
    "categoryId": "lashes",
    "name": {
      "vi": "Nối Mi Mega Volume - Full Set",
      "en": "Mega Volume Lash Extensions - Full Set"
    },
    "image": "/assets/images/services/noi-mi-5d.jpg",
    "duration": 180,
    "price": 150,
    "description": {
      "vi": "Kỹ thuật nối mi Mega Volume giúp tạo hiệu ứng mi dày, cong và đậm nét vượt trội. Phù hợp cho khách hàng yêu thích phong cách ấn tượng, quyến rũ và nổi bật trên sân khấu hoặc sự kiện.",
      "en": "Mega Volume technique creates exceptionally thick, curled and dramatic lashes. Perfect for clients who love impressive, glamorous style that stands out on stage or at events."
    },
    "slug": "noi-mi-5d",
    "isFree": false,
    "highlights": [
      {
        "icon": "view_in_ar",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "nhuom-mi",
    "categoryId": "lashes",
    "name": {
      "vi": "Nhuộm Mi",
      "en": "Lash Tint"
    },
    "image": "/assets/images/services/nhuom-mi.jpg",
    "duration": 30,
    "price": 40,
    "description": {
      "vi": "Giúp làm đậm màu sợi mi thật, tạo cảm giác dày và rõ nét hơn mà không cần chuốt mascara.",
      "en": "Darkens natural lashes for thicker, more defined look without mascara."
    },
    "slug": "nhuom-mi",
    "isFree": false,
    "highlights": [
      {
        "icon": "palette",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "duong-mi",
    "categoryId": "lashes",
    "name": {
      "vi": "Uốn Mi Tự Nhiên (Lash Lift)",
      "en": "Lash Lift"
    },
    "image": "/assets/images/services/duong-mi.jpg",
    "duration": 50,
    "price": 60,
    "description": {
      "vi": "Kỹ thuật uốn cong mi tự nhiên giúp hàng mi cong nhẹ, mở rộng ánh nhìn và tôn nét mềm mại của đôi mắt. Phù hợp với những ai không muốn nối mi nhưng vẫn muốn ánh nhìn tươi sáng và cuốn hút.",
      "en": "Natural lash curling technique gently curls lashes, opens up gaze and enhances soft eye features. Perfect for those who prefer not to get extensions but want bright, attractive eyes."
    },
    "slug": "duong-mi",
    "isFree": false,
    "highlights": [
      {
        "icon": "favorite_border",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "phun-may-6d",
    "categoryId": "pmu",
    "name": {
      "vi": "Phun Mày Ombre Shading",
      "en": "Ombre Shading Brows"
    },
    "image": "/assets/images/services/phun-may-6d.jpg",
    "duration": 120,
    "price": 500,
    "description": {
      "vi": "Kỹ thuật điêu khắc mày Ombre mang lại dáng mày mềm mại, tự nhiên với hiệu ứng chuyển màu nhẹ nhàng từ đậm đến nhạt. Phù hợp cho những ai muốn sở hữu hàng chân mày thanh thoát, sang trọng và vẫn giữ nét tự nhiên của khuôn mặt.",
      "en": "Ombre brow technique creates soft, natural brows with gentle gradient effect from dark to light. Perfect for those wanting elegant, sophisticated brows that maintain natural facial features."
    },
    "slug": "phun-may-6d",
    "isFree": false,
    "highlights": [
      {
        "icon": "brush",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ],
    "benefits": [
      {
        "icon": "palette",
        "title": {
          "vi": "Hiệu ứng tự nhiên",
          "en": "Natural Effect"
        },
        "description": {
          "vi": "Chuyển màu gradient mềm mại",
          "en": "Soft gradient transition"
        }
      },
      {
        "icon": "schedule",
        "title": {
          "vi": "Bền lâu",
          "en": "Long-lasting"
        },
        "description": {
          "vi": "Duy trì 1-3 năm",
          "en": "Lasts 1-3 years"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Mực hữu cơ chuẩn y khoa",
          "en": "Medical-grade organic ink"
        }
      }
    ]
  },
  {
    "id": "phun-may-nano",
    "categoryId": "pmu",
    "name": {
      "vi": "Phun Mày Nano",
      "en": "Nano Brows"
    },
    "image": "/assets/images/services/phun-may-nano.jpg",
    "duration": 60,
    "price": 0,
    "description": {
      "vi": "Dịch vụ Phun Mày Nano chuyên nghiệp tại IVY Beauty & Spa. Đang cập nhật thông tin chi tiết.",
      "en": "Professional Nano Brows service at IVY Beauty & Spa. Details coming soon."
    },
    "slug": "phun-may-nano",
    "isFree": false,
    "highlights": [
      {
        "icon": "blur_on",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "phun-mi-digital",
    "categoryId": "pmu",
    "name": {
      "vi": "Phun Mí Digital",
      "en": "Digital Eyeliner"
    },
    "image": "/assets/images/services/phun-mi-digital.jpg",
    "duration": 90,
    "price": 400,
    "description": {
      "vi": "Kỹ thuật phun mí tinh tế giúp định hình đôi mắt rõ nét và sâu hơn, tạo hiệu ứng mắt to, sắc sảo nhưng vẫn tự nhiên. Phù hợp với mọi dáng mắt, đặc biệt giúp làm nổi bật ánh nhìn mà không cần kẻ mắt hàng ngày.",
      "en": "Delicate digital eyeliner technique defines eyes more clearly and deeply, creating bigger, sharper yet natural-looking eyes. Suitable for all eye shapes, highlights your gaze without daily eyeliner."
    },
    "slug": "phun-mi-digital",
    "isFree": false,
    "highlights": [
      {
        "icon": "create",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  },
  {
    "id": "phun-moi-collagen",
    "categoryId": "pmu",
    "name": {
      "vi": "Phun Môi Collagen",
      "en": "Collagen Lip Tattoo"
    },
    "image": "/assets/images/services/phun-moi-collagen.jpg",
    "duration": 120,
    "price": 450,
    "description": {
      "vi": "Giúp tăng sắc hồng tự nhiên, cải thiện viền môi và tạo hiệu ứng môi căng mọng, mềm mịn. Sử dụng màu mực hữu cơ an toàn, không sạm thâm – cho làn môi hồng hào, tươi tắn và quyến rũ mỗi ngày mà không cần son.",
      "en": "Enhances natural pink tone, improves lip line and creates plump, soft lip effect. Using safe organic ink that won't darken - for rosy, fresh and attractive lips daily without lipstick."
    },
    "slug": "phun-moi-collagen",
    "isFree": false,
    "highlights": [
      {
        "icon": "water_drop",
        "title": {
          "vi": "Chuyên nghiệp",
          "en": "Professional"
        },
        "description": {
          "vi": "Đội ngũ chuyên gia giàu kinh nghiệm",
          "en": "Expert team"
        }
      },
      {
        "icon": "verified",
        "title": {
          "vi": "An toàn",
          "en": "Safe"
        },
        "description": {
          "vi": "Quy trình chuẩn y khoa",
          "en": "Medical standards"
        }
      },
      {
        "icon": "star",
        "title": {
          "vi": "Chất lượng",
          "en": "Quality"
        },
        "description": {
          "vi": "Sản phẩm chính hãng",
          "en": "Authentic products"
        }
      }
    ]
  }
];
