# 📋 PHIẾU KHẢO SÁT HIỆN TRẠNG HỆ THỐNG & YÊU CẦU KỸ THUẬT (eGURU)

**Mục đích:** Thu thập thông tin chi tiết về hạ tầng, quy trình và đối tác hiện tại của eGuru để đánh giá độ phức tạp khi tích hợp và tinh chỉnh báo giá chính xác nhất.

---

## 🛒 PHẦN 1: OMNICHANNEL & SÀN TMĐT (PHASE 1)

*Mục tiêu: Xác định quy mô dữ liệu và phương án đấu nối API.*

1. **Danh sách các sàn TMĐT đang kinh doanh:**

   * [ ] Shopee (Số lượng shop: ______)
   * [ ] Lazada (Số lượng shop: ______)
   * [ ] TikTok Shop (Số lượng shop: ______)
   * [ ] Tiki (Số lượng shop: ______)
   * [ ] Website riêng. Nền tảng:

     * [ ] Shopify
     * [ ] Haravan
     * [ ] Wordpress
     * [ ] Tự code
     * [ ] Khác: ______
   * [ ] Kênh bán hàng Khác: ______
2. **Hiện trạng quản lý:**

   * **Phần mềm quản lý hiện tại:**
     * [ ] KiotViet
     * [ ] Sapo
     * [ ] Nhanh.vn
     * [ ] Haravan
     * [ ] Pancake
     * [ ] Quản lý thủ công (Excel/Sổ sách)
     * [ ] Chỉ dùng Seller Center của sàn
     * [ ] Khác: ______
   * **Tổng số lượng mã sản phẩm (SKU):**
     * [ ] Dưới 1,000 SKU
     * [ ] 1,000 - 5,000 SKU
     * [ ] 5,000 - 10,000 SKU
     * [ ] Trên 10,000 SKU
   * **Tần suất đơn hàng trung bình/ngày:**
     * [ ] Dưới 100 đơn
     * [ ] 100 - 500 đơn
     * [ ] 500 - 1,000 đơn
     * [ ] Trên 1,000 đơn
3. **Chính sách giá & Khuyến mãi:**

   * **Đồng bộ giá bán:**
     * [ ] Giá giống nhau trên tất cả các sàn/shop
     * [ ] Mỗi sàn một giá khác nhau
     * [ ] Mỗi shop (tài khoản) một giá khác nhau
   * **Sử dụng công cụ Flash Sale/Campaign của sàn:**
     * [ ] Thường xuyên (Hàng tuần/Tháng)
     * [ ] Thỉnh thoảng (Chỉ các dịp Mega Sale)
     * [ ] Hiếm khi / Không sử dụng

---

## 📦 PHẦN 2: KHO VẬN & LOGISTICS (PHASE 2)

*Mục tiêu: Xác định luồng xử lý đơn hàng và tích hợp vận chuyển.*

1. **Hệ thống kho bãi:**

   * **Số lượng kho vật lý:**
     * [ ] 1 Kho duy nhất
     * [ ] 2 - 5 Kho
     * [ ] Trên 5 Kho
   * **Quy trình quản lý kho hiện tại:**
     * [ ] Excel / Google Sheets
     * [ ] Phần mềm kế toán (Misa...)
     * [ ] Phần mềm kho chuyên dụng
     * [ ] Sổ sách giấy tờ
     * [ ] Khác: ______
   * **Sử dụng Barcode/QR Code:**
     * [ ] Có (Đã dán mã vạch cho sản phẩm)
     * [ ] Chưa (Đang quản lý theo tên/mã thủ công)
2. **Đối tác vận chuyển (3PL):**

   * **Đơn vị đang hợp tác:** (Chọn nhiều)
     * [ ] Giao Hàng Tiết Kiệm (GHTK)
     * [ ] Giao Hàng Nhanh (GHN)
     * [ ] Viettel Post
     * [ ] Ninja Van
     * [ ] Ahamove / GrabExpress (Giao hỏa tốc)
     * [ ] J&T Express
     * [ ] Đội ngũ shipper riêng
     * [ ] Khác: ______
   * **Tài khoản API Doanh nghiệp:**
     * [ ] Đã có tài khoản API (Có thể kết nối ngay)
     * [ ] Chưa có (Cần đăng ký mới)
   * **Quy trình đối soát COD:**
     * [ ] Thủ công (Nhân viên kế toán check Excel)
     * [ ] Tự động (Phần mềm hiện tại tự khớp)
3. **Quy trình đóng gói:**

   * **Máy in vận đơn đang sử dụng:**
     * [ ] Máy in nhiệt khổ A6 (100x150mm)
     * [ ] Máy in nhiệt khổ A7 (75x100mm)
     * [ ] Máy in Bill K80 (Hóa đơn bán lẻ)
     * [ ] Máy in văn phòng A4 thông thường
     * [ ] Khác: ______
   * **Nhu cầu in phiếu:**
     * [ ] In phiếu xuất kho kiêm vận đơn (Gộp chung)
     * [ ] In tách rời (Phiếu xuất kho riêng, Vận đơn riêng)

---

## 🔧 PHẦN 3: BẢO HÀNH & ĐỔI TRẢ (PHASE 2)

*Mục tiêu: Xây dựng quy trình RMA.*

1. **Quản lý bảo hành:**

   * **Định danh sản phẩm bảo hành theo:**
     * [ ] Serial Number (S/N)
     * [ ] IMEI
     * [ ] Tem bảo hành dán trên sản phẩm
     * [ ] Số điện thoại khách hàng
     * [ ] Khác: ______
   * **Dữ liệu bảo hành cũ:**
     * [ ] Lưu trên Excel / Google Sheets
     * [ ] Lưu trên phần mềm cũ
     * [ ] Sổ sách giấy
     * [ ] Không lưu trữ (Chỉ check tem khi khách mang đến)
     * [ ] Khác: ______
   * **Chính sách bảo hành chủ đạo:**
     * [ ] 1 đổi 1
     * [ ] Sửa chữa thay thế linh kiện
     * [ ] Hoàn tiền
     * [ ] Khác: ______
2. **Quy trình đổi trả:**

   * **Tỷ lệ hàng hoàn/đổi trả:**
     * [ ] Thấp (< 2%)
     * [ ] Trung bình (2% - 5%)
     * [ ] Cao (> 5%)

---

## 📞 PHẦN 4: TỔNG ĐÀI & CSKH (PHASE 3)

*Mục tiêu: Tích hợp Call Center và hợp nhất dữ liệu khách hàng.*

1. **Hệ thống tổng đài (Telephony):**

   * **Đầu số hotline đang dùng:**
     * [ ] Đầu số 1900 / 1800
     * [ ] Đầu số cố định (024 / 028...)
     * [ ] Số di động cá nhân
     * [ ] Khác: ______
   * **Nhà cung cấp dịch vụ tổng đài:**
     * [ ] Stringee
     * [ ] CMC Telecom
     * [ ] FPT
     * [ ] Viettel
     * [ ] South Telecom
     * [ ] Chưa sử dụng tổng đài (Nghe gọi bằng điện thoại thường)
     * [ ] Khác: ______
   * **Thiết bị đầu cuối:**
     * [ ] IP Phone (Điện thoại bàn có dây mạng)
     * [ ] Tai nghe cắm máy tính (Softphone)
     * [ ] App trên Smartphone
     * [ ] Khác: ______
   * **Khả năng tích hợp API của tổng đài hiện tại:**
     * [ ] Có hỗ trợ API/Webhook
     * [ ] Không hỗ trợ
     * [ ] Không rõ
2. **Kênh tương tác khách hàng:**

   * **Zalo Official Account (OA):**
     * [ ] Đã có (Tick Vàng - Doanh nghiệp xác thực)
     * [ ] Đã có (Tick Thường - Chưa xác thực)
     * [ ] Chưa có
   * **Facebook Fanpage:**
     * [ ] 1 Fanpage chính
     * [ ] Nhiều Fanpage vệ tinh (Số lượng: ____)

---

## 🤖 PHẦN 5: AI & MARKETING (ADVANCED)

*Mục tiêu: Chuẩn bị dữ liệu huấn luyện AI.*

1. **Dữ liệu huấn luyện AI:**

   * **Tài liệu sản phẩm (HDSD, Thông số kỹ thuật):**
     * [ ] Có sẵn file mềm (PDF, Word, Excel)
     * [ ] Chỉ có bản cứng (Sách HDSD đi kèm)
     * [ ] Thông tin trên Website
   * **Bộ câu hỏi thường gặp (FAQ):**
     * [ ] Đã có file kịch bản mẫu
     * [ ] Chưa có (Nhân viên tự trả lời theo kinh nghiệm)
2. **Nhu cầu Marketing tự động:**

   * **Gửi tin nhắn chăm sóc tự động:**
     * [ ] Có nhu cầu gửi Zalo ZNS (Tin nhắn thông báo)
     * [ ] Có nhu cầu gửi SMS Brandname
     * [ ] Chỉ gửi Email
     * [ ] Không có nhu cầu
     * [ ] Khác: ______

---

## 💻 PHẦN 6: HẠ TẦNG KỸ THUẬT

1. **Nhân sự:**

   * **Nhân sự IT/Kỹ thuật nội bộ:**
     * [ ] Có (Có thể phối hợp API, Server)
     * [ ] Không (Cần thuê ngoài toàn bộ)
2. **Hạ tầng Server mong muốn:**

   * [ ] **Cloud Server (AWS/Google/Vercel):** Chi phí trả hàng tháng, linh hoạt mở rộng, không cần bảo trì phần cứng.
   * [ ] **On-Premise (Server vật lý):** Mua máy chủ đặt tại văn phòng, chi phí đầu tư 1 lần, tự bảo quản.
   * [ ] **Khác:** ______

---

*Vui lòng đánh dấu [x] vào các ô lựa chọn phù hợp.*
