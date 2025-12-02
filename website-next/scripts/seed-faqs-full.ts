
import { getPayload } from 'payload';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Dynamic import to ensure env vars are loaded first
const { default: config } = await import('../payload.config');

const FULL_FAQS = [
  // Services - Permanent Makeup
  {
    question: "Phun mày có đau không?",
    answer: "Quy trình phun mày tại IVY được thực hiện với công nghệ tê vô cảm tiên tiến, giúp giảm thiểu tối đa cảm giác khó chịu. Khách hàng sẽ được bôi gel tê trước khi phun, và trong quá trình thực hiện chỉ cảm nhận nhẹ như có ai chạm vào da.",
    category: "services"
  },
  {
    question: "Phun mày bao lâu thì lên màu?",
    answer: "Sau khi phun, lông mày sẽ trải qua giai đoạn lên màu khoảng 7-10 ngày. Trong thời gian này, màu sẽ đậm dần và ổn định. Màu cuối cùng sẽ nhạt hơn màu ban đầu khoảng 30-40%, tạo hiệu ứng tự nhiên và hài hòa với khuôn mặt.",
    category: "services"
  },
  {
    question: "Phun mày có để lại sẹo không?",
    answer: "Kỹ thuật phun mày hiện đại tại IVY sử dụng kim phun siêu nhỏ (0.18mm) và độ sâu chuẩn xác, không gây tổn thương sâu vào da. Sau khi màu phai hết, da sẽ trở về trạng thái ban đầu mà không để lại sẹo hay dấu vết.",
    category: "services"
  },
  {
    question: "Màu phun mày giữ được bao lâu?",
    answer: "Màu phun mày thường giữ được từ 1.5-2 năm tùy thuộc vào loại da, chế độ chăm sóc và tác động môi trường. Da dầu sẽ phai màu nhanh hơn da khô. IVY khuyến khích khách hàng quay lại làm touch-up sau 12-18 tháng để duy trì màu sắc đẹp nhất.",
    category: "services"
  },
  {
    question: "Phun môi có ảnh hưởng đến việc ăn uống không?",
    answer: "Trong 3-5 ngày đầu sau phun, môi sẽ hơi sưng và nhạy cảm. Khách hàng nên tránh các món ăn quá nóng, cay, chua và sử dụng ống hút khi uống nước. Sau 1 tuần, bạn có thể ăn uống bình thường trở lại.",
    category: "services"
  },
  // Services - Lash Extensions
  {
    question: "Nối mi có làm hỏng mi thật không?",
    answer: "Kỹ thuật nối mi chuẩn không làm hỏng mi thật nếu thực hiện đúng cách. Tại IVY, chúng tôi sử dụng keo nối mi chất lượng cao từ Nhật Bản, mi giả siêu nhẹ phù hợp với mi thật, và kỹ thuật viên được đào tạo bài bản. Mi thật của bạn sẽ được bảo vệ tối đa.",
    category: "services"
  },
  {
    question: "Nối mi giữ được bao lâu?",
    answer: "Mi nối thường giữ được 3-4 tuần tùy thuộc vào chu kỳ rụng mi tự nhiên và cách chăm sóc. IVY khuyến khích khách hàng làm fill mi (bổ sung mi rụng) sau 2-3 tuần để duy trì độ dày đẹp. Với chăm sóc đúng cách, mi nối có thể giữ form đẹp lâu hơn.",
    category: "services"
  },
  {
    question: "Có thể tắm biển, bơi lội khi nối mi không?",
    answer: "Sau khi nối mi 24-48 giờ, keo đã khô hoàn toàn và bạn có thể tắm biển, bơi lội bình thường. Tuy nhiên, nước muối và chlorine có thể làm giảm tuổi thọ keo nối, nên hạn chế tiếp xúc nước lâu. Sau khi bơi, nên rửa sạch mi và chải mi nhẹ nhàng.",
    category: "services"
  },
  {
    question: "Có thể makeup khi đã nối mi không?",
    answer: "Bạn hoàn toàn có thể makeup khi đã nối mi. Tuy nhiên, nên tránh sử dụng mascara chống nước và eyeliner có dầu vì có thể làm tan keo nối. Khi tẩy trang, dùng nước tẩy trang không dầu và lau nhẹ nhàng, tránh chà xát mạnh.",
    category: "services"
  },
  // Services - Facial Care
  {
    question: "HydraFacial có phù hợp với da nhạy cảm không?",
    answer: "HydraFacial là liệu trình được thiết kế đặc biệt dịu nhẹ, phù hợp với mọi loại da kể cả da nhạy cảm. Công nghệ Vortex-Fusion không gây kích ứng, thay vào đó làm sạch sâu và cung cấp dưỡng chất một cách nhẹ nhàng. Tuy nhiên, IVY sẽ test da trước khi thực hiện để đảm bảo an toàn tuyệt đối.",
    category: "services"
  },
  {
    question: "Laser trị mụn có để lại sẹo không?",
    answer: "Công nghệ Laser IPL tại IVY hoạt động ở bề mặt da, không xâm lấn sâu nên không để lại sẹo. Ngược lại, laser còn giúp mờ sẹo thâm mụn có sẵn nhờ kích thích sản sinh collagen. Sau liệu trình, da sẽ mịn màng và đều màu hơn rõ rệt.",
    category: "services"
  },
  {
    question: "Nên điều trị mụn bao lâu một lần?",
    answer: "Tùy theo tình trạng mụn, IVY khuyến nghị 1-2 lần/tuần cho mụn nặng, 1 lần/2 tuần cho mụn trung bình, và 1 lần/tháng cho duy trì. Một liệu trình hoàn chỉnh thường kéo dài 3-6 tháng để đạt hiệu quả tối ưu và ngăn mụn tái phát.",
    category: "services"
  },
  {
    question: "Da khô có nên làm peel không?",
    answer: "Da khô hoàn toàn có thể peel nhưng cần chọn loại peel phù hợp. IVY khuyến nghị peel lactic acid (chiết xuất từ sữa) cho da khô vì vừa tẩy tế bào chết vừa cấp ẩm. Tránh peel salicylic acid vì có thể làm da khô hơn. Sau peel cần dưỡng ẩm đầy đủ.",
    category: "services"
  },
  {
    question: "Có nên làm facial thường xuyên không?",
    answer: "Tần suất facial tối ưu là 1 lần/tháng để duy trì làn da khỏe đẹp. Đối với da có vấn đề (mụn, sạm nám), có thể tăng lên 2-3 lần/tháng trong giai đoạn điều trị. Facial đều đặn giúp làm sạch sâu, cân bằng da và chậm lão hóa hiệu quả.",
    category: "services"
  },
  // Services - Advanced Tech (XERF)
  {
    question: "Công nghệ XERF Cynosure là gì và có ưu điểm gì?",
    answer: "XERF sử dụng công nghệ SOFT™ từ Cynosure Lutronic, tác động sâu vào lớp trung bì để tái tạo collagen và elastin. Ưu điểm vượt trội: Không đau, không kim tiêm, không cần nghỉ dưỡng. Giúp nâng cơ rõ rệt vùng hàm, má, trán và quanh mắt, mang lại hiệu quả trẻ hóa cấu trúc sâu và lâu dài.",
    category: "services"
  },
  // Booking
  {
    question: "Làm sao để đặt lịch tại IVY?",
    answer: "Bạn có thể đặt lịch qua 4 cách: (1) Gọi hotline 0908 925 365, (2) Nhắn tin Zalo/Facebook, (3) Đặt lịch trực tuyến trên website, (4) Đến trực tiếp chi nhánh. Nhân viên sẽ tư vấn và sắp xếp lịch phù hợp với thời gian của bạn.",
    category: "booking"
  },
  {
    question: "Có thể hủy hoặc đổi lịch hẹn không?",
    answer: "Bạn hoàn toàn có thể hủy hoặc đổi lịch hẹn miễn phí nếu thông báo trước ít nhất 6 giờ. Vui lòng liên hệ qua hotline hoặc nhắn tin để được hỗ trợ nhanh chóng. IVY luôn cố gắng linh hoạt để phù hợp với lịch trình của khách hàng.",
    category: "booking"
  },
  {
    question: "Có cần đặt cọc khi đặt lịch không?",
    answer: "Đối với các dịch vụ thông thường, không cần đặt cọc. Tuy nhiên, với các gói dịch vụ đặc biệt hoặc combo trị giá cao, IVY có thể yêu cầu đặt cọc 20-30% để giữ chỗ. Số tiền cọc sẽ được trừ vào tổng chi phí khi bạn đến làm dịch vụ.",
    category: "booking"
  },
  {
    question: "Thời gian chờ trung bình là bao lâu?",
    answer: "Với hệ thống đặt lịch trước, bạn sẽ được phục vụ đúng giờ mà không cần chờ đợi. Nếu đến không hẹn trước, thời gian chờ có thể từ 30-60 phút tùy tình trạng bận rộn của spa. Vì vậy, IVY khuyến khích đặt lịch trước để tiết kiệm thời gian.",
    category: "booking"
  },
  // Payment
  {
    question: "IVY chấp nhận những hình thức thanh toán nào?",
    answer: "IVY chấp nhận đa dạng hình thức thanh toán: (1) Tiền mặt, (2) Chuyển khoản ngân hàng, (3) Quẹt thẻ (Visa, Mastercard, JCB), (4) Ví điện tử (MoMo, ZaloPay, VNPay), (5) Trả góp 0% qua thẻ tín dụng (từ 3-12 tháng).",
    category: "payment"
  },
  {
    question: "Có được hoàn tiền nếu không hài lòng không?",
    answer: "IVY cam kết hoàn tiền 100% nếu khách hàng không hài lòng với kết quả dịch vụ (trong vòng 7 ngày và tuân thủ đầy đủ hướng dẫn chăm sóc). Đối với gói liệu trình, khách hàng có thể hủy các buổi chưa sử dụng và được hoàn lại 70% giá trị.",
    category: "payment"
  },
  {
    question: "Làm sao để biết giá dịch vụ chính xác?",
    answer: "Giá dịch vụ được niêm yết công khai trên website và tại spa. Tuy nhiên, chi phí cuối cùng có thể thay đổi tùy theo tình trạng thực tế và gói dịch vụ bạn chọn. IVY luôn báo giá minh bạch và chi tiết trước khi thực hiện, không phát sinh thêm chi phí.",
    category: "payment"
  },
  // General
  {
    question: "IVY có chi nhánh ở đâu?",
    answer: "IVY Beauty Spa hiện có 3 chi nhánh tại Hồ Chí Minh: (1) Quận 1 - 123 Nguyễn Huệ, (2) Quận 3 - 456 Võ Văn Tần, (3) Quận 7 - 789 Nguyễn Hữu Thọ. Tất cả chi nhánh đều có đội ngũ chuyên gia giàu kinh nghiệm và trang thiết bị hiện đại.",
    category: "general"
  },
  {
    question: "Giờ làm việc của IVY như thế nào?",
    answer: "IVY mở cửa từ 9:00 - 21:00 tất cả các ngày trong tuần, kể cả Chủ Nhật và ngày lễ. Khung giờ đông khách nhất là 18:00-20:00, nên bạn có thể đặt lịch sớm hoặc chọn khung giờ khác để được phục vụ nhanh hơn.",
    category: "general"
  },
  {
    question: "IVY có chương trình ưu đãi cho khách hàng thân thiết không?",
    answer: "IVY có chương trình tích điểm thành viên với nhiều ưu đãi hấp dẫn: tích 1đ/1K chi tiêu, đổi điểm lấy voucher, ưu đãi sinh nhật 25%, giảm giá đặc biệt cho thành viên VIP. Ngoài ra còn có các chương trình khuyến mãi theo tháng và flash sale định kỳ.",
    category: "general"
  },
  {
    question: "Có cần chuẩn bị gì trước khi đến IVY không?",
    answer: "Bạn không cần chuẩn bị gì đặc biệt. Tuy nhiên, với các dịch vụ phun xăm, nên tránh uống rượu bia 24 giờ trước. Với dịch vụ facial, nên tẩy trang sạch trước khi đến. IVY có đầy đủ trang phục thay và đồ dùng cá nhân cho khách hàng.",
    category: "general"
  }
];

async function seed() {
  const payload = await getPayload({ config });

  console.log('🌱 Starting full FAQ seed...');
  console.log(`📝 Seeding ${FULL_FAQS.length} FAQs...`);

  let createdCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < FULL_FAQS.length; i++) {
    const faq = FULL_FAQS[i];
    
    // Check if exists
    const existing = await payload.find({
      collection: 'faqs',
      where: {
        question: {
          equals: faq.question,
        },
      },
    });

    if (existing.docs.length > 0) {
      console.log(`  - FAQ "${faq.question}" already exists. Skipping.`);
      skippedCount++;
      continue;
    }

    await payload.create({
      collection: 'faqs',
      data: {
        question: faq.question,
        answer: {
          root: {
            type: "root",
            children: [
              {
                type: "paragraph",
                children: [
                  {
                    type: "text",
                    detail: 0,
                    format: 0,
                    mode: "normal",
                    style: "",
                    text: faq.answer,
                    version: 1
                  }
                ],
                direction: "ltr",
                format: "",
                indent: 0,
                textFormat: 0,
                version: 1
              }
            ],
            direction: "ltr",
            format: "",
            indent: 0,
            version: 1
          }
        },
        category: faq.category as any,
        order: i + 1,
      },
    });
    console.log(`  + Created FAQ: ${faq.question}`);
    createdCount++;
  }

  console.log('-----------------------------------');
  console.log(`✅ Seed completed!`);
  console.log(`   Created: ${createdCount}`);
  console.log(`   Skipped: ${skippedCount}`);
  console.log(`   Total: ${FULL_FAQS.length}`);
  
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
