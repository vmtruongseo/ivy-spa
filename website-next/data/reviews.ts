import { Review, ReviewSummary } from '@/types/review';

export const REVIEW_SUMMARY: ReviewSummary = {
  totalReviews: 2450,
  averageRating: 4.9,
  ratingDistribution: {
    "5": 1917,
    "4": 393,
    "3": 98,
    "2": 37,
    "1": 13
  },
  verifiedPercent: 100,
  withPhotos: 1240,
  responseRate: 98
};

export const REVIEWS: Review[] = [
  {
    "id": "rv_001",
    "reviewerId": "customer_001",
    "reviewerName": {
      "vi": "Nguyễn Thanh Hà",
      "en": "Nguyen Thanh Ha"
    },
    "reviewerAvatar": "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=100&h=100&fit=crop&q=80",
    "rating": 5,
    "staffId": "ivy-nguyen",
    "serviceId": "phun-may-ombre",
    "serviceName": {
      "vi": "Phun Mày Ombre",
      "en": "Ombre Eyebrow Tattooing"
    },
    "title": {
      "vi": "Dịch vụ phun mày xuất sắc!",
      "en": "Excellent eyebrow tattooing service!"
    },
    "content": {
      "vi": "Mình đã trải nghiệm dịch vụ phun mày ở IVY và rất hài lòng! Chị phun mày rất tỉ mỉ, tư vấn kỹ càng về hình dáng phù hợp với gương mặt. Công nghệ phun mày mới nên không đau, màu sắc tự nhiên lắm. Không gian spa sạch sẽ, đội ngũ nhân viên thân thiện. Chắc chắn sẽ quay lại!",
      "en": "I had the eyebrow tattooing service at IVY and I'm very satisfied! The technician was very meticulous, carefully advised on the shape that suits my face. The new tattooing technology doesn't hurt, and the color is very natural. The spa space is clean, and the staff is friendly. Will definitely come back!"
    },
    "photos": [
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=400&q=80&fit=crop",
      "https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?w=400&h=400&q=80&fit=crop"
    ],
    "verified": true,
    "helpful": 28,
    "date": "2024-11-15",
    "response": {
      "date": "2024-11-18",
      "content": {
        "vi": "Cảm ơn chị Hà đã tin tưởng và lựa chọn IVY! Chúng mình rất vui vì chị hài lòng với kết quả. Mong chị luôn tự tin và xinh đẹp. Hẹn gặp lại chị trong những dịch vụ tiếp theo! 💖",
        "en": "Thank you Ms. Ha for trusting and choosing IVY! We are very happy that you are satisfied with the result. Wishing you always confident and beautiful. See you again in the next services! 💖"
      }
    }
  },
  {
    "id": "rv_002",
    "reviewerId": "customer_002",
    "reviewerName": {
      "vi": "Trần Minh Anh",
      "en": "Tran Minh Anh"
    },
    "reviewerAvatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&q=80",
    "rating": 5,
    "staffId": "thanh-phan",
    "serviceId": "noi-mi-5d",
    "serviceName": {
      "vi": "Nối Mi 5D",
      "en": "5D Eyelash Extensions"
    },
    "title": {
      "vi": "Nối mi đẹp và bền!",
      "en": "Beautiful and long-lasting lashes!"
    },
    "content": {
      "vi": "Dịch vụ nối mi tại IVY xuất sắc! Chị nối mi rất khéo tay, mi cong đều, không đau mắt. Độ bền cũng tốt, đã 3 tuần rồi mi vẫn còn rất đẹp. Không gian spa sang trọng, giá cả hợp lý. Rất đáng để trải nghiệm!",
      "en": "Eyelash extension service at IVY is excellent! The technician is very skilled, lashes are evenly curled, no eye pain. Good durability, after 3 weeks the lashes are still very beautiful. Luxurious spa space, reasonable price. Very worth experiencing!"
    },
    "photos": [],
    "verified": true,
    "helpful": 15,
    "date": "2024-11-12",
    "response": {
      "date": "2024-11-13",
      "content": {
        "vi": "Cảm ơn chị Anh đã phản hồi tốt! IVY luôn cam kết chất lượng và độ bền trong từng dịch vụ. Nhớ quay lại sau 4-5 tuần để bổ sung mi nhé. Hẹn gặp lại! 💕",
        "en": "Thank you Ms. Anh for the great feedback! IVY always commits to quality and durability in every service. Remember to come back after 4-5 weeks for a refill. See you again! 💕"
      }
    }
  },
  {
    "id": "rv_003",
    "reviewerId": "customer_003",
    "reviewerName": {
      "vi": "Lê Thu Hương",
      "en": "Le Thu Huong"
    },
    "reviewerAvatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&q=80",
    "rating": 5,
    "staffId": "ivy-nguyen",
    "serviceId": "hydrafacial",
    "serviceName": {
      "vi": "Hydrafacial Chăm Sóc Da",
      "en": "Hydrafacial Skin Care"
    },
    "title": {
      "vi": "Da mặt sáng mịn hơn hẳn!",
      "en": "Skin is much brighter and smoother!"
    },
    "content": {
      "vi": "Sau liệu trình Hydrafacial tại IVY, da mình cải thiện rõ rệt. Làn da sáng mịn, mụn ẩn cũng được cải thiện đáng kể. Dịch vụ chuyên nghiệp, nhân viên tư vấn tận tình. Không gian thư giãn, yên tĩnh. Giá hơi cao nhưng đáng đồng tiền!",
      "en": "After the Hydrafacial treatment at IVY, my skin improved significantly. Skin is bright and smooth, hidden acne also improved remarkably. Professional service, dedicated staff consultation. Relaxing, quiet space. Price is a bit high but worth the money!"
    },
    "photos": [
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=400&q=80&fit=crop"
    ],
    "verified": true,
    "helpful": 42,
    "date": "2024-11-08",
    "response": {
      "date": "2024-11-09",
      "content": {
        "vi": "Cảm ơn chị Hương! Chúng mình rất vui khi thấy làn da của chị cải thiện. Để duy trì kết quả, chị nên quay lại sau 3-4 tuần nhé. IVY luôn đồng hành cùng chị! 🌟",
        "en": "Thank you Ms. Huong! We are very happy to see your skin improve. To maintain the results, you should come back after 3-4 weeks. IVY is always with you! 🌟"
      }
    }
  },
  {
    "id": "rv_004",
    "reviewerId": "customer_004",
    "reviewerName": {
      "vi": "Phạm Thanh Loan",
      "en": "Pham Thanh Loan"
    },
    "reviewerAvatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&q=80",
    "rating": 4,
    "serviceId": "massage-body",
    "serviceName": {
      "vi": "Massage Toàn Thân",
      "en": "Full Body Massage"
    },
    "title": {
      "vi": "Massage thư giãn tốt",
      "en": "Good relaxing massage"
    },
    "content": {
      "vi": "Dịch vụ massage tại IVY khá tốt, nhân viên massage có tay nghề. Không gian yên tĩnh, thư giãn. Tuy nhiên mình thấy giá hơi cao so với mặt bằng chung. Nếu có chương trình khuyến mãi thì sẽ quay lại.",
      "en": "Massage service at IVY is quite good, massage staff is skilled. Quiet, relaxing space. However, I find the price a bit high compared to the general level. If there is a promotion program, will come back."
    },
    "photos": [],
    "verified": true,
    "helpful": 8,
    "date": "2024-11-05",
    "response": {
      "date": "2024-11-06",
      "content": {
        "vi": "Cảm ơn chị Loan đã đánh giá! IVY thường xuyên có các chương trình ưu đãi dành cho khách hàng thân thiết. Mời chị theo dõi fanpage để cập nhật nhé! 💝",
        "en": "Thank you Ms. Loan for your review! IVY regularly has promotions for loyal customers. Please follow our fanpage to stay updated! 💝"
      }
    }
  },
  {
    "id": "rv_005",
    "reviewerId": "customer_005",
    "reviewerName": {
      "vi": "Nguyễn Thị Mai",
      "en": "Nguyen Thi Mai"
    },
    "reviewerAvatar": "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=100&h=100&fit=crop&q=80",
    "rating": 5,
    "serviceId": "waxing-bikini",
    "serviceName": {
      "vi": "Waxing Bikini",
      "en": "Bikini Waxing"
    },
    "title": {
      "vi": "Dịch vụ waxing chuyên nghiệp!",
      "en": "Professional waxing service!"
    },
    "content": {
      "vi": "Lần đầu làm waxing bikini nên hơi lo, nhưng chị nhân viên rất nhiệt tình và chuyên nghiệp. Quy trình vệ sinh nghiêm ngặt, dụng cụ dùng 1 lần nên rất an tâm. Công nghệ wax mới ít đau hơn mình nghĩ. Sẽ giới thiệu bạn bè!",
      "en": "First time doing bikini waxing so I was a bit worried, but the staff was very enthusiastic and professional. Strict hygiene process, single-use tools so very reassuring. New wax technology hurts less than I thought. Will recommend to friends!"
    },
    "photos": [],
    "verified": true,
    "helpful": 19,
    "date": "2024-11-01",
    "response": {
      "date": "2024-11-02",
      "content": {
        "vi": "Cảm ơn chị Mai đã tin tưởng IVY cho lần đầu tiên! Sự hài lòng của chị là động lực để chúng mình không ngừng cải thiện chất lượng dịch vụ. Hẹn gặp lại!",
        "en": "Thank you Ms. Mai for trusting IVY for the first time! Your satisfaction motivates us to continuously improve service quality. See you again!"
      }
    }
  }
];
