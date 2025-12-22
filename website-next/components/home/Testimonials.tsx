"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Star, ChevronLeft, ChevronRight, BookOpen, Quote } from "lucide-react";
import { cn } from "@/lib/utils";
import { Review } from "@/types/review";

const DEFAULT_TESTIMONIALS: Review[] = [
	{
		id: "1",
		reviewerId: "1",
		reviewerName: { vi: "Chị Minh Anh", en: "Ms. Minh Anh" },
		reviewerAvatar: "",
		rating: 5,
		serviceName: { vi: "HydraFacial", en: "HydraFacial" },
		title: { vi: "Tuyệt vời", en: "Excellent" },
		content: {
			vi: "Tôi đã trải nghiệm nhiều spa nhưng IVY thực sự khác biệt. Từ cách tư vấn, liệu trình điều trị đến kết quả - tất cả đều vượt mong đợi. Da tôi đã cải thiện rõ rệt sau 3 tháng.",
			en: "I have experienced many spas but IVY is truly different. From consultation, treatment to results - everything exceeded expectations. My skin has improved significantly after 3 months.",
		},
		verified: true,
		helpful: 0,
		date: "2023-01-01",
	},
	{
		id: "2",
		reviewerId: "2",
		reviewerName: { vi: "Chị Thu Hà", en: "Ms. Thu Ha" },
		reviewerAvatar: "",
		rating: 5,
		serviceName: { vi: "Phun Mày Ombre", en: "Ombre Brows" },
		title: { vi: "Chuyên nghiệp", en: "Professional" },
		content: {
			vi: "Đội ngũ IVY rất chuyên nghiệp và tận tâm. Họ không chỉ làm đẹp cho làn da mà còn tư vấn cách chăm sóc hàng ngày. Giá cả hợp lý, chất lượng tuyệt vời!",
			en: "IVY team is very professional and dedicated. They not only beautify the skin but also advise on daily care. Reasonable price, excellent quality!",
		},
		verified: true,
		helpful: 0,
		date: "2023-02-01",
	},
	{
		id: "3",
		reviewerId: "3",
		reviewerName: { vi: "Chị Phương Linh", en: "Ms. Phuong Linh" },
		reviewerAvatar: "",
		rating: 5,
		serviceName: { vi: "Massage Thảo Dược", en: "Herbal Massage" },
		title: { vi: "Thư giãn", en: "Relaxing" },
		content: {
			vi: "Không gian spa sang trọng, sạch sẽ. Công nghệ hiện đại kết hợp với bàn tay vàng của chuyên viên. Sau mỗi lần đến IVY, tôi cảm thấy tự tin và tràn đầy năng lượng.",
			en: "Luxurious and clean spa space. Modern technology combined with golden hands of specialists. After each visit to IVY, I feel confident and full of energy.",
		},
		verified: true,
		helpful: 0,
		date: "2023-03-01",
	},
];

interface TestimonialsProps {
	reviews?: Review[];
	title?: string;
	subtitle?: string;
	autoPlay?: boolean;
}

export default function Testimonials({
	reviews = [],
	title = "Khách Hàng Nói Gì Về IVY",
	subtitle = "Hơn 10,000 khách hàng đã tin tưởng và hài lòng với dịch vụ của chúng tôi",
	autoPlay = true
}: TestimonialsProps) {
	const displayReviews = reviews.length > 0 ? reviews : DEFAULT_TESTIMONIALS;
	const [currentIndex, setCurrentIndex] = useState(0);
	const [isAutoPlaying, setIsAutoPlaying] = useState(autoPlay);

	const nextTestimonial = useCallback(() => {
		setCurrentIndex((prev) => (prev + 1) % displayReviews.length);
	}, [displayReviews.length]);

	const prevTestimonial = () => {
		setCurrentIndex((prev) => (prev - 1 + displayReviews.length) % displayReviews.length);
	};

	useEffect(() => {
		let interval: NodeJS.Timeout;
		if (isAutoPlaying) {
			interval = setInterval(nextTestimonial, 5000);
		}
		return () => clearInterval(interval);
	}, [isAutoPlaying, nextTestimonial]);

	return (
		<section className="py-20 bg-[#F8F9FA] dark:bg-ivy-body-dark overflow-hidden" id="reviews">
			<div className="container mx-auto px-6 max-w-[1200px]">
				{/* Header */}
				<div className="text-center mb-16">
					<h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-white mb-4">
						{title}
					</h2>
					<p className="font-futura text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
						{subtitle}
					</p>
				</div>

				{/* Carousel */}
				<div className="relative max-w-4xl mx-auto">
					<div className="overflow-hidden">
						<div
							className="flex transition-transform duration-500 ease-out"
							style={{ transform: `translateX(-${currentIndex * 100}%)` }}
						>
							{displayReviews.map((testimonial) => (
								<div key={testimonial.id} className="w-full flex-shrink-0 px-4">
									<div className="bg-white dark:bg-[#262929] rounded-2xl p-8 md:p-12 shadow-sm border border-gray-100 dark:border-gray-800 relative">
										<Quote className="absolute top-8 left-8 w-12 h-12 text-ivy-primary/20" />

										<div className="relative z-10 flex flex-col items-center text-center">
											<div className="flex gap-1 mb-6">
												{[...Array(testimonial.rating)].map((_, i) => (
													<Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
												))}
											</div>

											<p className="font-playfair text-xl md:text-2xl text-ivy-ink dark:text-white mb-8 italic leading-relaxed">
												"{testimonial.content.vi}"
											</p>

											<div className="flex flex-col items-center">
												<h4 className="font-bold text-lg text-ivy-ink dark:text-white mb-1">
													{testimonial.reviewerName.vi}
												</h4>
												<p className="text-sm text-gray-500 dark:text-gray-400 font-futura mb-2">
													{testimonial.serviceName?.vi}
												</p>
												{testimonial.verified && (
													<span className="inline-flex items-center px-3 py-1 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs font-medium">
														Verified Customer
													</span>
												)}
											</div>
										</div>
									</div>
								</div>
							))}
						</div>
					</div>

					{/* Navigation Buttons */}
					<button
						onClick={prevTestimonial}
						className="absolute top-1/2 -left-4 md:-left-12 -translate-y-1/2 w-10 h-10 rounded-full bg-white dark:bg-[#262929] shadow-lg flex items-center justify-center text-ivy-ink dark:text-white hover:bg-ivy-primary hover:text-white transition-colors z-20"
					>
						<ChevronLeft className="w-5 h-5" />
					</button>
					<button
						onClick={nextTestimonial}
						className="absolute top-1/2 -right-4 md:-right-12 -translate-y-1/2 w-10 h-10 rounded-full bg-white dark:bg-[#262929] shadow-lg flex items-center justify-center text-ivy-ink dark:text-white hover:bg-ivy-primary hover:text-white transition-colors z-20"
					>
						<ChevronRight className="w-5 h-5" />
					</button>

					{/* Dots */}
					<div className="flex justify-center gap-2 mt-8">
						{displayReviews.map((_, index) => (
							<button
								key={index}
								onClick={() => setCurrentIndex(index)}
								className={cn(
									"w-2 h-2 rounded-full transition-all duration-300",
									currentIndex === index
										? "w-8 bg-ivy-primary"
										: "bg-gray-300 dark:bg-gray-600 hover:bg-ivy-primary/50"
								)}
							/>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
