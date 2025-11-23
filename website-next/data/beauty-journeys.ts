export interface BeautyJourney {
  journey_id: number;
  customer: {
    customer_id: number;
    name: string;
    avatar: string;
    membership_tier: string;
    location_id: string;
  };
  title: string;
  summary: string;
  category_id: string;
  primary_service_ids: string[];
  start_date: string;
  end_date: string;
  duration_months: number;
  total_treatments: number;
  total_investment: number;
  key_results: string[];
  expert: {
    staff_id: string;
    name: string;
    avatar: string;
    title: string;
  };
  status: string;
  featured: boolean;
  media_gallery: {
    before_photo: string;
    after_photo: string;
  };
}

export const BEAUTY_JOURNEYS: BeautyJourney[] = [
  {
    journey_id: 1,
    customer: {
      customer_id: 23,
      name: "Chị Minh Hương",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&q=80",
      membership_tier: "Premium",
      location_id: "mississauga"
    },
    title: "Hành trình trẻ hóa da 6 tháng",
    summary: "Từ da nám sạm đến sáng mịn rạng rỡ, tự tin không cần makeup. Hành trình thay đổi hoàn toàn làn da và tinh thần của chị Hương sau 6 tháng điều trị tại IVY.",
    category_id: "medical-treatment",
    primary_service_ids: ["laser-pico-genesis", "snow-white-facial"],
    start_date: "2025-01-15",
    end_date: "2025-07-15",
    duration_months: 6,
    total_treatments: 12,
    total_investment: 35000000,
    key_results: [
      "Giảm nám 80%",
      "Da sáng đều màu",
      "Tự tin không makeup"
    ],
    expert: {
      staff_id: "mai-le",
      name: "Mai Lê",
      avatar: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200&h=200&fit=crop&q=80",
      title: "Facial Treatment Expert"
    },
    status: "Completed",
    featured: true,
    media_gallery: {
      before_photo: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=600&h=400&fit=crop&q=80",
      after_photo: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&h=400&fit=crop&q=80"
    }
  },
  {
    journey_id: 2,
    customer: {
      customer_id: 45,
      name: "Chị Lan Anh",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&q=80",
      membership_tier: "Gold",
      location_id: "toronto"
    },
    title: "Điều trị mụn chuyên sâu",
    summary: "Lấy lại làn da láng mịn sau 3 tháng kiên trì điều trị mụn viêm. Kết quả vượt ngoài mong đợi.",
    category_id: "facial",
    primary_service_ids: ["acne-treatment", "led-therapy"],
    start_date: "2025-02-01",
    end_date: "2025-05-01",
    duration_months: 3,
    total_treatments: 8,
    total_investment: 15000000,
    key_results: [
      "Hết mụn viêm",
      "Se khít lỗ chân lông",
      "Không để lại sẹo"
    ],
    expert: {
      staff_id: "sarah-nguyen",
      name: "Sarah Nguyễn",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&q=80",
      title: "Dermatologist"
    },
    status: "Completed",
    featured: true,
    media_gallery: {
      before_photo: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=600&q=80",
      after_photo: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=600&q=80&sat=50"
    }
  }
];
