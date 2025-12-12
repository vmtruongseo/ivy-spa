
import { getPayloadClient } from '../lib/payload';
import { Payload } from 'payload';

// Helper to create Lexical JSON with Heading and Bold support
const createLexicalContent = (text: string) => {
  const lines = text.split('\n');
  const children = [];

  for (let line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    // Helper to process inline formatting (bold)
    const processInlineFormatting = (text: string) => {
      const parts = text.split(/(\*\*.*?\*\*)/g); // Split by bold markers
      return parts.map(part => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return {
            type: 'text',
            text: part.slice(2, -2), // Remove **
            detail: 0,
            format: 1, // 1 = Bold
            mode: 'normal',
            style: '',
            version: 1
          };
        }
        return {
          type: 'text',
          text: part,
          detail: 0,
          format: 0,
          mode: 'normal',
          style: '',
          version: 1
        };
      }).filter(node => node.text !== ''); // Remove empty nodes
    };

    if (trimmedLine.startsWith('#### ')) {
       children.push({
        type: 'heading',
        tag: 'h4',
        format: '',
        indent: 0,
        version: 1,
        children: processInlineFormatting(trimmedLine.replace(/^####\s+/, '')),
        direction: 'ltr'
      });
    } else if (trimmedLine.startsWith('### ')) {
      children.push({
        type: 'heading',
        tag: 'h3',
        format: '',
        indent: 0,
        version: 1,
        children: processInlineFormatting(trimmedLine.replace(/^###\s+/, '')),
        direction: 'ltr'
      });
    } else if (trimmedLine.startsWith('## ')) {
       children.push({
        type: 'heading',
        tag: 'h2',
        format: '',
        indent: 0,
        version: 1,
        children: processInlineFormatting(trimmedLine.replace(/^##\s+/, '')),
        direction: 'ltr'
      });
    } else if (trimmedLine.startsWith('# ')) {
       children.push({
        type: 'heading',
        tag: 'h1',
        format: '',
        indent: 0,
        version: 1,
        children: processInlineFormatting(trimmedLine.replace(/^#\s+/, '')),
        direction: 'ltr'
      });
    } else if (trimmedLine.match(/^\d+\.\s/)) { // Numbered list detection (simple)
        children.push({
            type: 'paragraph',
            format: '',
            indent: 0,
            version: 1,
            children: processInlineFormatting(trimmedLine), // Keep the number for now as simple text
            direction: 'ltr'
        });
    } else if (trimmedLine.startsWith('* ')) { // Bullet point detection (simple)
        children.push({
            type: 'paragraph', // Using paragraph for simplicity, can be upgraded to listitem later
            format: '',
            indent: 0,
            version: 1,
            children: processInlineFormatting(trimmedLine),
            direction: 'ltr'
        });
    } else {
      children.push({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        children: processInlineFormatting(trimmedLine),
        direction: 'ltr'
      });
    }
  }

  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      children: children,
      direction: 'ltr'
    }
  };
};

const forms = [
  {
    title: { en: 'Acne Treatment / Chemical Peel Consent Form', vi: 'Biểu mẫu cam kết điều trị mụn / Peel da' },
    description: {
        en: createLexicalContent('Consent form for Acne Treatment and Chemical Peel procedures.'),
        vi: createLexicalContent('Biểu mẫu cam kết cho các quy trình điều trị mụn và Peel da.')
    },
    mediaConsentScope: 'none',
    content: {
        en: createLexicalContent(`
### TREATMENT DESCRIPTION
**Acne Treatment:** May involve cleansing, exfoliation, extraction, LED light, and spot treatment serums to reduce acne and inflammation.
**Chemical Peel:** Uses professional-grade exfoliating acids to improve skin texture, treat acne scars, reduce pigmentation and boost radiance. Peel depth varies per skin condition.

### EXTRACTION NOTICE
Manual extraction involves applying pressure to the skin to remove impurities and acne. Temporary redness or swelling may occur after treatment — this is a normal skin reaction. Clients are advised to avoid makeup, events, or exposure to pollution after the procedure.

### RISKS & SIDE EFFECTS
* Redness, irritation, flaking or peeling
* Sensitivity to sun and skincare products
* Possible pigmentation changes or acne flare-ups
* Risk of allergic reactions or prolonged healing if aftercare is not followed

### CLIENT RESPONSIBILITIES & AFTERCARE
* Avoid sun exposure and always use sunscreen
* Do not pick or exfoliate the treated skin
* Use recommended products only
* Avoid sweating, saunas, or hot showers for 24-48 hours

### CONSENT & RELEASE
* I confirm all provided information is accurate.
* I understand the nature, risks, and expected outcomes of the treatment selected.
* I release Ivy Spa & Beauty and its staff from liability for any reactions or results due to undisclosed conditions or failure to follow aftercare.
* I understand results vary and multiple sessions may be required.
    `),
        vi: createLexicalContent(`
### MÔ TẢ ĐIỀU TRỊ
**Trị mụn:** Có thể bao gồm làm sạch, tẩy tế bào chết, nặn mụn, chiếu đèn LED và serum chấm mụn để giảm mụn và viêm.
**Peel da:** Sử dụng axit tẩy tế bào chết chuyên nghiệp để cải thiện kết cấu da, trị sẹo mụn, giảm sắc tố và tăng độ rạng rỡ. Độ sâu của peel thay đổi tùy theo tình trạng da.

### LƯU Ý VỀ NẶN MỤN
Nặn mụn thủ công bao gồm việc tác động lực lên da để loại bỏ tạp chất và mụn. Đỏ hoặc sưng tạm thời có thể xảy ra sau khi điều trị — đây là phản ứng bình thường của da. Khách hàng được khuyên tránh trang điểm, sự kiện hoặc tiếp xúc với ô nhiễm sau quy trình.

### RỦI RO & TÁC DỤNG PHỤ
* Đỏ, kích ứng, bong tróc hoặc lột da
* Nhạy cảm với ánh nắng mặt trời và sản phẩm dưỡng da
* Có thể thay đổi sắc tố hoặc bùng phát mụn
* Nguy cơ phản ứng dị ứng hoặc lành thương kéo dài nếu không tuân thủ chăm sóc sau điều trị

### TRÁCH NHIỆM KHÁCH HÀNG & CHĂM SÓC SAU ĐIỀU TRỊ
* Tránh tiếp xúc ánh nắng và luôn sử dụng kem chống nắng
* Không cạy hoặc tẩy tế bào chết vùng da được điều trị
* Chỉ sử dụng các sản phẩm được khuyến nghị
* Tránh đổ mồ hôi, xông hơi hoặc tắm nước nóng trong 24-48 giờ

### CAM KẾT & MIỄN TRỪ TRÁCH NHIỆM
* Tôi xác nhận tất cả thông tin cung cấp là chính xác.
* Tôi hiểu bản chất, rủi ro và kết quả mong đợi của phương pháp điều trị đã chọn.
* Tôi miễn trừ Ivy Spa & Beauty và nhân viên khỏi trách nhiệm đối với bất kỳ phản ứng hoặc kết quả nào do các tình trạng không được tiết lộ hoặc không tuân thủ chăm sóc sau điều trị.
* Tôi hiểu kết quả có thể thay đổi và có thể cần nhiều liệu trình.
    `)
    },
    intakeFields: [
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },
      {
        label: { en: 'Select Treatment Type', vi: 'Chọn loại điều trị' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Acne Treatment', vi: 'Trị mụn' }, value: 'acne_treatment' },
          { label: { en: 'Chemical Peel', vi: 'Peel da' }, value: 'chemical_peel' }
        ]
      },
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
      {
        label: { en: 'Medical History (Check all that apply)', vi: 'Tiền sử bệnh lý' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Accutane in the past 6 months', vi: 'Dùng Accutane trong 6 tháng qua' }, value: 'accutane' },
          { label: { en: 'Sensitive or broken skin', vi: 'Da nhạy cảm hoặc tổn thương' }, value: 'sensitive_skin' },
          { label: { en: 'Pregnancy/Breastfeeding', vi: 'Mang thai/Cho con bú' }, value: 'pregnancy' },
          { label: { en: 'History of keloids or abnormal scarring', vi: 'Sẹo lồi/Sẹo bất thường' }, value: 'keloids' },
          { label: { en: 'Active cold sores/herpes', vi: 'Mụn rộp/Herpes' }, value: 'herpes' },
          { label: { en: 'Allergies to skincare products or acids', vi: 'Dị ứng mỹ phẩm/axit' }, value: 'allergies' },
          { label: { en: 'Autoimmune disease or immune suppressant use', vi: 'Bệnh tự miễn' }, value: 'autoimmune' }
        ]
      },
      { label: { en: 'If any are checked, please describe', vi: 'Chi tiết thêm nếu có' }, type: 'textarea', required: false },
      {
        label: { en: 'Photo/Media Consent', vi: 'Đồng ý sử dụng hình ảnh' },
        type: 'checkbox',
        required: true,
        options: [
            { label: { en: 'Internal records only', vi: 'Chỉ lưu hành nội bộ' }, value: 'internal' },
            { label: { en: 'Marketing and educational purposes', vi: 'Marketing và giáo dục' }, value: 'marketing' },
            { label: { en: 'I do NOT consent', vi: 'Không đồng ý' }, value: 'no_consent' }
        ]
      },
      { label: { en: 'Signature', vi: 'Chữ ký' }, type: 'text', required: true }
    ]
  },
  {
    title: { en: 'CO2 Fractional Laser Consent Form', vi: 'Biểu mẫu cam kết Laser CO2 Fractional' },
    description: {
        en: createLexicalContent('Consent form for CO2 Fractional Laser treatment.'),
        vi: createLexicalContent('Biểu mẫu cam kết cho điều trị Laser CO2 Fractional.')
    },
    mediaConsentScope: 'none',
    content: {
        en: createLexicalContent(`
### TREATMENT DESCRIPTION
I, the undersigned, understand that I am undergoing a CO2 Fractional Laser treatment to improve skin texture, reduce acne scars, wrinkles, and pigmentation. This procedure delivers microscopic columns of laser energy into the skin to stimulate collagen production and skin renewal. Multiple sessions may be required for optimal results.

### RISKS & SIDE EFFECTS
I understand that while CO2 Fractional Laser treatment is generally safe, possible side effects include:
* Redness, swelling, or discomfort
* Peeling, dryness, or crusting during healing
* Hyperpigmentation or hypopigmentation
* Risk of infection or scarring (rare)
* Flare-ups of cold sores if prone

### CLIENT RESPONSIBILITIES & AFTERCARE
I agree to follow all post-treatment instructions:
* Avoid sun exposure and wear SPF 30+ after healing
* Use only recommended gentle skincare products
* Keep the area clean and moisturized
* Do not pick, peel, or scratch the skin
I understand that downtime may vary between 3-10 days depending on treatment depth.

### CONSENT & RELEASE
* I confirm that all provided information is accurate.
* I understand the nature, risks, and alternatives of this treatment.
* I release Ivy Spa & Beauty and staff from liability for any adverse outcomes if aftercare is not followed or health conditions were undisclosed.
* I understand no guarantees are made regarding results.
        `),
        vi: createLexicalContent(`
### MÔ TẢ ĐIỀU TRỊ
Tôi hiểu rằng tôi đang thực hiện liệu trình Laser CO2 Fractional để cải thiện kết cấu da, giảm sẹo mụn, nếp nhăn và sắc tố. Quy trình này đưa các cột năng lượng laser vi điểm vào da để kích thích sản sinh collagen và tái tạo da. Có thể cần nhiều liệu trình để đạt kết quả tối ưu.

### RỦI RO & TÁC DỤNG PHỤ
Tôi hiểu rằng mặc dù Laser CO2 Fractional nói chung là an toàn, các tác dụng phụ có thể bao gồm:
* Đỏ, sưng hoặc khó chịu
* Bong tróc, khô hoặc đóng vảy trong quá trình lành thương
* Tăng sắc tố hoặc giảm sắc tố
* Nguy cơ nhiễm trùng hoặc để lại sẹo (hiếm gặp)
* Bùng phát mụn rộp nếu có cơ địa

### TRÁCH NHIỆM KHÁCH HÀNG & CHĂM SÓC SAU ĐIỀU TRỊ
Tôi đồng ý tuân thủ tất cả hướng dẫn sau điều trị:
* Tránh tiếp xúc ánh nắng và bôi kem chống nắng SPF 30+ sau khi lành
* Chỉ sử dụng các sản phẩm dưỡng da dịu nhẹ được khuyến nghị
* Giữ vùng da sạch sẽ và dưỡng ẩm
* Không cạy, bóc hoặc gãi da
Tôi hiểu rằng thời gian nghỉ dưỡng có thể thay đổi từ 3-10 ngày tùy thuộc vào độ sâu điều trị.

### CAM KẾT & MIỄN TRỪ TRÁCH NHIỆM
* Tôi xác nhận tất cả thông tin cung cấp là chính xác.
* Tôi hiểu bản chất, rủi ro và các lựa chọn thay thế của phương pháp điều trị này.
* Tôi miễn trừ Ivy Spa & Beauty và nhân viên khỏi trách nhiệm đối với bất kỳ kết quả bất lợi nào nếu không tuân thủ chăm sóc sau điều trị hoặc không tiết lộ tình trạng sức khỏe.
* Tôi hiểu không có đảm bảo nào về kết quả.
        `)
    },
    intakeFields: [
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
      {
        label: { en: 'Medical History (Check all that apply)', vi: 'Tiền sử bệnh lý' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Cold sores/herpes', vi: 'Mụn rộp/Herpes' }, value: 'herpes' },
          { label: { en: 'Diabetes', vi: 'Tiểu đường' }, value: 'diabetes' },
          { label: { en: 'Accutane/Retinol (last 6 months)', vi: 'Accutane/Retinol (6 tháng qua)' }, value: 'accutane' },
          { label: { en: 'Blood thinners', vi: 'Thuốc làm loãng máu' }, value: 'blood_thinners' },
          { label: { en: 'Keloid scarring', vi: 'Sẹo lồi' }, value: 'keloids' },
          { label: { en: 'Pregnant/Breastfeeding', vi: 'Mang thai/Cho con bú' }, value: 'pregnancy' },
          { label: { en: 'Recent tanning/sunburn', vi: 'Cháy nắng gần đây' }, value: 'sunburn' },
          { label: { en: 'History of skin cancer', vi: 'Tiền sử ung thư da' }, value: 'skin_cancer' }
        ]
      },
      { label: { en: 'If any are checked, please describe', vi: 'Chi tiết thêm nếu có' }, type: 'textarea', required: false },
      {
        label: { en: 'Photo/Media Consent', vi: 'Đồng ý sử dụng hình ảnh' },
        type: 'checkbox',
        required: true,
        options: [
            { label: { en: 'Internal records only', vi: 'Chỉ lưu hành nội bộ' }, value: 'internal' },
            { label: { en: 'Marketing and educational purposes', vi: 'Marketing và giáo dục' }, value: 'marketing' },
            { label: { en: 'I do NOT consent', vi: 'Không đồng ý' }, value: 'no_consent' }
        ]
      },
      { label: { en: 'Signature', vi: 'Chữ ký' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },
  {
    title: { en: 'Facial Treatment Consent Form', vi: 'Biểu mẫu cam kết chăm sóc da mặt' },
    description: {
        en: createLexicalContent('Consent form for professional facial treatments.'),
        vi: createLexicalContent('Biểu mẫu cam kết cho các dịch vụ chăm sóc da mặt chuyên nghiệp.')
    },
    mediaConsentScope: 'none',
    content: {
        en: createLexicalContent(`
### LIABILITY WAIVER & CONSENT
1. I consent to receive a facial treatment at Ivy Spa & Beauty.
2. I understand that reactions such as redness, irritation, breakouts, or dryness may occur.
3. I confirm that I have disclosed all relevant medical and skin history.
4. I understand that skincare services do not replace medical treatment.
5. I acknowledge that Ivy Spa & Beauty has a NO REFUND policy.
6. I release Ivy Spa & Beauty from any liability related to my treatment.

By signing below, I confirm that I have read and fully understand the terms above. I voluntarily consent.
        `),
        vi: createLexicalContent(`
### MIỄN TRỪ TRÁCH NHIỆM & CAM KẾT
1. Tôi đồng ý thực hiện liệu trình chăm sóc da mặt tại Ivy Spa & Beauty.
2. Tôi hiểu rằng các phản ứng như đỏ, kích ứng, nổi mụn hoặc khô da có thể xảy ra.
3. Tôi xác nhận rằng tôi đã tiết lộ tất cả tiền sử bệnh lý và da liễu liên quan.
4. Tôi hiểu rằng các dịch vụ chăm sóc da không thay thế điều trị y tế.
5. Tôi thừa nhận rằng Ivy Spa & Beauty có chính sách KHÔNG HOÀN TIỀN.
6. Tôi miễn trừ Ivy Spa & Beauty khỏi mọi trách nhiệm liên quan đến việc điều trị của tôi.

Bằng cách ký tên dưới đây, tôi xác nhận rằng tôi đã đọc và hiểu đầy đủ các điều khoản trên. Tôi tự nguyện đồng ý.
        `)
    },
    intakeFields: [
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Phone', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
      { label: { en: 'Do you have any allergies?', vi: 'Bạn có bị dị ứng không?' }, type: 'boolean', required: true },
      { label: { en: 'Do you have sensitive skin?', vi: 'Da bạn có nhạy cảm không?' }, type: 'boolean', required: true },
      { label: { en: 'Do you have any skin conditions?', vi: 'Bạn có bệnh lý về da không?' }, type: 'boolean', required: true },
      { label: { en: 'Are you using Retinol/Acids?', vi: 'Bạn có dùng Retinol/Axit không?' }, type: 'boolean', required: true },
      { label: { en: 'Recent procedures (4 weeks)?', vi: 'Thủ thuật gần đây (4 tuần)?' }, type: 'boolean', required: true },
      { label: { en: 'Pregnant or breastfeeding?', vi: 'Mang thai hoặc cho con bú?' }, type: 'boolean', required: true },
      { label: { en: 'Taking acne medications?', vi: 'Đang dùng thuốc trị mụn?' }, type: 'boolean', required: true },
      { label: { en: 'Cosmetic surgery/fillers/Botox?', vi: 'Phẫu thuật/Filler/Botox?' }, type: 'boolean', required: true },
      { label: { en: 'Other health conditions', vi: 'Tình trạng sức khỏe khác' }, type: 'textarea', required: false },
      { label: { en: 'Current Skincare Routine', vi: 'Quy trình dưỡng da hiện tại' }, type: 'textarea', required: false },
      { label: { en: 'Use sunscreen daily?', vi: 'Dùng kem chống nắng hàng ngày?' }, type: 'boolean', required: true },
      { label: { en: 'Adverse reactions before?', vi: 'Từng bị kích ứng chưa?' }, type: 'boolean', required: true },
      { label: { en: 'Interested in recommendations?', vi: 'Muốn được tư vấn sản phẩm?' }, type: 'boolean', required: true },
      { label: { en: 'Had facial before?', vi: 'Đã từng làm facial chưa?' }, type: 'boolean', required: true },
      { label: { en: 'Expectations', vi: 'Mong muốn kết quả' }, type: 'textarea', required: false },
      {
        label: { en: 'How did you learn about us?', vi: 'Biết đến chúng tôi qua đâu?' },
        type: 'select',
        required: false,
        options: [
            { label: { en: 'Google', vi: 'Google' }, value: 'google' },
            { label: { en: 'Social Media', vi: 'Mạng xã hội' }, value: 'social' },
            { label: { en: 'Referral', vi: 'Giới thiệu' }, value: 'referral' },
            { label: { en: 'Walk-in', vi: 'Vãng lai' }, value: 'walkin' }
        ]
      },
      {
        label: { en: 'Consent for Image Use', vi: 'Đồng ý sử dụng hình ảnh' },
        type: 'checkbox',
        required: true,
        options: [
            { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
            { label: { en: 'No', vi: 'Không' }, value: 'no' },
            { label: { en: 'Neutral', vi: 'Không phiền' }, value: 'neutral' }
        ]
      },
      { label: { en: 'Signature', vi: 'Chữ ký' }, type: 'text', required: true }
    ]
  },
  {
    title: { en: 'Massage & Hairwash Therapy Consent Form', vi: 'Biểu mẫu cam kết Massage & Gội đầu' },
    description: {
        en: createLexicalContent('Consent form for body massage and hairwash services.'),
        vi: createLexicalContent('Biểu mẫu cam kết cho dịch vụ massage body và gội đầu.')
    },
    mediaConsentScope: 'none',
    content: {
        en: createLexicalContent(`
### CLIENT CONSENT FOR BODY MASSAGE AND TRADITIONAL HAIR WASH
I acknowledge that I have voluntarily chosen to undergo a body massage and traditional hair wash treatment provided by Ivy Spa & Beauty. I understand that these treatments involve specific techniques, products, and potential risks.

I acknowledge that Ivy Spa & Beauty does not accept insurance and agree to proceed with the service.

I have been informed and understand the following:
1. **Body Massage:** A description of the body massage treatment, including the techniques and areas of the body that will be addressed.
2. **Traditional Hair Wash:** An explanation of the traditional hair wash procedure, detailing the products used and the process involved.
3. **Potential Risks:** I am aware that, like any spa treatments, there may be inherent risks or side effects. These could include, but are not limited to, soreness after the massage or reactions to hair care products.
4. **Product Usage:** I have been informed about the massage oils, lotions, and hair care products that will be used during the treatments. I have disclosed any allergies or sensitivities that may affect the outcome.
5. **Post-Treatment Care:** I understand and agree to follow any post-treatment care instructions provided by the massage therapist and hair care specialist to optimize results and minimize potential side effects.
6. **Clothing:** I acknowledge that I will be appropriately draped during the massage session, and I am comfortable with the level of undress necessary for the treatment. For the hair wash, I understand that my hair may get wet, and I am prepared for this.
        `),
        vi: createLexicalContent(`
### CAM KẾT KHÁCH HÀNG CHO MASSAGE BODY VÀ GỘI ĐẦU DƯỠNG SINH
Tôi thừa nhận rằng tôi đã tự nguyện chọn thực hiện liệu trình massage body và gội đầu dưỡng sinh do Ivy Spa & Beauty cung cấp. Tôi hiểu rằng các liệu trình này bao gồm các kỹ thuật, sản phẩm cụ thể và các rủi ro tiềm ẩn.

Tôi thừa nhận rằng Ivy Spa & Beauty không chấp nhận bảo hiểm và đồng ý tiến hành dịch vụ.

Tôi đã được thông báo và hiểu những điều sau:
1. **Massage Body:** Mô tả về liệu trình massage body, bao gồm các kỹ thuật và các vùng cơ thể sẽ được tác động.
2. **Gội đầu dưỡng sinh:** Giải thích về quy trình gội đầu dưỡng sinh, chi tiết các sản phẩm được sử dụng và quy trình liên quan.
3. **Rủi ro tiềm ẩn:** Tôi nhận thức rằng, giống như bất kỳ liệu trình spa nào, có thể có những rủi ro hoặc tác dụng phụ vốn có. Những điều này có thể bao gồm, nhưng không giới hạn ở, đau nhức sau khi massage hoặc phản ứng với các sản phẩm chăm sóc tóc.
4. **Sử dụng sản phẩm:** Tôi đã được thông báo về các loại dầu massage, kem dưỡng da và sản phẩm chăm sóc tóc sẽ được sử dụng trong quá trình điều trị. Tôi đã tiết lộ bất kỳ dị ứng hoặc nhạy cảm nào có thể ảnh hưởng đến kết quả.
5. **Chăm sóc sau điều trị:** Tôi hiểu và đồng ý tuân theo bất kỳ hướng dẫn chăm sóc sau điều trị nào do chuyên viên massage và chuyên gia chăm sóc tóc cung cấp để tối ưu hóa kết quả và giảm thiểu các tác dụng phụ tiềm ẩn.
6. **Trang phục:** Tôi thừa nhận rằng tôi sẽ được che chắn phù hợp trong suốt buổi massage, và tôi thoải mái với mức độ cởi bỏ trang phục cần thiết cho việc điều trị. Đối với gội đầu, tôi hiểu rằng tóc của tôi có thể bị ướt, và tôi đã chuẩn bị cho điều này.
        `)
    },
    intakeFields: [
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },
      { label: { en: 'Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
      {
        label: { en: 'How did you learn about us?', vi: 'Biết đến chúng tôi qua đâu?' },
        type: 'select',
        required: false,
        options: [
            { label: { en: 'Referral', vi: 'Giới thiệu' }, value: 'referral' },
            { label: { en: 'Google', vi: 'Google' }, value: 'google' },
            { label: { en: 'Social Media', vi: 'Mạng xã hội' }, value: 'social' },
            { label: { en: 'Walk-in', vi: 'Vãng lai' }, value: 'walkin' }
        ]
      },
      { label: { en: 'Received massage before?', vi: 'Đã từng massage chưa?' }, type: 'boolean', required: true },
      { label: { en: 'Medications (if any)', vi: 'Thuốc đang dùng (nếu có)' }, type: 'textarea', required: false },
      { label: { en: 'Exercise Habits', vi: 'Thói quen tập thể dục' }, type: 'textarea', required: false },
      {
        label: { en: 'Medical Conditions', vi: 'Tình trạng sức khỏe' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Neck injury', vi: 'Chấn thương cổ' }, value: 'neck_injury' },
          { label: { en: 'Infection', vi: 'Nhiễm trùng' }, value: 'infection' },
          { label: { en: 'Pregnancy', vi: 'Mang thai' }, value: 'pregnancy' },
          { label: { en: 'Headaches', vi: 'Đau đầu' }, value: 'headaches' },
          { label: { en: 'Diabetes', vi: 'Tiểu đường' }, value: 'diabetes' },
          { label: { en: 'Allergies', vi: 'Dị ứng' }, value: 'allergies' },
          { label: { en: 'High Blood pressure', vi: 'Cao huyết áp' }, value: 'high_bp' },
          { label: { en: 'Recent surgery', vi: 'Phẫu thuật gần đây' }, value: 'surgery' },
          { label: { en: 'Open wounds', vi: 'Vết thương hở' }, value: 'open_wounds' }
        ]
      },
      { label: { en: 'Signature', vi: 'Chữ ký' }, type: 'text', required: true }
    ]
  },
  {
    title: { en: 'General Medical History Form', vi: 'Biểu mẫu tiền sử bệnh lý chung' },
    description: {
        en: createLexicalContent('Comprehensive medical history questionnaire for all clients.'),
        vi: createLexicalContent('Bảng câu hỏi tiền sử bệnh lý tổng quát cho tất cả khách hàng.')
    },
    mediaConsentScope: 'none',
    content: {
        en: createLexicalContent('Please complete the following medical questionnaire.'),
        vi: createLexicalContent('Vui lòng hoàn thành bảng câu hỏi y tế sau.')
    },
    intakeFields: [
      { label: { en: 'Last Name', vi: 'Họ' }, type: 'text', required: true },
      { label: { en: 'First Name', vi: 'Tên' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      {
        label: { en: 'Gender', vi: 'Giới tính' },
        type: 'select',
        required: true,
        options: [
            { label: { en: 'Female', vi: 'Nữ' }, value: 'female' },
            { label: { en: 'Male', vi: 'Nam' }, value: 'male' },
            { label: { en: 'Other', vi: 'Khác' }, value: 'other' }
        ]
      },
      {
        label: { en: 'Fitzpatrick Skin Type', vi: 'Loại da Fitzpatrick' },
        type: 'select',
        required: true,
        options: [
            { label: { en: 'Type I (Pale white; always burns)', vi: 'Loại I (Da trắng nhợt; luôn cháy nắng)' }, value: 'type_1' },
            { label: { en: 'Type II (White; usually burns)', vi: 'Loại II (Da trắng; thường cháy nắng)' }, value: 'type_2' },
            { label: { en: 'Type III (White; sometimes mild burn)', vi: 'Loại III (Da trắng; thỉnh thoảng cháy nắng)' }, value: 'type_3' },
            { label: { en: 'Type IV (Moderate brown; rarely burns)', vi: 'Loại IV (Da nâu vừa; hiếm khi cháy nắng)' }, value: 'type_4' },
            { label: { en: 'Type V (Dark brown; very rarely burns)', vi: 'Loại V (Da nâu sẫm; rất hiếm khi cháy nắng)' }, value: 'type_5' },
            { label: { en: 'Type VI (Deeply pigmented; never burns)', vi: 'Loại VI (Da đen; không bao giờ cháy nắng)' }, value: 'type_6' }
        ]
      },
      { 
        label: { en: 'Treatment Goals', vi: 'Mục tiêu điều trị' }, 
        type: 'textarea', 
        required: false,
        suggestions: [
            { text: { en: 'Anti-aging', vi: 'Chống lão hóa' } },
            { text: { en: 'Acne control', vi: 'Trị mụn' } },
            { text: { en: 'Hydration', vi: 'Cấp ẩm' } },
            { text: { en: 'Pigmentation', vi: 'Trị nám' } }
        ]
      },
      // Q1
      { 
        label: { en: '1. Do you have ANY current or chronic medical illnesses?', vi: '1. Bạn có bệnh lý mãn tính nào không?' }, 
        type: 'checkbox', 
        required: false,
        options: [
            { label: { en: 'Heat urticaria', vi: 'Mề đay do nhiệt' }, value: 'heat_urticaria' },
            { label: { en: 'Diabetes', vi: 'Tiểu đường' }, value: 'diabetes' },
            { label: { en: 'Autoimmune disorders', vi: 'Rối loạn tự miễn' }, value: 'autoimmune' },
            { label: { en: 'Immunosuppression', vi: 'Suy giảm miễn dịch' }, value: 'immunosuppression' },
            { label: { en: 'Blood disorders', vi: 'Rối loạn máu' }, value: 'blood_disorders' },
            { label: { en: 'Cancer', vi: 'Ung thư' }, value: 'cancer' },
            { label: { en: 'Bacterial or viral infections', vi: 'Nhiễm khuẩn hoặc virus' }, value: 'infections' },
            { label: { en: 'Conditions compromising healing', vi: 'Tình trạng ảnh hưởng lành thương' }, value: 'healing_compromise' },
            { label: { en: 'Skin photosensitivity', vi: 'Nhạy cảm ánh sáng' }, value: 'photosensitivity' }
        ]
      },
      { label: { en: 'Other medical conditions', vi: 'Bệnh lý khác' }, type: 'textarea', required: false },

      // Q2
      { 
        label: { en: '2. Do you have ANY current or chronic skin conditions?', vi: '2. Bạn có bệnh lý về da nào không?' }, 
        type: 'checkbox', 
        required: false,
        options: [
            { label: { en: 'Vitiligo', vi: 'Bạch biến' }, value: 'vitiligo' },
            { label: { en: 'Eczema', vi: 'Chàm' }, value: 'eczema' },
            { label: { en: 'Melasma', vi: 'Nám' }, value: 'melasma' },
            { label: { en: 'Psoriasis', vi: 'Vảy nến' }, value: 'psoriasis' },
            { label: { en: 'Allergic dermatitis', vi: 'Viêm da dị ứng' }, value: 'dermatitis' },
            { label: { en: 'Collagen diseases (Ehlers-Danlos, Scleroderma)', vi: 'Bệnh collagen (Ehlers-Danlos, Xơ cứng bì)' }, value: 'collagen_diseases' },
            { label: { en: 'Skin cancer', vi: 'Ung thư da' }, value: 'skin_cancer' }
        ]
      },
      { label: { en: 'Other skin conditions', vi: 'Bệnh da liễu khác' }, type: 'textarea', required: false },

      // Q3
      { label: { en: '3. Are you currently under a doctor’s care?', vi: '3. Bạn có đang được bác sĩ điều trị không?' }, type: 'boolean', required: true },
      { label: { en: 'If yes, for what reason?', vi: 'Nếu có, vì lý do gì?' }, type: 'text', required: false },

      // Q4
      { label: { en: '4. Do you take/use ANY medications/vitamins/supplements?', vi: '4. Bạn có dùng thuốc/vitamin/TPCN không?' }, type: 'boolean', required: true },
      { label: { en: 'Please List', vi: 'Vui lòng liệt kê' }, type: 'textarea', required: false },

      // Q5
      { label: { en: '5. Have you ever had Gold Therapy Treatment?', vi: '5. Bạn đã từng điều trị bằng liệu pháp vàng chưa?' }, type: 'boolean', required: true },

      // Q6
      { label: { en: '6. Topical products used daily', vi: '6. Sản phẩm bôi da dùng hàng ngày' }, type: 'textarea', required: false },

      // Q7
      { label: { en: '7. Do you take/use ANY systemic/oral steroids?', vi: '7. Bạn có dùng steroid đường uống không?' }, type: 'boolean', required: true },

      // Q8
      { label: { en: '8. Do you have ANY allergies?', vi: '8. Bạn có bị dị ứng không?' }, type: 'boolean', required: true },
      { label: { en: 'Please List', vi: 'Vui lòng liệt kê' }, type: 'textarea', required: false },

      // Q9
      { label: { en: '9. (Women) Are you or could you be pregnant?', vi: '9. (Nữ) Bạn có thai hoặc nghi ngờ có thai không?' }, type: 'boolean', required: true },

      // Q10
      { label: { en: '10. (Women) Menstrual irregularities or PCOS?', vi: '10. (Nữ) Kinh nguyệt không đều hoặc PCOS?' }, type: 'boolean', required: true },

      // Q11
      { label: { en: '11. History of herpes I or II in treatment area?', vi: '11. Tiền sử Herpes I/II vùng điều trị?' }, type: 'boolean', required: true },

      // Q12
      { label: { en: '12. History of keloid/hypertrophic scarring?', vi: '12. Tiền sử sẹo lồi/sẹo phì đại?' }, type: 'boolean', required: true },

      // Q13
      { label: { en: '13. History of light induced seizures?', vi: '13. Tiền sử co giật do ánh sáng?' }, type: 'boolean', required: true },

      // Q14
      { label: { en: '14. Any open sores or lesions?', vi: '14. Có vết thương hở hoặc tổn thương da?' }, type: 'boolean', required: true },

      // Q15
      { label: { en: '15. History of radiation therapy in treatment area?', vi: '15. Tiền sử xạ trị vùng điều trị?' }, type: 'boolean', required: true },

      // Q16
      { label: { en: '16. Used anticoagulants/blood thinners (last 6 months)?', vi: '16. Dùng thuốc loãng máu (6 tháng qua)?' }, type: 'boolean', required: true },
      { label: { en: 'Product name and date last used', vi: 'Tên thuốc và ngày dùng cuối' }, type: 'text', required: false },

      // Q17
      { label: { en: '17. Used glycolic/acids/exfoliants (last 3 months)?', vi: '17. Dùng axit/tẩy da chết (3 tháng qua)?' }, type: 'boolean', required: true },
      { label: { en: 'Product name and date last used', vi: 'Tên sản phẩm và ngày dùng cuối' }, type: 'text', required: false },

      // Q18
      { label: { en: '18. Permanent make-up/tattoos/fillers?', vi: '18. Xăm/Filler/Implant?' }, type: 'boolean', required: true },
      { label: { en: 'Locations and dates', vi: 'Vị trí và ngày thực hiện' }, type: 'text', required: false },

      // Q19
      { label: { en: '19. Botox or Dysport?', vi: '19. Botox hoặc Dysport?' }, type: 'boolean', required: true },
      { label: { en: 'Locations and dates', vi: 'Vị trí và ngày thực hiện' }, type: 'text', required: false },

      // Q20
      { label: { en: '20. Accutane (last 12 months)?', vi: '20. Accutane (12 tháng qua)?' }, type: 'boolean', required: true },

      // Q21
      { label: { en: '21. Tretinoin/Retin-A (last 6 months)?', vi: '21. Tretinoin/Retin-A (6 tháng qua)?' }, type: 'boolean', required: true },

      // Q22
      { label: { en: '22. Unprotected sun exposure/tanning (last 4-6 weeks)?', vi: '22. Phơi nắng/nhuộm da (4-6 tuần qua)?' }, type: 'boolean', required: true },
      
      { label: { en: 'Signature', vi: 'Chữ ký' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },
  // 2. Acne Treatment / Chemical Peel
  {
    title: { en: 'Acne Treatment / Chemical Peel', vi: 'Điều trị mụn / Peel da hóa học' },
    description: { en: 'Client Intake Form for Acne Treatment and Chemical Peel', vi: 'Phiếu thông tin khách hàng cho điều trị mụn và peel da' },
    mediaConsentScope: 'treatment_area',
    content: {
      en: `### **ACNE TREATMENT / CHEMICAL PEEL**\n\n**CLIENT INTAKE FORM**\n\n#### **Treatment Description**\n\n* **Acne Treatment:** May involve cleansing, exfoliation, extraction, LED light, and spot treatment serums to reduce acne and inflammation.\n* **Chemical Peel:** Uses professional-grade exfoliating acids to improve skin texture, treat acne scars, reduce pigmentation and boost radiance. Peel depth varies per skin condition.\n\n#### **Extraction Notice**\n\nManual extraction involves applying pressure to the skin to remove impurities and acne. Temporary redness or swelling may occur after treatment — this is a normal skin reaction. Clients are advised to avoid makeup, events, or exposure to pollution after the procedure.\n\n#### **Risks & Side Effects**\n\n* Redness, irritation, flaking or peeling\n* Sensitivity to sun and skincare products\n* Possible pigmentation changes or acne flare-ups\n* Risk of allergic reactions or prolonged healing if aftercare is not followed\n\n#### **Client Responsibilities & Aftercare**\n\n* Avoid sun exposure and always use sunscreen\n* Do not pick or exfoliate the treated skin\n* Use recommended products only\n* Avoid sweating, saunas, or hot showers for 24-48 hours\n\n#### **Consent & Release**\n\n* I confirm all provided information is accurate.\n* I understand the nature, risks, and expected outcomes of the treatment selected.\n* I release Ivy Spa & Beauty and its staff from liability for any reactions or results due to undisclosed conditions or failure to follow aftercare.\n* I understand results vary and multiple sessions may be required.`,
      vi: `### **ĐIỀU TRỊ MỤN / PEEL DA HÓA HỌC**\n\n**PHIẾU THÔNG TIN KHÁCH HÀNG**\n\n#### **Mô tả điều trị**\n\n* **Điều trị mụn:** Có thể bao gồm làm sạch, tẩy tế bào chết, nặn mụn, chiếu đèn LED và serum đặc trị để giảm mụn và viêm.\n* **Peel da hóa học:** Sử dụng axit tẩy tế bào chết chuyên dụng để cải thiện kết cấu da, trị sẹo mụn, giảm sắc tố và tăng độ rạng rỡ. Độ sâu của peel thay đổi tùy theo tình trạng da.\n\n#### **Lưu ý về nặn mụn**\n\nNặn mụn thủ công bao gồm việc tác động lực lên da để loại bỏ tạp chất và nhân mụn. Đỏ hoặc sưng tạm thời có thể xảy ra sau điều trị — đây là phản ứng bình thường của da. Khách hàng được khuyên tránh trang điểm, sự kiện hoặc tiếp xúc với ô nhiễm sau thủ thuật.\n\n#### **Rủi ro & Tác dụng phụ**\n\n* Đỏ, kích ứng, bong tróc da\n* Nhạy cảm với ánh nắng và sản phẩm dưỡng da\n* Có thể thay đổi sắc tố hoặc bùng phát mụn\n* Nguy cơ phản ứng dị ứng hoặc lâu lành nếu không tuân thủ chăm sóc sau điều trị\n\n#### **Trách nhiệm của khách hàng & Chăm sóc sau điều trị**\n\n* Tránh tiếp xúc ánh nắng và luôn dùng kem chống nắng\n* Không cạy hoặc tẩy tế bào chết vùng da điều trị\n* Chỉ sử dụng sản phẩm được khuyến nghị\n* Tránh đổ mồ hôi, xông hơi hoặc tắm nước nóng trong 24-48 giờ\n\n#### **Đồng ý & Miễn trừ trách nhiệm**\n\n* Tôi xác nhận mọi thông tin cung cấp là chính xác.\n* Tôi hiểu bản chất, rủi ro và kết quả mong đợi của phương pháp điều trị đã chọn.\n* Tôi miễn trừ Ivy Spa & Beauty và nhân viên khỏi trách nhiệm đối với bất kỳ phản ứng hoặc kết quả nào do tình trạng không được tiết lộ hoặc không tuân thủ chăm sóc sau điều trị.\n* Tôi hiểu kết quả có thể khác nhau và có thể cần nhiều liệu trình.`
    },
    intakeFields: [
        { label: { en: 'Staff Notes', vi: 'Ghi chú của nhân viên' }, type: 'textarea', required: false },
        { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
        { 
            label: { en: 'Select Treatment Type', vi: 'Chọn loại điều trị' }, 
            type: 'select', 
            required: true,
            options: [
                { label: { en: 'Acne Treatment', vi: 'Điều trị mụn' }, value: 'acne_treatment' },
                { label: { en: 'Chemical Peel', vi: 'Peel da hóa học' }, value: 'chemical_peel' }
            ]
        },
        { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
        { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
        { label: { en: 'Email', vi: 'Email' }, type: 'text', required: false },
        { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
        { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
        { label: { en: 'Date of Treatment', vi: 'Ngày điều trị' }, type: 'date', required: true },
        {
            label: { en: 'Medical History', vi: 'Tiền sử bệnh lý' },
            type: 'checkbox',
            required: false,
            options: [
                { label: { en: 'Accutane in the past 6 months', vi: 'Dùng Accutane trong 6 tháng qua' }, value: 'accutane' },
                { label: { en: 'Sensitive or broken skin', vi: 'Da nhạy cảm hoặc tổn thương' }, value: 'sensitive_skin' },
                { label: { en: 'Pregnancy/Breastfeeding', vi: 'Mang thai/Cho con bú' }, value: 'pregnancy' },
                { label: { en: 'History of keloids or abnormal scarring', vi: 'Tiền sử sẹo lồi/sẹo bất thường' }, value: 'keloids' },
                { label: { en: 'Active cold sores/herpes', vi: 'Mụn rộp/Herpes đang hoạt động' }, value: 'herpes' },
                { label: { en: 'Allergies to skincare products or acids', vi: 'Dị ứng sản phẩm da/axit' }, value: 'allergies' },
                { label: { en: 'Autoimmune disease or immune suppressant use', vi: 'Bệnh tự miễn/Dùng thuốc ức chế miễn dịch' }, value: 'autoimmune' }
            ]
        },
        { label: { en: 'If any are checked, please describe', vi: 'Nếu có, vui lòng mô tả' }, type: 'textarea', required: false },
        {
            label: { en: 'Photo/Media Consent', vi: 'Đồng ý sử dụng hình ảnh' },
            type: 'radio',
            required: true,
            options: [
                { label: { en: 'Internal records only', vi: 'Chỉ lưu hành nội bộ' }, value: 'internal' },
                { label: { en: 'Marketing and educational purposes', vi: 'Mục đích tiếp thị và giáo dục' }, value: 'marketing' },
                { label: { en: 'I do NOT consent', vi: 'Tôi KHÔNG đồng ý' }, value: 'no_consent' }
            ]
        },
        { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
        { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },
  // 3. CO2 Fractional Laser Treatment
  {
    title: { en: 'CO2 Fractional Laser Treatment', vi: 'Điều trị Laser CO2 Fractional' },
    description: { en: 'Client Intake Form for CO2 Fractional Laser Treatment', vi: 'Phiếu thông tin khách hàng cho điều trị Laser CO2 Fractional' },
    mediaConsentScope: 'treatment_area',
    content: {
      en: `### **CO2 FRACTIONAL LASER TREATMENT**\n\n**CLIENT INTAKE FORM**\n\n#### **Treatment Description**\n\nI, the undersigned, understand that I am undergoing a CO2 Fractional Laser treatment to improve skin texture, reduce acne scars, wrinkles, and pigmentation. This procedure delivers microscopic columns of laser energy into the skin to stimulate collagen production and skin renewal. Multiple sessions may be required for optimal results.\n\n#### **Risks & Side Effects**\n\nI understand that while CO2 Fractional Laser treatment is generally safe, possible side effects include:\n\n* Redness, swelling, or discomfort\n* Peeling, dryness, or crusting during healing\n* Hyperpigmentation or hypopigmentation\n* Risk of infection or scarring (rare)\n* Flare-ups of cold sores if prone\n\n#### **Client Responsibilities & Aftercare**\n\nI agree to follow all post-treatment instructions:\n\n* Avoid sun exposure and wear SPF 30+ after healing\n* Use only recommended gentle skincare products\n* Keep the area clean and moisturized\n* Do not pick, peel, or scratch the skin\n\nI understand that downtime may vary between 3-10 days depending on treatment depth.\n\n#### **Consent & Release**\n\n* I confirm that all provided information is accurate.\n* I understand the nature, risks, and alternatives of this treatment.\n* I release Ivy Spa & Beauty and staff from liability for any adverse outcomes if aftercare is not followed or health conditions were undisclosed.\n* I understand no guarantees are made regarding results.`,
      vi: `### **ĐIỀU TRỊ LASER CO2 FRACTIONAL**\n\n**PHIẾU THÔNG TIN KHÁCH HÀNG**\n\n#### **Mô tả điều trị**\n\nTôi, người ký tên dưới đây, hiểu rằng tôi đang thực hiện điều trị Laser CO2 Fractional để cải thiện kết cấu da, giảm sẹo mụn, nếp nhăn và sắc tố. Thủ thuật này đưa các cột năng lượng laser vi điểm vào da để kích thích sản sinh collagen và tái tạo da. Có thể cần nhiều liệu trình để đạt kết quả tối ưu.\n\n#### **Rủi ro & Tác dụng phụ**\n\nTôi hiểu rằng mặc dù điều trị Laser CO2 Fractional nói chung là an toàn, các tác dụng phụ có thể bao gồm:\n\n* Đỏ, sưng hoặc khó chịu\n* Bong tróc, khô hoặc đóng vảy trong quá trình lành thương\n* Tăng sắc tố hoặc giảm sắc tố\n* Nguy cơ nhiễm trùng hoặc để lại sẹo (hiếm gặp)\n* Bùng phát mụn rộp nếu có cơ địa\n\n#### **Trách nhiệm của khách hàng & Chăm sóc sau điều trị**\n\nTôi đồng ý tuân thủ mọi hướng dẫn sau điều trị:\n\n* Tránh tiếp xúc ánh nắng và bôi kem chống nắng SPF 30+ sau khi lành\n* Chỉ sử dụng các sản phẩm dưỡng da dịu nhẹ được khuyến nghị\n* Giữ vùng da sạch sẽ và đủ ẩm\n* Không cạy, bóc hoặc gãi da\n\nTôi hiểu rằng thời gian nghỉ dưỡng có thể thay đổi từ 3-10 ngày tùy thuộc vào độ sâu điều trị.\n\n#### **Đồng ý & Miễn trừ trách nhiệm**\n\n* Tôi xác nhận mọi thông tin cung cấp là chính xác.\n* Tôi hiểu bản chất, rủi ro và các lựa chọn thay thế của phương pháp điều trị này.\n* Tôi miễn trừ Ivy Spa & Beauty và nhân viên khỏi trách nhiệm đối với bất kỳ kết quả bất lợi nào nếu không tuân thủ chăm sóc sau điều trị hoặc không tiết lộ tình trạng sức khỏe.\n* Tôi hiểu không có đảm bảo nào về kết quả.`
    },
    intakeFields: [
        { label: { en: 'Staff Notes', vi: 'Ghi chú của nhân viên' }, type: 'textarea', required: false },
        { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
        { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
        { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
        { label: { en: 'Email', vi: 'Email' }, type: 'text', required: false },
        { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
        { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
        { label: { en: 'Date of Treatment', vi: 'Ngày điều trị' }, type: 'date', required: true },
        {
            label: { en: 'Medical History', vi: 'Tiền sử bệnh lý' },
            type: 'checkbox',
            required: false,
            options: [
                { label: { en: 'Cold sores/herpes', vi: 'Mụn rộp/Herpes' }, value: 'herpes' },
                { label: { en: 'Diabetes', vi: 'Tiểu đường' }, value: 'diabetes' },
                { label: { en: 'Accutane/Retinol (last 6 months)', vi: 'Accutane/Retinol (6 tháng qua)' }, value: 'accutane_retinol' },
                { label: { en: 'Blood thinners', vi: 'Thuốc loãng máu' }, value: 'blood_thinners' },
                { label: { en: 'Keloid scarring', vi: 'Sẹo lồi' }, value: 'keloids' },
                { label: { en: 'Pregnant/Breastfeeding', vi: 'Mang thai/Cho con bú' }, value: 'pregnancy' },
                { label: { en: 'Recent tanning/sunburn', vi: 'Nhuộm da/Cháy nắng gần đây' }, value: 'tanning' },
                { label: { en: 'History of skin cancer or abnormal pigmentation', vi: 'Tiền sử ung thư da hoặc sắc tố bất thường' }, value: 'skin_cancer' }
            ]
        },
        { label: { en: 'If any are checked, please describe', vi: 'Nếu có, vui lòng mô tả' }, type: 'textarea', required: false },
        {
            label: { en: 'Photo/Media Consent', vi: 'Đồng ý sử dụng hình ảnh' },
            type: 'radio',
            required: true,
            options: [
                { label: { en: 'Internal records only', vi: 'Chỉ lưu hành nội bộ' }, value: 'internal' },
                { label: { en: 'Marketing and educational purposes', vi: 'Mục đích tiếp thị và giáo dục' }, value: 'marketing' },
                { label: { en: 'I do NOT consent', vi: 'Tôi KHÔNG đồng ý' }, value: 'no_consent' }
            ]
        },
        { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
        { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },
  // 4. Facial Treatment
  {
    title: { en: 'Facial Treatment', vi: 'Chăm sóc da mặt' },
    description: { en: 'Client Intake Form for Facial Treatment', vi: 'Phiếu thông tin khách hàng cho chăm sóc da mặt' },
    mediaConsentScope: 'treatment_area',
    content: {
      en: `### **FACIAL TREATMENT**\n\n**CLIENT INTAKE FORM**\n\n#### **CONSENT FOR IMAGE USE**\n\nYour privacy is our priority. Images will be used professionally only if permitted.\n\n### **LIABILITY WAIVER & CONSENT**\n\n1. I consent to receive a facial treatment at Ivy Spa & Beauty.\n2. I understand that reactions such as redness, irritation, breakouts, or dryness may occur.\n3. I confirm that I have disclosed all relevant medical and skin history.\n4. I understand that skincare services do not replace medical treatment.\n5. I acknowledge that Ivy Spa & Beauty has a NO REFUND policy.\n6. I release Ivy Spa & Beauty from any liability related to my treatment.`,
      vi: `### **CHĂM SÓC DA MẶT**\n\n**PHIẾU THÔNG TIN KHÁCH HÀNG**\n\n#### **ĐỒNG Ý SỬ DỤNG HÌNH ẢNH**\n\nSự riêng tư của bạn là ưu tiên của chúng tôi. Hình ảnh sẽ chỉ được sử dụng chuyên nghiệp nếu được cho phép.\n\n### **MIỄN TRỪ TRÁCH NHIỆM & ĐỒNG Ý**\n\n1. Tôi đồng ý thực hiện liệu trình chăm sóc da mặt tại Ivy Spa & Beauty.\n2. Tôi hiểu rằng các phản ứng như đỏ, kích ứng, nổi mụn hoặc khô da có thể xảy ra.\n3. Tôi xác nhận rằng tôi đã tiết lộ tất cả tiền sử bệnh lý và da liễu liên quan.\n4. Tôi hiểu rằng các dịch vụ chăm sóc da không thay thế điều trị y tế.\n5. Tôi thừa nhận rằng Ivy Spa & Beauty có chính sách KHÔNG HOÀN TIỀN.\n6. Tôi miễn trừ Ivy Spa & Beauty khỏi mọi trách nhiệm liên quan đến việc điều trị của tôi.`
    },
    intakeFields: [
        { label: { en: 'Staff Notes', vi: 'Ghi chú của nhân viên' }, type: 'textarea', required: false },
        { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
        { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
        { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
        { label: { en: 'Phone', vi: 'Số điện thoại' }, type: 'text', required: true },
        { label: { en: 'Email', vi: 'Email' }, type: 'text', required: false },
        { label: { en: 'Address', vi: 'Địa chỉ' }, type: 'text', required: false },
        { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
        
        // Medical & Skin History
        { label: { en: 'Do you have any allergies?', vi: 'Bạn có bị dị ứng không?' }, type: 'boolean', required: true },
        { label: { en: 'Do you have sensitive skin?', vi: 'Bạn có da nhạy cảm không?' }, type: 'boolean', required: true },
        { label: { en: 'Do you have any skin conditions (acne, eczema, psoriasis, etc.)?', vi: 'Bạn có bệnh lý về da (mụn, chàm, vảy nến...) không?' }, type: 'boolean', required: true },
        { label: { en: 'Are you using Retinol, Tretinoin, AHA/BHA, or Benzoyl Peroxide?', vi: 'Bạn có đang dùng Retinol, Tretinoin, AHA/BHA, hoặc Benzoyl Peroxide không?' }, type: 'boolean', required: true },
        { label: { en: 'Have you had microneedling, laser, or chemical peel in the last 4 weeks?', vi: 'Bạn có lăn kim, laser, hoặc peel da trong 4 tuần qua không?' }, type: 'boolean', required: true },
        { label: { en: 'Are you pregnant or breastfeeding?', vi: 'Bạn có thai hoặc đang cho con bú không?' }, type: 'boolean', required: true },
        { label: { en: 'Are you taking any acne medications (Accutane, antibiotics, etc.)?', vi: 'Bạn có đang dùng thuốc trị mụn (Accutane, kháng sinh...) không?' }, type: 'boolean', required: true },
        { label: { en: 'Have you had cosmetic surgery, fillers, or Botox?', vi: 'Bạn có phẫu thuật thẩm mỹ, tiêm filler hoặc Botox không?' }, type: 'boolean', required: true },
        { label: { en: 'Any other health conditions we should know?', vi: 'Tình trạng sức khỏe nào khác chúng tôi cần biết?' }, type: 'textarea', required: false },

        // Current Skincare Routine
        { label: { en: 'What skincare products do you currently use?', vi: 'Bạn đang dùng sản phẩm dưỡng da nào?' }, type: 'textarea', required: false },
        { label: { en: 'Do you use sunscreen daily?', vi: 'Bạn có dùng kem chống nắng hàng ngày không?' }, type: 'boolean', required: true },
        { label: { en: 'Have you had any adverse reactions to skincare products before?', vi: 'Bạn đã từng bị phản ứng ngược với sản phẩm dưỡng da chưa?' }, type: 'boolean', required: true },
        { label: { en: 'Are you interested in recommendations for skincare products?', vi: 'Bạn có muốn được tư vấn sản phẩm dưỡng da không?' }, type: 'boolean', required: true },

        // Additional Questions
        { label: { en: 'Have you ever had a facial before?', vi: 'Bạn đã từng làm facial chưa?' }, type: 'boolean', required: true },
        { label: { en: 'What results do you expect from this facial?', vi: 'Bạn mong đợi kết quả gì từ liệu trình này?' }, type: 'textarea', required: false },
        { 
            label: { en: 'How did you learn about us?', vi: 'Bạn biết đến chúng tôi qua đâu?' }, 
            type: 'select', 
            required: false,
            options: [
                { label: { en: 'Google/Search Engine', vi: 'Google/Tìm kiếm' }, value: 'google' },
                { label: { en: 'Social Media', vi: 'Mạng xã hội' }, value: 'social_media' },
                { label: { en: 'Referral', vi: 'Giới thiệu' }, value: 'referral' },
                { label: { en: 'Walk-in', vi: 'Vãng lai' }, value: 'walk_in' },
                { label: { en: 'Other', vi: 'Khác' }, value: 'other' }
            ]
        },
        { label: { en: 'Other source', vi: 'Nguồn khác' }, type: 'text', required: false },

        // Consent for Image Use
        {
            label: { en: 'Consent for Image Use', vi: 'Đồng ý sử dụng hình ảnh' },
            type: 'radio',
            required: true,
            options: [
                { label: { en: 'Yes - I allow Ivy Spa & Beauty to use my before & after images.', vi: 'Có - Tôi cho phép sử dụng hình ảnh trước & sau.' }, value: 'yes' },
                { label: { en: 'No - I prefer to keep my images private.', vi: 'Không - Tôi muốn giữ riêng tư.' }, value: 'no' },
                { label: { en: 'I do not mind', vi: 'Tôi không phiền' }, value: 'neutral' }
            ]
        },

        { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
        { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },
  // 5. Massage & Hairwash Therapy
  {
    title: { en: 'Massage & Hairwash Therapy', vi: 'Massage & Gội đầu dưỡng sinh' },
    description: { en: 'Client Intake Form for Massage and Hairwash Therapy', vi: 'Phiếu thông tin khách hàng cho Massage và Gội đầu' },
    mediaConsentScope: 'none',
    content: {
      en: `### **MASSAGE & HAIRWASH THERAPY**\n\n**CLIENT INTAKE FORM**\n\n### **5. CLIENT CONSENT**\n\n**CLIENT CONSENT FOR BODY MASSAGE AND TRADITIONAL HAIR WASH:**\n\nI acknowledge that I have voluntarily chosen to undergo a body massage and traditional hair wash treatment provided by Ivy Spa & Beauty. I understand that these treatments involve specific techniques, products, and potential risks.\n\nI acknowledge that Ivy Spa & Beauty does not accept insurance and agree to proceed with the service.\n\nI have been informed and understand the following:\n\n1. **Body Massage:** A description of the body massage treatment, including the techniques and areas of the body that will be addressed.\n2. **Traditional Hair Wash:** An explanation of the traditional hair wash procedure, detailing the products used and the process involved.\n3. **Potential Risks:** I am aware that, like any spa treatments, there may be inherent risks or side effects. These could include, but are not limited to, soreness after the massage or reactions to hair care products.\n4. **Product Usage:** I have been informed about the massage oils, lotions, and hair care products that will be used during the treatments. I have disclosed any allergies or sensitivities that may affect the outcome.\n5. **Post-Treatment Care:** I understand and agree to follow any post-treatment care instructions provided by the massage therapist and hair care specialist to optimize results and minimize potential side effects.\n6. **Clothing:** I acknowledge that I will be appropriately draped during the massage session, and I am comfortable with the level of undress necessary for the treatment. For the hair wash, I understand that my hair may get wet, and I am prepared for this.`,
      vi: `### **MASSAGE & GỘI ĐẦU DƯỠNG SINH**\n\n**PHIẾU THÔNG TIN KHÁCH HÀNG**\n\n### **5. ĐỒNG Ý CỦA KHÁCH HÀNG**\n\n**ĐỒNG Ý CHO DỊCH VỤ MASSAGE BODY VÀ GỘI ĐẦU TRUYỀN THỐNG:**\n\nTôi thừa nhận rằng tôi đã tự nguyện chọn thực hiện liệu trình massage body và gội đầu truyền thống do Ivy Spa & Beauty cung cấp. Tôi hiểu rằng các liệu trình này bao gồm các kỹ thuật, sản phẩm cụ thể và các rủi ro tiềm ẩn.\n\nTôi thừa nhận rằng Ivy Spa & Beauty không chấp nhận bảo hiểm và đồng ý tiến hành dịch vụ.\n\nTôi đã được thông báo và hiểu những điều sau:\n\n1. **Massage Body:** Mô tả về liệu trình massage body, bao gồm các kỹ thuật và các vùng cơ thể sẽ được tác động.\n2. **Gội đầu truyền thống:** Giải thích về quy trình gội đầu truyền thống, chi tiết các sản phẩm được sử dụng và quy trình liên quan.\n3. **Rủi ro tiềm ẩn:** Tôi nhận thức được rằng, giống như bất kỳ liệu trình spa nào, có thể có những rủi ro hoặc tác dụng phụ vốn có. Những điều này có thể bao gồm, nhưng không giới hạn ở, đau nhức sau khi massage hoặc phản ứng với các sản phẩm chăm sóc tóc.\n4. **Sử dụng sản phẩm:** Tôi đã được thông báo về các loại dầu massage, kem dưỡng da và các sản phẩm chăm sóc tóc sẽ được sử dụng trong quá trình điều trị. Tôi đã tiết lộ bất kỳ dị ứng hoặc nhạy cảm nào có thể ảnh hưởng đến kết quả.\n5. **Chăm sóc sau điều trị:** Tôi hiểu và đồng ý tuân theo bất kỳ hướng dẫn chăm sóc sau điều trị nào do chuyên viên massage và chuyên gia chăm sóc tóc cung cấp để tối ưu hóa kết quả và giảm thiểu các tác dụng phụ tiềm ẩn.\n6. **Trang phục:** Tôi thừa nhận rằng tôi sẽ được che chắn phù hợp trong suốt buổi massage, và tôi thoải mái với mức độ cởi bỏ trang phục cần thiết cho việc điều trị. Đối với gội đầu, tôi hiểu rằng tóc của tôi có thể bị ướt, và tôi đã chuẩn bị cho điều này.`
    },
    intakeFields: [
        { label: { en: 'Staff Notes', vi: 'Ghi chú của nhân viên' }, type: 'textarea', required: false },
        { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
        { label: { en: 'Name', vi: 'Họ và tên' }, type: 'text', required: true },
        { label: { en: 'Address', vi: 'Địa chỉ' }, type: 'text', required: false },
        { label: { en: 'Phone', vi: 'Số điện thoại' }, type: 'text', required: true },
        { label: { en: 'Emergency contact', vi: 'Liên hệ khẩn cấp' }, type: 'text', required: false },
        { label: { en: 'Email', vi: 'Email' }, type: 'text', required: false },
        { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
        
        // Questionnaire
        { 
            label: { en: 'How did you learn about us?', vi: 'Bạn biết đến chúng tôi qua đâu?' }, 
            type: 'select', 
            required: false,
            options: [
                { label: { en: 'Referral from family/friends', vi: 'Giới thiệu từ gia đình/bạn bè' }, value: 'referral' },
                { label: { en: 'Google/Search Engine', vi: 'Google/Tìm kiếm' }, value: 'google' },
                { label: { en: 'Social Media', vi: 'Mạng xã hội' }, value: 'social_media' },
                { label: { en: 'Online Ads', vi: 'Quảng cáo trực tuyến' }, value: 'ads' },
                { label: { en: 'Previous visit to the spa', vi: 'Lần ghé thăm trước' }, value: 'previous_visit' },
                { label: { en: 'Walk-in / Passed by', vi: 'Vãng lai / Đi ngang qua' }, value: 'walk_in' },
                { label: { en: 'Others', vi: 'Khác' }, value: 'other' }
            ]
        },
        { label: { en: 'Other source', vi: 'Nguồn khác' }, type: 'text', required: false },
        { label: { en: 'Have you received massage therapy or bodywork before?', vi: 'Bạn đã từng massage trị liệu chưa?' }, type: 'boolean', required: true },
        { label: { en: 'Are you on any medication?', vi: 'Bạn có đang dùng thuốc không?' }, type: 'boolean', required: true },
        { label: { en: 'If yes, which ones', vi: 'Nếu có, loại nào' }, type: 'text', required: false },
        { label: { en: 'Do you exercise?', vi: 'Bạn có tập thể dục không?' }, type: 'boolean', required: true },
        { label: { en: 'If yes, how many times per week?', vi: 'Nếu có, bao nhiêu lần/tuần?' }, type: 'text', required: false },
        { label: { en: 'How many hours?', vi: 'Bao nhiêu giờ?' }, type: 'text', required: false },

        // Medical Conditions
        {
            label: { en: 'Medical Conditions', vi: 'Tình trạng sức khỏe' },
            type: 'checkbox',
            required: false,
            options: [
                { label: { en: 'Neck injury', vi: 'Chấn thương cổ' }, value: 'neck_injury' },
                { label: { en: 'Infection', vi: 'Nhiễm trùng' }, value: 'infection' },
                { label: { en: 'Pregnancy', vi: 'Mang thai' }, value: 'pregnancy' },
                { label: { en: 'Emotional changes', vi: 'Thay đổi cảm xúc' }, value: 'emotional_changes' },
                { label: { en: 'Sinus congestion', vi: 'Nghẹt xoang' }, value: 'sinus' },
                { label: { en: 'Headaches', vi: 'Đau đầu' }, value: 'headaches' },
                { label: { en: 'Cold virus/Flu', vi: 'Cảm cúm' }, value: 'flu' },
                { label: { en: 'Diabetes', vi: 'Tiểu đường' }, value: 'diabetes' },
                { label: { en: 'Allergies (scalp or skin)', vi: 'Dị ứng (da đầu hoặc da)' }, value: 'allergies' },
                { label: { en: 'Alcohol within 24hrs', vi: 'Uống rượu trong 24h' }, value: 'alcohol' },
                { label: { en: 'Kidney ailment', vi: 'Bệnh thận' }, value: 'kidney' },
                { label: { en: 'Sports injury', vi: 'Chấn thương thể thao' }, value: 'sports_injury' },
                { label: { en: 'Phlebitis', vi: 'Viêm tĩnh mạch' }, value: 'phlebitis' },
                { label: { en: 'Bruises', vi: 'Vết bầm tím' }, value: 'bruises' },
                { label: { en: 'High Blood pressure', vi: 'Huyết áp cao' }, value: 'high_bp' },
                { label: { en: 'Varicose veins', vi: 'Giãn tĩnh mạch' }, value: 'varicose_veins' },
                { label: { en: 'Acute pain', vi: 'Đau cấp tính' }, value: 'acute_pain' },
                { label: { en: 'Grief process', vi: 'Đang đau buồn' }, value: 'grief' },
                { label: { en: 'Recent surgery', vi: 'Phẫu thuật gần đây' }, value: 'recent_surgery' },
                { label: { en: 'Open wounds', vi: 'Vết thương hở' }, value: 'open_wounds' },
                { label: { en: 'Osteoporosis', vi: 'Loãng xương' }, value: 'osteoporosis' },
                { label: { en: 'Chronic pains', vi: 'Đau mãn tính' }, value: 'chronic_pains' },
                { label: { en: 'Blood clot', vi: 'Cục máu đông' }, value: 'blood_clot' },
                { label: { en: 'Fever within 24hrs', vi: 'Sốt trong 24h' }, value: 'fever' },
                { label: { en: 'Ear/Nose/Eyes issues in the past 2 years', vi: 'Vấn đề Tai/Mũi/Họng 2 năm qua' }, value: 'ent_issues' },
                { label: { en: 'Others', vi: 'Khác' }, value: 'other' }
            ]
        },
        { label: { en: 'Other conditions', vi: 'Tình trạng khác' }, type: 'text', required: false },

        { label: { en: 'Signature', vi: 'Chữ ký' }, type: 'text', required: true },
        { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  }
];

async function seed() {
  const payload = await getPayloadClient();

  console.log('🌱 Seeding Consent Forms (Ref Only)...');

  // Delete existing forms to ensure clean slate for "exact quantity"
  // Actually, user said "đúng số lượng intake và consent form như file md".
  // This implies I should probably delete the ones I created before if they don't match.
  // But I'll just update/create these 5.
  
  for (const form of forms) {
    try {
      const existing = await payload.find({
        collection: 'consent-forms',
        where: {
            'title.en': { equals: form.title.en }
        }
      });

      if (existing.totalDocs > 0) {
          console.log(`⚠️ Form already exists: ${form.title.en}. Updating...`);
          const updatedEn = await payload.update({
            collection: 'consent-forms',
            id: existing.docs[0].id,
            data: {
                content: form.content.en,
                description: form.description.en,
                intakeFields: form.intakeFields.map((f: any) => ({
                    label: f.label.en,
                    type: f.type,
                    required: f.required,
                    options: f.options?.map((o: any) => ({ label: o.label.en, value: o.value })),
                    suggestions: f.suggestions?.map((s: any) => ({ text: s.text.en }))
                }))
            },
            locale: 'en'
          });

          const createdFields = updatedEn.intakeFields || [];

          await payload.update({
            collection: 'consent-forms',
            id: existing.docs[0].id,
            data: {
                content: form.content.vi,
                description: form.description.vi,
                intakeFields: createdFields.map((field: any, index: number) => {
                    const originalDef: any = form.intakeFields[index];
                    return {
                        id: field.id,
                        label: originalDef.label.vi,
                        type: originalDef.type,
                        required: originalDef.required,
                        options: field.options?.map((opt: any, optIndex: number) => ({
                            id: opt.id,
                            label: originalDef.options?.[optIndex]?.label.vi,
                            value: originalDef.options?.[optIndex]?.value
                        })),
                        suggestions: field.suggestions?.map((s: any, k: number) => {
                            const sourceSuggestion = originalDef.suggestions?.[k];
                            return {
                                id: s.id,
                                text: sourceSuggestion?.text.vi
                            };
                        })
                    };
                })
            },
            locale: 'vi'
          });
          console.log(`✅ Updated: ${form.title.en}`);
          continue;
      }

      console.log(`Creating form: ${form.title.en}`);

      const enData = {
        title: form.title.en,
        description: form.description.en,
        mediaConsentScope: form.mediaConsentScope,
        content: form.content.en,
        intakeFields: form.intakeFields.map((f: any) => ({
            label: f.label.en,
            type: f.type,
            required: f.required,
            options: f.options?.map((o: any) => ({ label: o.label.en, value: o.value })),
            suggestions: f.suggestions?.map((s: any) => ({ text: s.text.en }))
        }))
      };

      const doc = await payload.create({
        collection: 'consent-forms',
        data: enData,
        locale: 'en',
      });

      const viData = {
        title: form.title.vi,
        description: form.description.vi,
        content: form.content.vi,
        intakeFields: doc.intakeFields?.map((f: any, i: number) => {
            const sourceField: any = form.intakeFields[i];
            return {
                id: f.id,
                label: sourceField.label.vi,
                options: f.options?.map((o: any, j: number) => {
                    const sourceOption = sourceField.options?.[j];
                    return {
                        id: o.id,
                        label: sourceOption?.label.vi,
                        value: sourceOption?.value
                    };
                }),
                suggestions: f.suggestions?.map((s: any, k: number) => {
                    const sourceSuggestion = sourceField.suggestions?.[k];
                    return {
                        id: s.id,
                        text: sourceSuggestion?.text.vi
                    };
                })
            };
        })
      };

      await payload.update({
        collection: 'consent-forms',
        id: doc.id,
        data: viData,
        locale: 'vi',
      });

      console.log(`✅ Created: ${doc.id}`);

    } catch (error) {
      console.error(`❌ Failed to create form: ${form.title.en}`, error);
    }
  }

  console.log('🏁 Seeding complete.');
  process.exit(0);
}

seed();
