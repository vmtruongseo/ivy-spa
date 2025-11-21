#!/usr/bin/env python3
"""
Fix services.json by restoring from attachment and adding category images
"""

import json

# Original categories from attachment with images added
categories = [
    {
      "id": "facial",
      "name": {
        "en": "Professional Facials",
        "vi": "Chăm Sóc Da Chuyên Sâu"
      },
      "icon": "spa",
      "image": "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=400&h=300&fit=crop",
      "description": {
        "en": "Deep Cleansing · Relaxation · Radiant Glow",
        "vi": "Làm sạch sâu · Thư giãn · Bừng sáng làn da"
      }
    },
    {
      "id": "medical-treatment",
      "name": {
        "en": "Medical Skin Treatments",
        "vi": "Điều Trị Da Chuyên Sâu – Y Khoa"
      },
      "icon": "medical_services",
      "image": "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=400&h=300&fit=crop",
      "description": {
        "en": "Melasma · Acne · Aging · Total Skin Rejuvenation",
        "vi": "Nám · Mụn · Lão hóa · Tái sinh toàn diện làn da"
      }
    },
    {
      "id": "advanced-treatment",
      "name": {
        "en": "Skin Conditions - Advanced Treatments",
        "vi": "Điều Trị Da Nâng Cao"
      },
      "icon": "healing",
      "image": "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=400&h=300&fit=crop",
      "description": {
        "en": "For Acne · Scars · Oily Skin · Enlarged Pores",
        "vi": "Mụn · Sẹo · Dầu thừa · Lỗ chân lông to"
      }
    },
    {
      "id": "anti-aging",
      "name": {
        "en": "Anti-Aging & Skin Lifting",
        "vi": "Nâng Cơ & Trẻ Hoá Da"
      },
      "icon": "face_retouching_natural",
      "image": "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&h=300&fit=crop",
      "description": {
        "en": "Firming · Contouring · Youth Reawakening",
        "vi": "Săn chắc · Định hình đường nét · Tái sinh làn da"
      }
    },
    {
      "id": "head-spa",
      "name": {
        "en": "Head Spa",
        "vi": "Chăm Sóc Da Đầu & Tóc"
      },
      "icon": "self_improvement",
      "image": "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=400&h=300&fit=crop",
      "description": {
        "en": "Rooted in Ritual · Relaxation for Mind & Scalp",
        "vi": "Thư giãn truyền thống – Nuôi dưỡng sâu từ gốc"
      }
    },
    {
      "id": "body-treatment",
      "name": {
        "en": "Body Treatments",
        "vi": "Liệu Trình Body"
      },
      "icon": "accessibility_new",
      "image": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop",
      "description": {
        "en": "Smooth · Brighten · Renew",
        "vi": "Mịn màng · Sáng bật · Tái sinh làn da toàn thân"
      }
    },
    {
      "id": "massage",
      "name": {
        "en": "Relaxation Massage",
        "vi": "Massage & Thư Giãn"
      },
      "icon": "hot_tub",
      "image": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop",
      "description": {
        "en": "Ease the body. Quiet the mind.",
        "vi": "Thả lỏng cơ thể – Lắng dịu tâm trí"
      }
    },
    {
      "id": "pmu",
      "name": {
        "en": "Permanent Makeup",
        "vi": "Phun Xăm Thẩm Mỹ"
      },
      "icon": "brush",
      "image": "https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=400&h=300&fit=crop",
      "description": {
        "en": "Effortless beauty, precisely defined",
        "vi": "Vẻ đẹp sắc nét – tự nhiên – không tốn công chăm sóc"
      }
    },
    {
      "id": "lashes",
      "name": {
        "en": "Eyelash Extensions",
        "vi": "Nối Mi Chuyên Nghiệp"
      },
      "icon": "visibility",
      "image": "https://images.unsplash.com/photo-1583001931096-959e718b98fa?w=400&h=300&fit=crop",
      "description": {
        "en": "Volume · Definition · All-day glamour",
        "vi": "Độ dày · Độ cong · Sắc nét cả ngày dài"
      }
    },
    {
      "id": "packages",
      "name": {
        "en": "Value Packages",
        "vi": "Gói Chăm Sóc Ưu Đãi"
      },
      "icon": "card_giftcard",
      "image": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300&fit=crop",
      "description": {
        "en": "Curated experiences – better together",
        "vi": "Lấy cảm hứng từ thiên nhiên – Làm dịu cơ thể & khơi sáng tâm hồn"
      }
    },
    {
      "id": "waxing",
      "name": {
        "en": "Waxing",
        "vi": "Waxing – Triệt Lông Thẩm Mỹ"
      },
      "icon": "cleaning_services",
      "image": "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=400&h=300&fit=crop",
      "description": {
        "en": "Smooth skin, perfectly defined",
        "vi": "Làn da mịn màng – Đường nét sắc sảo"
      }
    },
    {
      "id": "laser-hair-removal",
      "name": {
        "en": "Laser Hair Removal",
        "vi": "Triệt Lông Công Nghệ Cao (Laser)"
      },
      "icon": "flash_on",
      "image": "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=300&fit=crop",
      "description": {
        "en": "Safe · Effective · Comfort · Long-lasting smoothness",
        "vi": "An toàn · Êm dịu · Không nóng rát · Hiệu quả lâu dài"
      }
    }
]

print("Reading broken services.json.broken file...")
# Try to extract services from broken file  
try:
    with open(r"c:\Khach hang\IVY spa\Website\assets\data\services.json.broken", 'r', encoding='utf-8') as f:
        content = f.read()
        # Find services array in broken JSON
        services_start = content.find('"services": [')
        if services_start > 0:
            # Extract just the services part (this is complex, safer to keep from attachment)
            print("Found services in broken file")
except Exception as e:
    print(f"Error reading broken file: {e}")

print("Using services from attachment (services.json in user's context)...")
print("Will manually reconstruct with fixed categories")
print("\nPlease provide the services array from the attachment")
print("Script ready - modify to include full services array from attachment")
