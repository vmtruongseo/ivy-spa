import { Product, ProductCategory } from "@/types/product";

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: "skincare",
    slug: "skincare",
    name: {
      vi: "Chăm Sóc Da",
      en: "Skincare"
    },
    icon: "spa",
    color: "#0ABAB5",
    description: {
      vi: "Dòng sản phẩm chăm sóc da cao cấp từ các thương hiệu hàng đầu thế giới",
      en: "Premium skincare products from world-leading brands"
    }
  },
  {
    id: "cosmetics",
    slug: "cosmetics",
    name: {
      vi: "Mỹ Phẩm",
      en: "Cosmetics"
    },
    icon: "palette",
    color: "#BF9850",
    description: {
      vi: "Mỹ phẩm trang điểm chính hãng, an toàn cho mọi loại da",
      en: "Authentic cosmetics, safe for all skin types"
    }
  },
  {
    id: "supplements",
    slug: "supplements",
    name: {
      vi: "Thực Phẩm Chức Năng",
      en: "Supplements"
    },
    icon: "medication",
    color: "#0ABAB5",
    description: {
      vi: "Thực phẩm chức năng làm đẹp từ bên trong",
      en: "Beauty supplements from within"
    }
  },
  {
    id: "tools",
    slug: "tools",
    name: {
      vi: "Dụng Cụ Làm Đẹp",
      en: "Beauty Tools"
    },
    icon: "build",
    color: "#BF9850",
    description: {
      vi: "Công cụ chăm sóc da chuyên nghiệp tại nhà",
      en: "Professional skincare tools for home use"
    }
  }
];

export const PRODUCTS: Product[] = [
  {
    id: "product-001",
    slug: "vitamin-c-serum-brightening",
    name: {
      vi: "Serum Vitamin C Dưỡng Sáng Da",
      en: "Vitamin C Brightening Serum"
    },
    category: "skincare",
    brand: "SkinCeuticals",
    price: 189,
    originalPrice: 229,
    currency: "CAD",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&h=800&fit=crop&q=80",
      "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=800&h=800&fit=crop&q=80"
    ],
    description: {
      vi: "Serum Vitamin C 20% nguyên chất giúp làm sáng da, mờ thâm nám và bảo vệ da khỏi tác hại của môi trường. Công thức ổn định giúp Vitamin C phát huy tối đa hiệu quả.",
      en: "Pure 20% Vitamin C serum brightens skin, fades dark spots and protects against environmental damage. Stable formula ensures maximum Vitamin C efficacy."
    },
    shortDescription: {
      vi: "Serum Vitamin C 20% nguyên chất làm sáng da, mờ thâm nám",
      en: "Pure 20% Vitamin C serum for brightening and dark spot reduction"
    },
    ingredients: {
      vi: "L-Ascorbic Acid 20%, Ferulic Acid, Vitamin E, Hyaluronic Acid",
      en: "L-Ascorbic Acid 20%, Ferulic Acid, Vitamin E, Hyaluronic Acid"
    },
    howToUse: {
      vi: "Sử dụng 3-5 giọt vào buổi sáng sau khi rửa mặt. Massage nhẹ nhàng để serum thấm sâu. Thoa kem chống nắng sau 5 phút.",
      en: "Apply 3-5 drops in the morning after cleansing. Massage gently for absorption. Follow with sunscreen after 5 minutes."
    },
    volume: "30ml",
    inStock: true,
    stockQuantity: 45,
    rating: 4.8,
    reviewCount: 234,
    tags: ["vitamin-c", "brightening", "anti-aging", "dark-spots"],
    featured: true,
    bestseller: true,
    new: false,
    benefits: {
      vi: [
        "Làm sáng da và đều màu da",
        "Giảm thiểu sự xuất hiện của nếp nhăn",
        "Bảo vệ da khỏi tác hại của gốc tự do",
        "Cải thiện độ đàn hồi của da"
      ],
      en: [
        "Brightens and evens skin tone",
        "Reduces appearance of fine lines",
        "Protects against free radical damage",
        "Improves skin elasticity"
      ]
    }
  },
  {
    id: "product-002",
    slug: "hyaluronic-acid-moisturizer",
    name: {
      vi: "Kem Dưỡng Ẩm Hyaluronic Acid",
      en: "Hyaluronic Acid Moisturizer"
    },
    category: "skincare",
    brand: "Obagi",
    price: 120,
    originalPrice: 150,
    currency: "CAD",
    image: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=800&h=800&fit=crop&q=80"
    ],
    description: {
      vi: "Kem dưỡng ẩm chuyên sâu với Hyaluronic Acid đa phân tử, giúp cấp nước tức thì và khóa ẩm suốt 24 giờ. Phù hợp cho mọi loại da, đặc biệt là da khô và da nhạy cảm.",
      en: "Intensive moisturizer with multi-molecular Hyaluronic Acid, providing instant hydration and 24-hour moisture lock. Suitable for all skin types, especially dry and sensitive skin."
    },
    shortDescription: {
      vi: "Cấp ẩm sâu, phục hồi hàng rào bảo vệ da",
      en: "Deep hydration, restores skin barrier"
    },
    volume: "50ml",
    inStock: true,
    stockQuantity: 30,
    rating: 4.9,
    reviewCount: 189,
    tags: ["moisturizer", "hydration", "hyaluronic-acid", "dry-skin"],
    featured: false,
    bestseller: true,
    new: false
  },
  {
    id: "product-003",
    slug: "retinol-0-5-night-cream",
    name: {
      vi: "Kem Đêm Retinol 0.5%",
      en: "Retinol 0.5% Night Cream"
    },
    category: "skincare",
    brand: "ZO Skin Health",
    price: 165,
    currency: "CAD",
    image: "https://images.unsplash.com/photo-1570194065650-d99fb4b8ccb0?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1570194065650-d99fb4b8ccb0?w=800&h=800&fit=crop&q=80"
    ],
    description: {
      vi: "Kem dưỡng đêm chứa Retinol 0.5% giúp tái tạo bề mặt da, giảm nếp nhăn và cải thiện kết cấu da. Công nghệ bọc vi nang giúp giảm kích ứng và tăng hiệu quả thẩm thấu.",
      en: "Night cream containing 0.5% Retinol helps resurface skin, reduce wrinkles and improve skin texture. Micro-encapsulation technology reduces irritation and enhances absorption."
    },
    shortDescription: {
      vi: "Tái tạo da, giảm nếp nhăn, chống lão hóa",
      en: "Skin resurfacing, wrinkle reduction, anti-aging"
    },
    volume: "30ml",
    inStock: true,
    stockQuantity: 15,
    rating: 4.7,
    reviewCount: 156,
    tags: ["retinol", "anti-aging", "night-cream", "wrinkles"],
    featured: true,
    bestseller: false,
    new: true
  },
  {
    id: "product-004",
    slug: "collagen-peptide-drink",
    name: {
      vi: "Nước Uống Collagen Peptide",
      en: "Collagen Peptide Drink"
    },
    category: "supplements",
    brand: "Inner Beauty",
    price: 89,
    currency: "CAD",
    image: "https://images.unsplash.com/photo-1615397349754-c5204588a56b?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1615397349754-c5204588a56b?w=800&h=800&fit=crop&q=80"
    ],
    description: {
      vi: "Nước uống bổ sung Collagen thủy phân giúp tăng độ đàn hồi cho da, làm mờ nếp nhăn và hỗ trợ sức khỏe xương khớp. Vị trái cây tự nhiên, dễ uống.",
      en: "Hydrolyzed Collagen supplement drink helps increase skin elasticity, fade wrinkles and support joint health. Natural fruit flavor, easy to drink."
    },
    shortDescription: {
      vi: "Bổ sung collagen, trẻ hóa da từ bên trong",
      en: "Collagen supplement, skin rejuvenation from within"
    },
    volume: "10 x 50ml",
    inStock: true,
    stockQuantity: 100,
    rating: 4.6,
    reviewCount: 89,
    tags: ["collagen", "supplement", "drink", "anti-aging"],
    featured: false,
    bestseller: true,
    new: false
  },
  {
    id: "product-005",
    slug: "led-light-therapy-mask",
    name: {
      vi: "Mặt Nạ Ánh Sáng LED",
      en: "LED Light Therapy Mask"
    },
    category: "tools",
    brand: "Dr. Dennis Gross",
    price: 550,
    originalPrice: 600,
    currency: "CAD",
    image: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=800&h=800&fit=crop&q=80"
    ],
    description: {
      vi: "Thiết bị chăm sóc da tại nhà sử dụng công nghệ ánh sáng LED đỏ và xanh. Giúp kích thích sản sinh collagen, giảm mụn và làm đều màu da chỉ sau 3 phút mỗi ngày.",
      en: "Home skincare device using red and blue LED light technology. Stimulates collagen production, reduces acne and evens skin tone in just 3 minutes daily."
    },
    shortDescription: {
      vi: "Trẻ hóa da, trị mụn bằng ánh sáng sinh học",
      en: "Skin rejuvenation, acne treatment with bio-light"
    },
    volume: "1 unit",
    inStock: false,
    stockQuantity: 0,
    rating: 4.9,
    reviewCount: 45,
    tags: ["device", "led-mask", "anti-aging", "acne"],
    featured: true,
    bestseller: false,
    new: true
  },
  {
    id: "product-006",
    slug: "mineral-sunscreen-spf50",
    name: {
      vi: "Kem Chống Nắng Khoáng Chất SPF 50",
      en: "Mineral Sunscreen SPF 50"
    },
    category: "skincare",
    brand: "EltaMD",
    price: 68,
    currency: "CAD",
    image: "https://images.unsplash.com/photo-1556228720-1957be83f307?w=800&h=800&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1556228720-1957be83f307?w=800&h=800&fit=crop&q=80"
    ],
    description: {
      vi: "Kem chống nắng vật lý quang phổ rộng, bảo vệ da khỏi tia UVA/UVB. Không chứa dầu, không gây bít tắc lỗ chân lông, phù hợp cho da mụn và da sau điều trị.",
      en: "Broad-spectrum physical sunscreen protecting against UVA/UVB rays. Oil-free, non-comedogenic, suitable for acne-prone and post-procedure skin."
    },
    shortDescription: {
      vi: "Bảo vệ da toàn diện, không gây nhờn rít",
      en: "Comprehensive protection, non-greasy"
    },
    volume: "85g",
    inStock: true,
    stockQuantity: 60,
    rating: 4.8,
    reviewCount: 312,
    tags: ["sunscreen", "spf50", "protection", "sensitive-skin"],
    featured: false,
    bestseller: true,
    new: false
  }
];
