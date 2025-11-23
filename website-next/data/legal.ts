import { LegalDocument } from "@/types/legal";

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: "privacy-policy",
    title: "Chính Sách Bảo Mật",
    description: "IVY Beauty & Spa cam kết bảo vệ thông tin cá nhân của quý khách theo tiêu chuẩn cao nhất.",
    lastUpdated: "17 tháng 11, 2025",
    sections: [
      {
        id: "section-1",
        title: "Thông Tin Chúng Tôi Thu Thập",
        icon: "collections",
        content: `
          <p class="mb-4">Khi bạn sử dụng dịch vụ của IVY Beauty & Spa, chúng tôi có thể thu thập các loại thông tin sau:</p>
          
          <div class="space-y-4">
            <div>
              <h3 class="font-montserrat font-semibold text-lg text-ivy-ink mb-2">1.1. Thông Tin Cá Nhân</h3>
              <ul class="list-disc list-inside space-y-1 pl-4 text-gray-700">
                <li>Họ và tên</li>
                <li>Số điện thoại</li>
                <li>Địa chỉ email</li>
                <li>Ngày sinh (để gửi quà sinh nhật)</li>
                <li>Địa chỉ liên hệ</li>
              </ul>
            </div>
            
            <div>
              <h3 class="font-montserrat font-semibold text-lg text-ivy-ink mb-2">1.2. Thông Tin Sức Khỏe & Liệu Trình</h3>
              <ul class="list-disc list-inside space-y-1 pl-4 text-gray-700">
                <li>Lịch sử điều trị da liễu</li>
                <li>Tình trạng dị ứng (thuốc, mỹ phẩm)</li>
                <li>Các vấn đề sức khỏe cần lưu ý</li>
                <li>Hình ảnh trước/sau liệu trình (chỉ khi được sự đồng ý)</li>
              </ul>
            </div>
            
            <div>
              <h3 class="font-montserrat font-semibold text-lg text-ivy-ink mb-2">1.3. Thông Tin Giao Dịch</h3>
              <ul class="list-disc list-inside space-y-1 pl-4 text-gray-700">
                <li>Lịch sử đặt hẹn</li>
                <li>Lịch sử mua hàng</li>
                <li>Thông tin thanh toán (được mã hóa)</li>
              </ul>
            </div>
          </div>
        `
      },
      {
        id: "section-2",
        title: "Mục Đích Sử Dụng Thông Tin",
        icon: "assignment",
        content: `
          <p class="mb-4">Chúng tôi sử dụng thông tin của bạn cho các mục đích sau:</p>
          <ul class="list-disc list-inside space-y-2 pl-4 text-gray-700">
            <li><strong>Cung cấp dịch vụ:</strong> Đặt lịch hẹn, tư vấn liệu trình phù hợp, theo dõi kết quả điều trị.</li>
            <li><strong>Chăm sóc khách hàng:</strong> Gửi nhắc hẹn, hướng dẫn chăm sóc sau liệu trình, giải đáp thắc mắc.</li>
            <li><strong>Cải thiện chất lượng:</strong> Phân tích xu hướng sử dụng dịch vụ để nâng cao trải nghiệm khách hàng.</li>
            <li><strong>Marketing (khi được đồng ý):</strong> Gửi thông tin ưu đãi, quà tặng sinh nhật, tin tức làm đẹp.</li>
            <li><strong>Tuân thủ pháp luật:</strong> Thực hiện các nghĩa vụ thuế, kế toán và yêu cầu của cơ quan nhà nước.</li>
          </ul>
        `
      },
      {
        id: "section-3",
        title: "Cookies & Công Nghệ Theo Dõi",
        icon: "cookie",
        content: `
          <p class="mb-4">Website của chúng tôi sử dụng Cookies để:</p>
          <ul class="list-disc list-inside space-y-2 pl-4 text-gray-700">
            <li>Duy trì trạng thái đăng nhập (nếu có).</li>
            <li>Ghi nhớ sở thích ngôn ngữ và cài đặt hiển thị.</li>
            <li>Phân tích lưu lượng truy cập để tối ưu hóa website (Google Analytics).</li>
          </ul>
          <p class="mt-4 text-sm italic text-gray-500">Bạn có thể tắt Cookies trong cài đặt trình duyệt, nhưng điều này có thể ảnh hưởng đến trải nghiệm sử dụng website.</p>
        `
      },
      {
        id: "section-4",
        title: "Chia Sẻ Thông Tin Với Bên Thứ Ba",
        icon: "share",
        content: `
          <p class="mb-4">Chúng tôi <strong>KHÔNG</strong> bán, trao đổi hoặc chuyển giao thông tin cá nhân của bạn cho bên thứ ba, ngoại trừ:</p>
          <ul class="list-disc list-inside space-y-2 pl-4 text-gray-700">
            <li><strong>Đối tác cung cấp dịch vụ:</strong> Đơn vị vận chuyển (giao sản phẩm), cổng thanh toán (xử lý giao dịch). Các đối tác này chỉ được tiếp cận thông tin cần thiết và cam kết bảo mật.</li>
            <li><strong>Yêu cầu pháp lý:</strong> Khi có yêu cầu từ cơ quan nhà nước có thẩm quyền.</li>
            <li><strong>Bảo vệ quyền lợi:</strong> Để ngăn chặn gian lận hoặc bảo vệ an toàn cho khách hàng và nhân viên.</li>
          </ul>
        `
      },
      {
        id: "section-5",
        title: "Bảo Mật Thông Tin",
        icon: "security",
        content: `
          <p class="mb-4">Chúng tôi áp dụng các biện pháp an ninh kỹ thuật và tổ chức để bảo vệ dữ liệu của bạn:</p>
          <ul class="list-disc list-inside space-y-2 pl-4 text-gray-700">
            <li>Mã hóa dữ liệu truyền tải (SSL/TLS).</li>
            <li>Hệ thống tường lửa và kiểm soát truy cập nghiêm ngặt.</li>
            <li>Đào tạo nhân viên về quy trình bảo mật thông tin.</li>
            <li>Chỉ nhân viên có thẩm quyền mới được tiếp cận hồ sơ khách hàng.</li>
          </ul>
        `
      },
      {
        id: "section-6",
        title: "Quyền Của Bạn",
        icon: "gavel",
        content: `
          <p class="mb-4">Bạn có các quyền sau đối với thông tin cá nhân của mình:</p>
          <ul class="list-disc list-inside space-y-2 pl-4 text-gray-700">
            <li><strong>Truy cập:</strong> Yêu cầu xem thông tin chúng tôi đang lưu trữ về bạn.</li>
            <li><strong>Chỉnh sửa:</strong> Yêu cầu cập nhật thông tin sai lệch hoặc thay đổi.</li>
            <li><strong>Xóa bỏ:</strong> Yêu cầu xóa thông tin (trừ khi pháp luật yêu cầu lưu trữ).</li>
            <li><strong>Hủy đăng ký:</strong> Từ chối nhận tin nhắn quảng cáo bất cứ lúc nào.</li>
          </ul>
        `
      },
      {
        id: "section-7",
        title: "Thời Gian Lưu Trữ",
        icon: "schedule",
        content: `
          <p>Thông tin cá nhân sẽ được lưu trữ cho đến khi có yêu cầu hủy bỏ từ bạn hoặc theo quy định của pháp luật hiện hành (ví dụ: chứng từ kế toán lưu 10 năm).</p>
        `
      },
      {
        id: "section-8",
        title: "Liên Hệ",
        icon: "contact_support",
        content: `
          <p class="mb-4">Nếu bạn có bất kỳ câu hỏi nào về Chính Sách Bảo Mật, vui lòng liên hệ:</p>
          <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <p><strong>IVY Beauty & Spa</strong></p>
            <p>Hotline: <a href="tel:0908925365" class="text-ivy-primary hover:underline">0908 925 365</a></p>
            <p>Email: <a href="mailto:privacy@ivybeautyspa.com" class="text-ivy-primary hover:underline">privacy@ivybeautyspa.com</a></p>
            <p>Địa chỉ: Vincom Center, 72 Lê Thánh Tôn, Q.1, TP.HCM</p>
          </div>
        `
      }
    ]
  },
  {
    slug: "terms-of-service",
    title: "Điều Khoản Dịch Vụ",
    description: "Quy định sử dụng dịch vụ tại IVY Beauty & Spa. Vui lòng đọc kỹ trước khi đặt lịch.",
    lastUpdated: "17 tháng 11, 2025",
    sections: [
      {
        id: "section-1",
        title: "Quy Định Đặt Lịch",
        icon: "event",
        content: `
          <div class="space-y-6">
            <div>
              <h3 class="font-montserrat font-semibold text-lg text-ivy-ink mb-2">1.1. Cách Đặt Lịch</h3>
              <ul class="list-disc list-inside space-y-1 pl-4 text-gray-700">
                <li>Trực tuyến qua website: <a href="/" class="text-ivy-primary hover:underline">ivybeautyspa.com</a></li>
                <li>Điện thoại: <a href="tel:0908925365" class="text-ivy-primary hover:underline">0908 925 365</a></li>
                <li>Trực tiếp tại spa</li>
                <li>Qua Facebook/Instagram</li>
              </ul>
            </div>
            
            <div>
              <h3 class="font-montserrat font-semibold text-lg text-ivy-ink mb-2">1.2. Xác Nhận Lịch Hẹn</h3>
              <p class="text-gray-700">
                Sau khi đặt lịch, bạn sẽ nhận được SMS/Email xác nhận trong vòng <strong>30 phút</strong>. 
                Nếu không nhận được, vui lòng liên hệ hotline.
              </p>
            </div>
            
            <div class="bg-ivy-primary/10 p-4 rounded-lg border border-ivy-primary/20">
              <p class="text-sm font-montserrat text-ivy-ink">
                <strong>Quan trọng:</strong> Vui lòng đến sớm 10 phút để check-in và thư giãn trước liệu trình.
              </p>
            </div>
          </div>
        `
      },
      {
        id: "section-2",
        title: "Chính Sách Hủy/Đổi Lịch",
        icon: "cancel",
        content: `
          <div class="space-y-6">
            <div class="grid sm:grid-cols-2 gap-4">
              <div class="p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 class="font-montserrat font-semibold text-green-800 mb-2">Miễn Phí Hủy/Đổi</h4>
                <p class="text-sm text-green-700">
                  Hủy hoặc đổi lịch <strong>trước 24 giờ</strong> so với giờ hẹn: 
                  <strong>Không mất phí</strong>.
                </p>
              </div>
              
              <div class="p-4 bg-orange-50 rounded-lg border border-orange-200">
                <h4 class="font-montserrat font-semibold text-orange-800 mb-2">Phí Hủy Muộn</h4>
                <p class="text-sm text-orange-700">
                  Hủy trong vòng <strong>24 giờ</strong>: Thu phí <strong>50% giá trị dịch vụ</strong>.
                </p>
              </div>
              
              <div class="p-4 bg-red-50 rounded-lg border border-red-200">
                <h4 class="font-montserrat font-semibold text-red-800 mb-2">No-Show</h4>
                <p class="text-sm text-red-700">
                  Không đến mà không báo trước: Thu phí <strong>100% giá trị dịch vụ</strong>.
                </p>
              </div>
              
              <div class="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 class="font-montserrat font-semibold text-blue-800 mb-2">Đổi Lịch</h4>
                <p class="text-sm text-blue-700">
                  Đổi lịch miễn phí <strong>1 lần</strong>. Lần 2 trở đi: Phí 100.000 VNĐ.
                </p>
              </div>
            </div>
            
            <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <p class="text-sm font-montserrat text-gray-700">
                <strong>Cách hủy/đổi lịch:</strong> Gọi hotline 
                <a href="tel:0908925365" class="text-ivy-primary hover:underline">0908 925 365</a> 
                hoặc nhắn tin qua Facebook/Instagram.
              </p>
            </div>
          </div>
        `
      },
      {
        id: "section-3",
        title: "Thanh Toán & Giá Cả",
        icon: "payment",
        content: `
          <div class="space-y-6">
            <div>
              <h3 class="font-montserrat font-semibold text-lg text-ivy-ink mb-2">3.1. Phương Thức Thanh Toán</h3>
              <div class="grid grid-cols-3 gap-4 text-center">
                <div class="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p class="font-montserrat font-semibold text-sm">Tiền Mặt</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p class="font-montserrat font-semibold text-sm">Thẻ Tín Dụng</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p class="font-montserrat font-semibold text-sm">Chuyển Khoản</p>
                </div>
              </div>
            </div>
            
            <div>
              <h3 class="font-montserrat font-semibold text-lg text-ivy-ink mb-2">3.2. Chính Sách Giá</h3>
              <ul class="list-disc list-inside space-y-1 pl-4 text-gray-700">
                <li>Giá niêm yết đã bao gồm VAT</li>
                <li>Không áp dụng giá ưu đãi cho các combo đã giảm giá</li>
                <li>Giá có thể thay đổi tùy theo từng giai đoạn khuyến mãi</li>
                <li>Khách hàng thân thiết được hưởng ưu đãi tích điểm</li>
              </ul>
            </div>
            
            <div>
              <h3 class="font-montserrat font-semibold text-lg text-ivy-ink mb-2">3.3. Hoàn Tiền</h3>
              <p class="text-gray-700 mb-2"><strong>Hoàn tiền 100%</strong> nếu:</p>
              <ul class="list-disc list-inside space-y-1 pl-4 text-gray-700">
                <li>IVY hủy lịch do lý do kỹ thuật/nhân sự</li>
                <li>Khách hàng có phản ứng dị ứng nghiêm trọng (có xác nhận y tế)</li>
                <li>Dịch vụ không đúng cam kết (trong vòng 7 ngày)</li>
              </ul>
            </div>
          </div>
        `
      },
      {
        id: "section-4",
        title: "Quy Định Sử Dụng Dịch Vụ",
        icon: "spa",
        content: `
          <div class="space-y-6">
            <div>
              <h3 class="font-montserrat font-semibold text-lg text-ivy-ink mb-2">4.1. Điều Kiện Sử Dụng</h3>
              <ul class="list-disc list-inside space-y-1 pl-4 text-gray-700">
                <li>Phải từ <strong>16 tuổi trở lên</strong> (hoặc có phụ huynh đi cùng)</li>
                <li>Khai báo đầy đủ tình trạng sức khỏe, dị ứng</li>
                <li>Tuân thủ hướng dẫn của chuyên viên trước/sau liệu trình</li>
                <li>Không sử dụng dịch vụ khi đang mang thai (một số dịch vụ)</li>
              </ul>
            </div>
            
            <div>
              <h3 class="font-montserrat font-semibold text-lg text-ivy-ink mb-2">4.2. Quy Định Tại Spa</h3>
              <ul class="list-disc list-inside space-y-1 pl-4 text-gray-700">
                <li>Giữ gìn vệ sinh chung, không gây ồn</li>
                <li>Không mang thức ăn, đồ uống từ bên ngoài</li>
                <li>Không hút thuốc trong khu vực spa</li>
                <li>Giữ gìn tài sản cá nhân (spa không chịu trách nhiệm mất mát)</li>
              </ul>
            </div>
            
            <div class="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p class="text-sm font-montserrat text-blue-800">
                <strong>COVID-19:</strong> Khách hàng có triệu chứng sốt, ho vui lòng hoãn lịch. 
                Miễn phí đổi lịch trong trường hợp này.
              </p>
            </div>
          </div>
        `
      },
      {
        id: "section-5",
        title: "Cam Kết & Bảo Hành",
        icon: "verified",
        content: `
          <div class="space-y-6">
            <div>
              <h3 class="font-montserrat font-semibold text-lg text-ivy-ink mb-2">5.1. Cam Kết Chất Lượng</h3>
              <ul class="list-disc list-inside space-y-1 pl-4 text-gray-700">
                <li>Sử dụng sản phẩm chính hãng, có nguồn gốc rõ ràng</li>
                <li>Chuyên viên được đào tạo bài bản, có chứng chỉ</li>
                <li>Thiết bị y tế đạt chuẩn, khử trùng theo quy định</li>
                <li>Tư vấn miễn phí trước/sau liệu trình</li>
              </ul>
            </div>
            
            <div>
              <h3 class="font-montserrat font-semibold text-lg text-ivy-ink mb-2">5.2. Chính Sách Bảo Hành</h3>
              <div class="overflow-x-auto">
                <table class="w-full border-collapse text-sm text-left">
                  <thead>
                    <tr class="bg-gray-50">
                      <th class="border border-gray-200 p-3 font-montserrat font-semibold">Dịch Vụ</th>
                      <th class="border border-gray-200 p-3 font-montserrat font-semibold">Thời Gian Bảo Hành</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td class="border border-gray-200 p-3">Phun xăm thẩm mỹ (PMU)</td>
                      <td class="border border-gray-200 p-3">6 tháng (1 lần dặm lại miễn phí)</td>
                    </tr>
                    <tr>
                      <td class="border border-gray-200 p-3">Laser trị liệu</td>
                      <td class="border border-gray-200 p-3">3 tháng</td>
                    </tr>
                    <tr>
                      <td class="border border-gray-200 p-3">Nối mi</td>
                      <td class="border border-gray-200 p-3">7 ngày (rụng >30% sợi)</td>
                    </tr>
                    <tr>
                      <td class="border border-gray-200 p-3">Liệu trình facial</td>
                      <td class="border border-gray-200 p-3">Không bảo hành (hiệu quả tùy cơ địa)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        `
      }
    ]
  }
];
