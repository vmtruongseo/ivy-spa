"use client";

import React, { useState, isValidElement } from "react";
import { ChevronDown, MessageCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBooking } from "@/components/features/booking/BookingContext";
import { FAQItem } from "@/types/faq";
import { RichText } from "@/components/ui/RichText";

const DEFAULT_FAQS: FAQItem[] = [
	{
    id: "1",
		question: "Dịch vụ tại IVY có an toàn không?",
		answer: (
			<div className="space-y-4">
				<p>
					Tại IVY Beauty & Spa, an toàn của khách hàng luôn là ưu tiên hàng đầu.
					Chúng tôi cam kết:
				</p>
				<ul className="list-disc pl-5 space-y-2">
					<li>
						<strong>Quy trình đạt chuẩn y tế:</strong> Tuân thủ nghiêm ngặt quy
						trình vô trùng, sát khuẩn theo tiêu chuẩn quốc tế
					</li>
					<li>
						<strong>Đội ngũ chuyên môn cao:</strong> Bác sĩ, chuyên gia được
						đào tạo bài bản, có chứng chỉ hành nghề
					</li>
					<li>
						<strong>Máy móc chính hãng:</strong> Nhập khẩu trực tiếp từ Mỹ,
						Hàn Quốc, được FDA chứng nhận
					</li>
					<li>
						<strong>Sản phẩm có nguồn gốc:</strong> 100% sản phẩm có tem,
						hóa đơn, truy xuất nguồn gốc rõ ràng
					</li>
				</ul>
				<p>
					Hơn 10,000+ khách hàng đã tin tưởng và hài lòng với dịch vụ của chúng
					tôi.
				</p>
			</div>
		),
	},
	{
    id: "2",
		question: "Thời gian thực hiện một liệu trình là bao lâu?",
		answer: (
			<div className="space-y-4">
				<p>Thời gian thực hiện tùy thuộc vào từng loại dịch vụ:</p>
				<ul className="list-disc pl-5 space-y-2">
					<li>
						<strong>Chăm sóc da mặt:</strong> 60-90 phút/buổi, 4-6 buổi/liệu
						trình
					</li>
					<li>
						<strong>Điều trị da (mụn, nám):</strong> 45-60 phút/buổi, 6-10
						buổi/liệu trình
					</li>
					<li>
						<strong>Phun xăm thẩm mỹ:</strong> 90-120 phút, 1-2 buổi tùy
						kỹ thuật
					</li>
					<li>
						<strong>Nối mi:</strong> 90-150 phút, bổ sung mỗi 3-4 tuần
					</li>
					<li>
						<strong>Body care:</strong> 60-90 phút/buổi, 8-12 buổi/liệu
						trình
					</li>
				</ul>
				<p>
					Chuyên gia sẽ tư vấn chi tiết lộ trình phù hợp với tình trạng da của
					bạn khi đến IVY.
				</p>
			</div>
		),
	},
	{
    id: "3",
		question: "Chi phí dịch vụ tại IVY như thế nào?",
		answer: (
			<div className="space-y-4">
				<p>Giá dịch vụ tại IVY được niêm yết công khai, minh bạch:</p>
				<ul className="list-disc pl-5 space-y-2">
					<li>
						<strong>Chăm sóc da cơ bản:</strong> Từ 300,000 - 800,000đ/buổi
					</li>
					<li>
						<strong>Điều trị chuyên sâu:</strong> Từ 800,000 - 2,500,000đ/buổi
					</li>
					<li>
						<strong>Phun xăm thẩm mỹ:</strong> Từ 3,000,000 - 8,000,000đ/dịch
						vụ
					</li>
					<li>
						<strong>Nối mi:</strong> Từ 500,000 - 1,500,000đ (bổ sung từ
						200,000đ)
					</li>
				</ul>
				<p>
					<strong>Ưu đãi đặc biệt:</strong>
				</p>
				<ul className="list-disc pl-5 space-y-2">
					<li>Giảm 10-15% khi đăng ký combo/liệu trình</li>
					<li>Tặng 1 buổi chăm sóc khi giới thiệu bạn bè</li>
					<li>Ưu đãi sinh nhật, ngày lễ lên đến 30%</li>
				</ul>
				<p>
					Liên hệ <strong>090 123 4567</strong> để biết thêm chi tiết và nhận
					tư vấn miễn phí.
				</p>
			</div>
		),
	},
	{
    id: "4",
		question: "Làm thế nào để đặt lịch hẹn tại IVY?",
		answer: (
			<div className="space-y-4">
				<p>IVY cung cấp 4 cách đặt lịch tiện lợi:</p>
				<ul className="list-disc pl-5 space-y-2">
					<li>
						<strong>Đặt lịch online:</strong> Nhấn nút "Đặt Lịch Ngay" trên
						website, chọn dịch vụ, chi nhánh và thời gian phù hợp
					</li>
					<li>
						<strong>Gọi điện trực tiếp:</strong> Hotline <strong>090 123
						4567</strong> (8:00 - 20:00 hàng ngày)
					</li>
					<li>
						<strong>Nhắn tin:</strong> Inbox Facebook/Instagram hoặc chat Zalo
						với thông tin: Họ tên, SĐT, Dịch vụ muốn làm
					</li>
					<li>
						<strong>Đến trực tiếp:</strong> Walk-in tại 3 chi nhánh (nên đặt
						trước để được ưu tiên)
					</li>
				</ul>
				<p>
					<strong>Lưu ý:</strong> Nên đặt lịch trước 1-2 ngày để được phục vụ
					tốt nhất. IVY sẽ gửi tin nhắn xác nhận và nhắc lịch trước 1 ngày.
				</p>
			</div>
		),
	},
	{
    id: "5",
		question: "Sau khi làm dịch vụ có cần kiêng gì không?",
		answer: (
			<div className="space-y-4">
				<p>Tùy vào từng dịch vụ sẽ có chế độ chăm sóc khác nhau:</p>
				<p>
					<strong>Chăm sóc da, điều trị:</strong>
				</p>
				<ul className="list-disc pl-5 space-y-2">
					<li>Tránh tiếp xúc trực tiếp với nước trong 4-6 giờ đầu</li>
					<li>Không trang điểm trong 24 giờ</li>
					<li>Dùng kem chống nắng SPF 50+ khi ra đường</li>
					<li>Tránh gội đầu, xông hơi, tập gym trong 48 giờ</li>
				</ul>
				<p>
					<strong>Phun xăm thẩm mỹ:</strong>
				</p>
				<ul className="list-disc pl-5 space-y-2">
					<li>Không chạm nước vào vùng phun trong 7 ngày</li>
					<li>Bôi kem dưỡng 2-3 lần/ngày theo chỉ dẫn</li>
					<li>Không ăn đồ cay, hải sản, rượu bia trong 7-10 ngày</li>
					<li>Tránh tiếp xúc mạnh, cọ xát vùng phun</li>
				</ul>
				<p>
					Chuyên gia IVY sẽ tư vấn chi tiết và cung cấp tài liệu hướng dẫn
					chăm sóc sau liệu trình.
				</p>
			</div>
		),
	},
	{
    id: "6",
		question: "IVY có chính sách bảo hành dịch vụ không?",
		answer: (
			<div className="space-y-4">
				<p>IVY cam kết chính sách bảo hành và chăm sóc sau dịch vụ:</p>
				<p>
					<strong>Phun xăm thẩm mỹ:</strong>
				</p>
				<ul className="list-disc pl-5 space-y-2">
					<li>Bảo hành 1 năm cho màu sắc và hình dáng</li>
					<li>Bổ sung màu miễn phí 1 lần sau 1 tháng</li>
					<li>Tặng 1 tuýp kem dưỡng chuyên dụng</li>
				</ul>
				<p>
					<strong>Nối mi:</strong>
				</p>
				<ul className="list-disc pl-5 space-y-2">
					<li>
						Bảo hành 7 ngày (bổ sung miễn phí nếu rụng bất thường)
					</li>
					<li>Tư vấn chăm sóc và sử dụng sản phẩm phù hợp</li>
				</ul>
				<p>
					<strong>Các dịch vụ khác:</strong>
				</p>
				<ul className="list-disc pl-5 space-y-2">
					<li>Hỗ trợ chăm sóc sau liệu trình trọn đời</li>
					<li>Tư vấn miễn phí qua hotline/Zalo</li>
					<li>Ưu đãi 20% cho lần làm tiếp theo trong vòng 3 tháng</li>
				</ul>
				<p>
					<strong>Cam kết:</strong> Nếu không hài lòng, IVY sẽ làm lại hoặc hoàn
					tiền 100%.
				</p>
			</div>
		),
	},
];

interface FAQAccordionProps {
  items?: FAQItem[];
  showHeader?: boolean;
  className?: string;
}

export default function FAQAccordion({ items = DEFAULT_FAQS, showHeader = true, className }: FAQAccordionProps) {
	const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { openBooking } = useBooking();

	const toggleFAQ = (index: number) => {
		setOpenIndex(openIndex === index ? null : index);
	};

	return (
		<section className={cn("py-20 bg-ivy-body dark:bg-ivy-body-dark", className)}>
			<div className="container mx-auto px-6 max-w-[900px]">
				{/* Header */}
				{showHeader && (
				<div className="text-center mb-12">
					<span className="inline-block px-4 py-1.5 bg-[rgba(10,186,181,0.1)] text-ivy-primary font-montserrat text-sm font-semibold uppercase tracking-widest rounded-full mb-4">
						Câu Hỏi Thường Gặp
					</span>
					<h2 className="font-playfair text-4xl md:text-5xl font-bold text-ivy-ink dark:text-ivy-ink-dark mb-4">
						Giải Đáp{" "}
						<span className="text-ivy-primary">Thắc Mắc</span>
					</h2>
					<p className="font-futura text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
						Những câu hỏi phổ biến nhất từ khách hàng về dịch vụ của IVY
					</p>
				</div>
				)}

				{/* FAQ List */}
				<div className="flex flex-col gap-4 mb-12">
					{items.map((faq, index) => (
						<div
							key={index}
							className={cn(
								"bg-white dark:bg-[#262929] border rounded-xl overflow-hidden transition-all duration-300",
								openIndex === index
									? "border-ivy-primary shadow-lg"
									: "border-[rgba(43,44,40,0.08)] dark:border-[rgba(232,230,227,0.08)] hover:border-ivy-primary hover:shadow-md"
							)}
						>
							<button
								onClick={() => toggleFAQ(index)}
								className="w-full flex items-center justify-between p-6 md:p-7 text-left bg-transparent border-none cursor-pointer transition-colors hover:bg-[rgba(10,186,181,0.03)] dark:hover:bg-[rgba(16,200,194,0.05)]"
							>
								<span className="font-montserrat text-lg font-semibold text-ivy-ink dark:text-ivy-ink-dark pr-4">
									{faq.question}
								</span>
								<ChevronDown
									className={cn(
										"w-6 h-6 text-ivy-primary transition-transform duration-300 flex-shrink-0",
										openIndex === index ? "rotate-180" : ""
									)}
								/>
							</button>

							<div
								className={cn(
									"transition-all duration-300 ease-in-out overflow-hidden",
									openIndex === index
										? "max-h-[1000px] opacity-100"
										: "max-h-0 opacity-0"
								)}
							>
								<div className="p-7 pt-0 font-futura text-[15px] leading-relaxed text-gray-600 dark:text-gray-300">
                  {isValidElement(faq.answer) ? (
                    faq.answer
                  ) : (
                    <RichText content={faq.answer} />
                  )}
							</div>
							</div>
						</div>
					))}
				</div>

				{/* CTA */}
				<div className="text-center">
					<p className="font-futura text-lg text-gray-600 dark:text-gray-300 mb-6">
						Vẫn còn thắc mắc?
					</p>
					<div className="flex flex-col sm:flex-row items-center justify-center gap-4">
						<button
							onClick={() => openBooking()}
							className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-ivy-primary text-white font-montserrat font-semibold hover:bg-ivy-primary-hover transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
						>
							<MessageCircle className="w-5 h-5" />
							Tư Vấn Ngay
						</button>
						<a
							href="/faq"
							className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full border-2 border-ivy-primary text-ivy-primary font-montserrat font-semibold hover:bg-ivy-primary hover:text-white transition-all"
						>
							Xem Thêm FAQ
							<ArrowRight className="w-5 h-5" />
						</a>
					</div>
				</div>
			</div>
		</section>
	);
}
