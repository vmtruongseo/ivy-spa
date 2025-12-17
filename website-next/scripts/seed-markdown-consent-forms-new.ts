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
  // 1. ACNE TREATMENT / CHEMICAL PEEL
  {
    title: 'Acne Treatment / Chemical Peel Consent Form',
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Acne Treatment and Chemical Peel procedures.'),
        vi: createLexicalContent('Phiếu thông tin khách hàng và cam kết cho các quy trình điều trị mụn và peel da.')
    },
    mediaConsentScope: 'internal',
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
**Điều trị mụn:** Có thể bao gồm làm sạch, tẩy tế bào chết, nặn mụn, chiếu đèn LED và serum chấm mụn để giảm mụn và viêm.
**Peel da:** Sử dụng axit tẩy tế bào chết chuyên nghiệp để cải thiện kết cấu da, trị sẹo mụn, giảm sắc tố và tăng độ rạng rỡ. Độ sâu của peel thay đổi tùy theo tình trạng da.

### LƯU Ý VỀ NẶN MỤN
Nặn mụn thủ công bao gồm việc tác động lực lên da để loại bỏ tạp chất và nhân mụn. Đỏ hoặc sưng tạm thời có thể xảy ra sau điều trị — đây là phản ứng bình thường của da. Khách hàng được khuyên tránh trang điểm, sự kiện hoặc tiếp xúc với ô nhiễm sau thủ thuật.

### RỦI RO & TÁC DỤNG PHỤ
* Đỏ, kích ứng, bong tróc hoặc lột da
* Nhạy cảm với ánh nắng mặt trời và sản phẩm dưỡng da
* Có thể thay đổi sắc tố hoặc bùng phát mụn
* Nguy cơ phản ứng dị ứng hoặc lâu lành nếu không tuân thủ chăm sóc sau điều trị

### TRÁCH NHIỆM KHÁCH HÀNG & CHĂM SÓC SAU ĐIỀU TRỊ
* Tránh tiếp xúc ánh nắng và luôn dùng kem chống nắng
* Không cạy hoặc tẩy tế bào chết vùng da điều trị
* Chỉ sử dụng sản phẩm được khuyến nghị
* Tránh đổ mồ hôi, xông hơi hoặc tắm nước nóng trong 24-48 giờ

### CAM KẾT & MIỄN TRỪ TRÁCH NHIỆM
* Tôi xác nhận tất cả thông tin cung cấp là chính xác.
* Tôi hiểu bản chất, rủi ro và kết quả mong đợi của phương pháp điều trị đã chọn.
* Tôi miễn trừ Ivy Spa & Beauty và nhân viên khỏi trách nhiệm đối với bất kỳ phản ứng hoặc kết quả nào do tình trạng không được tiết lộ hoặc không tuân thủ chăm sóc sau điều trị.
* Tôi hiểu kết quả có thể thay đổi và có thể cần nhiều liệu trình.
    `)
    },
    intakeFields: [
      { label: 'Staff Notes', type: 'textarea', required: false },
      { label: 'Record Date', type: 'date', required: true },
      {
        label: 'Treatment Type',
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Acne Treatment', value: 'acne_treatment' },
          { label: 'Chemical Peel', value: 'chemical_peel' }
        ]
      },
      { label: 'Technician', type: 'text', required: false },
      { label: 'Full Name', type: 'text', required: true },
      { label: 'Phone Number', type: 'text', required: true },
      { label: 'Email Address', type: 'text', required: true },
      { label: 'Date of Birth', type: 'date', required: true },
      { label: 'Date of Treatment', type: 'date', required: true },
      {
        label: 'Medical History (Check all that apply)',
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Used Accutane (past 6 months)', value: 'accutane' },
          { label: 'Active cold sores / herpes simplex', value: 'herpes' },
          { label: 'Broken or inflamed skin in treatment area', value: 'sensitive_skin' },
          { label: 'Allergies to skincare products / acids', value: 'allergies' },
          { label: 'Currently pregnant or breastfeeding', value: 'pregnancy' },
          { label: 'Autoimmune disease or immunosuppressants', value: 'autoimmune' },
          { label: 'History of keloid scars or poor wound healing', value: 'keloids' }
        ]
      },
      { label: 'If any are checked, please describe', type: 'textarea', required: false },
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
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 2. BOTOX & FILLER
  {
    title: { en: 'Botox & Dermal Filler Consent Form', vi: 'Biểu mẫu cam kết Botox & Filler' },
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Botox and Dermal Filler procedures.'),
        vi: createLexicalContent('Phiếu thông tin khách hàng và cam kết cho các quy trình Botox và Filler.')
    },
    mediaConsentScope: 'internal',
    content: {
        en: createLexicalContent(`
### TREATMENT DESCRIPTION
**Botox:** Works by temporarily relaxing targeted muscles to reduce fine lines and wrinkles.
**Fillers:** Add volume and contour using injectable gel (e.g., hyaluronic acid).

### PROCEDURE UNDERSTANDING & EXPECTATIONS
* Results are temporary: Botox lasts 3-4 months, fillers may last 6-12 months
* Results vary depending on age, lifestyle, metabolism, and product used
* Multiple sessions may be necessary to achieve or maintain desired outcome
* No guarantees are made regarding specific outcomes

### POSSIBLE SIDE EFFECTS & COMPLICATIONS
* Redness, swelling, or bruising at injection site
* Tenderness, itching, or small lumps
* Headache, flu-like symptoms (Botox)
* Asymmetry or over/under-correction
* Infection or delayed healing
* Allergic reaction or vascular occlusion (rare, filler only)

### BEFORE & AFTERCARE INSTRUCTIONS
**Before Treatment:**
* Avoid alcohol, aspirin, NSAIDs, fish oil, or Vitamin E for 48 hours prior
* Avoid dental procedures 2 weeks before/after filler

**After Treatment:**
* Do not touch, massage, or apply pressure to the treated area for 6-24 hours
* Avoid strenuous exercise, heat (sauna/steam), and alcohol for 24-48 hours
* Remain upright 4 hours post Botox
* Apply cold compress if needed for swelling or bruising
* Avoid facials, massage, or laser in the treated area for at least 1 week

### CONSENT & LIABILITY WAIVER
* I have read and understood the nature, benefits, risks, alternatives, and post-care requirements
* I voluntarily consent to the administration of Botulinum Toxin and/or Dermal Filler
* I understand this is a cosmetic procedure and not medically necessary
* I understand no refunds will be given for completed treatments
* I release Ivy Spa & Beauty and its staff from liability related to adverse outcomes from undisclosed conditions or failure to follow aftercare
    `),
        vi: createLexicalContent(`
### MÔ TẢ ĐIỀU TRỊ
**Botox:** Hoạt động bằng cách thư giãn tạm thời các cơ được chọn để giảm nếp nhăn và đường nhăn.
**Filler:** Thêm thể tích và đường nét bằng gel tiêm (ví dụ: axit hyaluronic).

### HIỂU BIẾT VỀ QUY TRÌNH & KỲ VỌNG
* Kết quả là tạm thời: Botox kéo dài 3-4 tháng, filler có thể kéo dài 6-12 tháng
* Kết quả thay đổi tùy theo tuổi tác, lối sống, chuyển hóa và sản phẩm được dùng
* Có thể cần nhiều liệu trình để đạt hoặc duy trì kết quả mong muốn
* Không có đảm bảo nào về kết quả cụ thể

### TÁC DỤNG PHỤ & BIẾN CHỨNG CÓ THỂ CÓ
* Đỏ, sưng hoặc bầm tím tại vị trí tiêm
* Đau nhức, ngứa hoặc cục nhỏ
* Đau đầu, triệu chứng giống cúm (Botox)
* Bất đối xứng hoặc hiệu chỉnh quá/không đủ
* Nhiễm trùng hoặc lành thương chậm
* Phản ứng dị ứng hoặc tắc mạch (hiếm gặp, chỉ filler)

### HƯỚNG DẪN TRƯỚC & SAU ĐIỀU TRỊ
**Trước điều trị:**
* Tránh rượu, aspirin, NSAIDs, dầu cá hoặc Vitamin E trong 48 giờ trước
* Tránh thủ thuật nha khoa 2 tuần trước/sau filler

**Sau điều trị:**
* Không chạm, massage hoặc tác động lực lên vùng điều trị trong 6-24 giờ
* Tránh tập thể dục mạnh, nhiệt (xông hơi/hơi nước) và rượu trong 24-48 giờ
* Giữ thẳng người 4 giờ sau Botox
* Chườm lạnh nếu cần cho sưng hoặc bầm tím
* Tránh facial, massage hoặc laser ở vùng điều trị ít nhất 1 tuần

### CAM KẾT & MIỄN TRỪ TRÁCH NHIỆM
* Tôi đã đọc và hiểu bản chất, lợi ích, rủi ro, lựa chọn thay thế và yêu cầu chăm sóc sau
* Tôi tự nguyện đồng ý tiêm Botulinum Toxin và/hoặc Dermal Filler
* Tôi hiểu đây là thủ thuật thẩm mỹ và không cần thiết về mặt y tế
* Tôi hiểu không hoàn tiền cho các liệu trình đã hoàn thành
* Tôi miễn trừ Ivy Spa & Beauty và nhân viên khỏi trách nhiệm liên quan đến kết quả bất lợi từ tình trạng không tiết lộ hoặc không tuân thủ chăm sóc sau
    `)
    },
    intakeFields: [
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Practitioner', vi: 'Bác sĩ thực hiện' }, type: 'text', required: false },
      {
        label: { en: 'Treatment Performed', vi: 'Điều trị thực hiện' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Botox / Dysport (Botulinum Toxin)', vi: 'Botox / Dysport (Botulinum Toxin)' }, value: 'botox' },
          { label: { en: 'Hyaluronic Acid Filler', vi: 'Filler Axit Hyaluronic' }, value: 'filler' }
        ]
      },
      { label: { en: 'Treatment Area(s)', vi: 'Vùng điều trị' }, type: 'text', required: false },
      { label: { en: 'Batch / Lot Number', vi: 'Số lô' }, type: 'text', required: false },
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email Address', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Date of Treatment', vi: 'Ngày điều trị' }, type: 'date', required: true },
      {
        label: { en: 'Medical History (Check all that apply)', vi: 'Tiền sử bệnh lý' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Pregnant or breastfeeding', vi: 'Đang thai hoặc cho con bú' }, value: 'pregnancy' },
          { label: { en: 'History of severe allergies or anaphylaxis', vi: 'Tiền sử dị ứng nặng hoặc sốc phản vệ' }, value: 'allergies' },
          { label: { en: 'Allergies to lidocaine, botulinum toxin, or dermal fillers', vi: 'Dị ứng lidocaine, botulinum toxin hoặc filler' }, value: 'drug_allergies' },
          { label: { en: 'Neuromuscular disorders (myasthenia gravis, ALS)', vi: 'Rối loạn thần kinh-cơ (myasthenia gravis, ALS)' }, value: 'neuromuscular' },
          { label: { en: 'Autoimmune diseases or immunosuppressive therapy', vi: 'Bệnh tự miễn hoặc liệu pháp ức chế miễn dịch' }, value: 'autoimmune' },
          { label: { en: 'Blood-thinning medications or bleeding disorders', vi: 'Thuốc làm loãng máu hoặc rối loạn chảy máu' }, value: 'blood_thinners' },
          { label: { en: 'History of cold sores (herpes simplex)', vi: 'Tiền sử mụn rộp (herpes simplex)' }, value: 'herpes' },
          { label: { en: 'Facial surgery, trauma, or implants', vi: 'Phẫu thuật mặt, chấn thương hoặc cấy ghép' }, value: 'facial_surgery' },
          { label: { en: 'Dental procedures within 2 weeks', vi: 'Thủ thuật nha khoa trong 2 tuần' }, value: 'dental' },
          { label: { en: 'Skin infections, rashes, or acne in treatment area', vi: 'Nhiễm trùng da, phát ban hoặc mụn vùng điều trị' }, value: 'skin_infections' },
          { label: { en: 'Previous Botox/Filler complications', vi: 'Biến chứng Botox/Filler trước đây' }, value: 'previous_complications' }
        ]
      },
      { label: { en: 'If any checked, please explain', vi: 'Nếu có, vui lòng giải thích' }, type: 'textarea', required: false },
      {
        label: { en: 'Photo/Media Consent', vi: 'Đồng ý sử dụng hình ảnh' },
        type: 'checkbox',
        required: true,
        options: [
            { label: { en: 'Internal medical records only', vi: 'Chỉ lưu hành nội bộ' }, value: 'internal' },
            { label: { en: 'Marketing and educational purposes', vi: 'Marketing và giáo dục' }, value: 'marketing' },
            { label: { en: 'I do NOT consent', vi: 'Không đồng ý' }, value: 'no_consent' }
        ]
      },
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 3. CO2 FRACTIONAL LASER
  {
    title: { en: 'CO2 Fractional Laser Consent Form', vi: 'Biểu mẫu cam kết Laser CO2 Fractional' },
    description: {
        en: createLexicalContent('Client Intake & Consent Form for CO2 Fractional Laser treatment.'),
        vi: createLexicalContent('Phiếu thông tin khách hàng và cam kết cho điều trị Laser CO2 Fractional.')
    },
    mediaConsentScope: 'internal',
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
Tôi, người ký tên dưới đây, hiểu rằng tôi đang thực hiện điều trị Laser CO2 Fractional để cải thiện kết cấu da, giảm sẹo mụn, nếp nhăn và sắc tố. Thủ thuật này đưa các cột năng lượng laser vi điểm vào da để kích thích sản sinh collagen và tái tạo da. Có thể cần nhiều liệu trình để đạt kết quả tối ưu.

### RỦI RO & TÁC DỤNG PHỤ
Tôi hiểu rằng mặc dù điều trị Laser CO2 Fractional nói chung là an toàn, các tác dụng phụ có thể bao gồm:
* Đỏ, sưng hoặc khó chịu
* Bong tróc, khô hoặc đóng vảy trong quá trình lành thương
* Tăng sắc tố hoặc giảm sắc tố
* Nguy cơ nhiễm trùng hoặc để lại sẹo (hiếm gặp)
* Bùng phát mụn rộp nếu có cơ địa

### TRÁCH NHIỆM KHÁCH HÀNG & CHĂM SÓC SAU ĐIỀU TRỊ
Tôi đồng ý tuân thủ mọi hướng dẫn sau điều trị:
* Tránh tiếp xúc ánh nắng và bôi kem chống nắng SPF 30+ sau khi lành
* Chỉ sử dụng các sản phẩm dưỡng da dịu nhẹ được khuyến nghị
* Giữ vùng da sạch sẽ và đủ ẩm
* Không cạy, bóc hoặc gãi da
Tôi hiểu rằng thời gian nghỉ dưỡng có thể thay đổi từ 3-10 ngày tùy thuộc vào độ sâu điều trị.

### CAM KẾT & MIỄN TRỪ TRÁCH NHIỆM
* Tôi xác nhận mọi thông tin cung cấp là chính xác.
* Tôi hiểu bản chất, rủi ro và các lựa chọn thay thế của phương pháp điều trị này.
* Tôi miễn trừ Ivy Spa & Beauty và nhân viên khỏi trách nhiệm đối với bất kỳ kết quả bất lợi nào nếu không tuân thủ chăm sóc sau điều trị hoặc không tiết lộ tình trạng sức khỏe.
* Tôi hiểu không có đảm bảo nào về kết quả.
    `)
    },
    intakeFields: [
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email Address', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Date of Treatment', vi: 'Ngày điều trị' }, type: 'date', required: true },
      {
        label: { en: 'Medical History (Check all that apply)', vi: 'Tiền sử bệnh lý' },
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
        type: 'checkbox',
        required: true,
        options: [
            { label: { en: 'Internal records only', vi: 'Chỉ lưu hành nội bộ' }, value: 'internal' },
            { label: { en: 'Marketing and educational purposes', vi: 'Marketing và giáo dục' }, value: 'marketing' },
            { label: { en: 'I do NOT consent', vi: 'Không đồng ý' }, value: 'no_consent' }
        ]
      },
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 4. FACIAL TREATMENT
  {
    title: { en: 'Facial Treatment Consent Form', vi: 'Biểu mẫu cam kết Điều trị Da mặt' },
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Facial Treatment procedures.'),
        vi: createLexicalContent('Phiếu thông tin khách hàng và cam kết cho các quy trình điều trị da mặt.')
    },
    mediaConsentScope: 'internal',
    content: {
        en: createLexicalContent(`
### TREATMENT DESCRIPTION
I understand that I am undergoing a facial treatment to address my skin concerns and improve skin health. This may include cleansing, exfoliation, extraction, masks, and specialized treatments based on my skin type and goals.

### TREATMENT GOALS
Common skin concerns that can be addressed include acne, pigmentation, wrinkles, oily skin, and anti-aging. Results vary based on individual skin condition and treatment plan.

### RISKS & SIDE EFFECTS
I understand that facial treatments are generally safe but may include temporary side effects such as:
* Mild redness or irritation
* Dryness or peeling
* Temporary breakouts
* Sensitivity to products

### CLIENT RESPONSIBILITIES
* Disclose all medical history and current medications
* Follow pre and post-treatment instructions
* Inform staff of any allergies or sensitivities
* Maintain realistic expectations about results

### CONSENT & RELEASE
* I confirm all information provided is accurate and complete.
* I understand the nature of facial treatments and potential outcomes.
* I release IVY Beauty & Spa from liability for expected treatment responses.
* I understand no guarantees are made regarding results.
    `),
        vi: createLexicalContent(`
### MÔ TẢ ĐIỀU TRỊ
Tôi hiểu rằng tôi đang thực hiện điều trị da mặt để giải quyết các vấn đề về da và cải thiện sức khỏe làn da. Điều này có thể bao gồm làm sạch, tẩy tế bào chết, chiết tẩy, đắp mặt và các phương pháp điều trị chuyên biệt dựa trên loại da và mục tiêu của tôi.

### MỤC TIÊU ĐIỀU TRỊ
Các vấn đề về da phổ biến có thể được giải quyết bao gồm mụn, sắc tố, nếp nhăn, da dầu và chống lão hóa. Kết quả thay đổi dựa trên tình trạng da cá nhân và kế hoạch điều trị.

### RỦI RO & TÁC DỤNG PHỤ
Tôi hiểu rằng các phương pháp điều trị da mặt nói chung là an toàn nhưng có thể bao gồm các tác dụng phụ tạm thời như:
* Đỏ nhẹ hoặc kích ứng
* Khô hoặc bong tróc
* Mụn tạm thời
* Nhạy cảm với sản phẩm

### TRÁCH NHIỆM KHÁCH HÀNG
* Tiết lộ tất cả tiền sử bệnh lý và thuốc đang dùng
* Tuân thủ hướng dẫn trước và sau điều trị
* Thông báo cho nhân viên về bất kỳ dị ứng hoặc nhạy cảm nào
* Duy trì kỳ vọng thực tế về kết quả

### CAM KẾT & MIỄN TRỪ TRÁCH NHIỆM
* Tôi xác nhận mọi thông tin cung cấp là chính xác và đầy đủ.
* Tôi hiểu bản chất của các phương pháp điều trị da mặt và kết quả tiềm năng.
* Tôi miễn trừ IVY Beauty & Spa khỏi trách nhiệm đối với các phản ứng điều trị mong đợi.
* Tôi hiểu không có đảm bảo nào về kết quả.
    `)
    },
    intakeFields: [
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email Address', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Date of Treatment', vi: 'Ngày điều trị' }, type: 'date', required: true },
      {
        label: { en: 'Treatment Goals (Check all that apply)', vi: 'Mục tiêu điều trị' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Acne / Acne Scars', vi: 'Mụn / Sẹo mụn' }, value: 'acne_scars' },
          { label: { en: 'Pigmentation / Melasma', vi: 'Sắc tố / Melasma' }, value: 'pigmentation' },
          { label: { en: 'Rosacea / Redness', vi: 'Rosacea / Đỏ da' }, value: 'rosacea' },
          { label: { en: 'Wrinkles / Fine Lines', vi: 'Nếp nhăn / Đường nhăn nhỏ' }, value: 'wrinkles' },
          { label: { en: 'Anti-Aging / Skin Lifting', vi: 'Chống lão hóa / Căng da' }, value: 'anti_aging' },
          { label: { en: 'Oily Skin / Large Pores', vi: 'Da dầu / Lỗ chân lông to' }, value: 'oily_skin' },
          { label: { en: 'Scalp / Hair Loss', vi: 'Da đầu / Rụng tóc' }, value: 'scalp' }
        ]
      },
      { label: { en: 'Other treatment goals', vi: 'Mục tiêu điều trị khác' }, type: 'textarea', required: false },
      { label: { en: 'Do you have allergies?', vi: 'Bạn có dị ứng không?' }, type: 'radio', required: true, options: [
        { label: { en: 'No', vi: 'Không' }, value: 'no' },
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' }
      ]},
      { label: { en: 'If yes, specify allergies', vi: 'Nếu có, vui lòng chỉ rõ' }, type: 'textarea', required: false },
      {
        label: { en: 'Previous reactions to', vi: 'Phản ứng trước đây với' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Food', vi: 'Thực phẩm' }, value: 'food' },
          { label: { en: 'Latex', vi: 'Latex' }, value: 'latex' },
          { label: { en: 'Aloe Vera', vi: 'Aloe Vera' }, value: 'aloe' },
          { label: { en: 'Aspirin', vi: 'Aspirin' }, value: 'aspirin' },
          { label: { en: 'Hydrocortisone', vi: 'Hydrocortisone' }, value: 'hydrocortisone' }
        ]
      },
      { label: { en: 'Other reactions', vi: 'Phản ứng khác' }, type: 'textarea', required: false },
      { label: { en: 'Do you have sensitive skin?', vi: 'Bạn có làn da nhạy cảm không?' }, type: 'radio', required: true, options: [
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
        { label: { en: 'No', vi: 'Không' }, value: 'no' }
      ]},
      { label: { en: 'Current skin conditions (e.g. acne, eczema)', vi: 'Tình trạng da hiện tại (vd: mụn, eczema)' }, type: 'textarea', required: false },
      {
        label: { en: 'Currently using skincare with', vi: 'Hiện đang dùng sản phẩm chăm sóc da có chứa' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Retinol', vi: 'Retinol' }, value: 'retinol' },
          { label: { en: 'Tretinoin', vi: 'Tretinoin' }, value: 'tretinoin' },
          { label: { en: 'AHA/BHA', vi: 'AHA/BHA' }, value: 'aha_bha' },
          { label: { en: 'Benzoyl Peroxide', vi: 'Benzoyl Peroxide' }, value: 'benzoyl' },
          { label: { en: 'None', vi: 'Không' }, value: 'none' }
        ]
      },
      {
        label: { en: 'Recent treatments in last 4 weeks', vi: 'Điều trị gần đây trong 4 tuần qua' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Microneedling', vi: 'Microneedling' }, value: 'microneedling' },
          { label: { en: 'Laser', vi: 'Laser' }, value: 'laser' },
          { label: { en: 'IPL', vi: 'IPL' }, value: 'ipl' },
          { label: { en: 'Chemical Peel', vi: 'Chemical Peel' }, value: 'chemical_peel' },
          { label: { en: 'None', vi: 'Không' }, value: 'none' }
        ]
      },
      {
        label: { en: 'Medications currently taking', vi: 'Thuốc đang dùng' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Accutane', vi: 'Accutane' }, value: 'accutane' },
          { label: { en: 'Antibiotics', vi: 'Kháng sinh' }, value: 'antibiotics' },
          { label: { en: 'Hormonal/Birth Control', vi: 'Hormone/Kinh nguyệt' }, value: 'hormonal' },
          { label: { en: 'Blood Thinners/Aspirin', vi: 'Thuốc loãng máu/Aspirin' }, value: 'blood_thinners' },
          { label: { en: 'Antidepressants/Mood Regulators', vi: 'Thuốc chống trầm cảm' }, value: 'antidepressants' }
        ]
      },
      { label: { en: 'Other medications', vi: 'Thuốc khác' }, type: 'textarea', required: false },
      { label: { en: 'Ever used Accutane?', vi: 'Đã từng dùng Accutane?' }, type: 'radio', required: true, options: [
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
        { label: { en: 'No', vi: 'Không' }, value: 'no' }
      ]},
      { label: { en: 'Cosmetic procedures (Botox, filler, surgery)?', vi: 'Thủ thuật thẩm mỹ (Botox, filler, phẫu thuật)?' }, type: 'radio', required: true, options: [
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
        { label: { en: 'No', vi: 'Không' }, value: 'no' }
      ]},
      { label: { en: 'If yes, date of last procedure', vi: 'Nếu có, ngày thủ thuật cuối cùng' }, type: 'date', required: false },
      { label: { en: 'Recent tanning or sun exposure?', vi: 'Nhuộm da hoặc tiếp xúc ánh nắng gần đây?' }, type: 'radio', required: true, options: [
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
        { label: { en: 'No', vi: 'Không' }, value: 'no' }
      ]},
      { label: { en: 'Used self-tanner recently?', vi: 'Đã dùng tự nhuộm da gần đây?' }, type: 'radio', required: true, options: [
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
        { label: { en: 'No', vi: 'Không' }, value: 'no' }
      ]},
      { label: { en: 'If yes, type of self-tanner', vi: 'Nếu có, loại tự nhuộm da' }, type: 'text', required: false },
      { label: { en: 'Other health conditions to disclose', vi: 'Các tình trạng sức khỏe khác cần tiết lộ' }, type: 'textarea', required: false },
      { label: { en: 'Are you pregnant, breastfeeding, or trying to conceive?', vi: 'Bạn có đang mang thai, cho con bú hoặc đang cố gắng thụ thai?' }, type: 'radio', required: true, options: [
        { label: { en: 'Pregnant', vi: 'Mang thai' }, value: 'pregnant' },
        { label: { en: 'Breastfeeding', vi: 'Cho con bú' }, value: 'breastfeeding' },
        { label: { en: 'Trying to conceive', vi: 'Đang cố gắng thụ thai' }, value: 'trying' },
        { label: { en: 'None', vi: 'Không' }, value: 'none' }
      ]},
      { label: { en: 'If pregnant, how many weeks?', vi: 'Nếu mang thai, bao nhiêu tuần?' }, type: 'text', required: false },
      { label: { en: 'What skincare products are you using?', vi: 'Bạn đang dùng sản phẩm chăm sóc da nào?' }, type: 'textarea', required: false },
      { label: { en: 'Do you use sunscreen daily?', vi: 'Bạn có dùng kem chống nắng hàng ngày?' }, type: 'radio', required: true, options: [
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
        { label: { en: 'No', vi: 'Không' }, value: 'no' }
      ]},
      { label: { en: 'Ever had a reaction to skincare products?', vi: 'Đã từng phản ứng với sản phẩm chăm sóc da?' }, type: 'radio', required: true, options: [
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
        { label: { en: 'No', vi: 'Không' }, value: 'no' }
      ]},
      { label: { en: 'Interested in skincare recommendations?', vi: 'Quan tâm đến khuyến nghị chăm sóc da?' }, type: 'radio', required: true, options: [
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
        { label: { en: 'No', vi: 'Không' }, value: 'no' }
      ]},
      { label: { en: 'Would you prefer your aesthetician wear a mask during treatment?', vi: 'Bạn có muốn kỹ thuật viên đeo khẩu trang trong quá trình điều trị?' }, type: 'radio', required: true, options: [
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
        { label: { en: 'No', vi: 'Không' }, value: 'no' }
      ]},
      {
        label: { en: 'How did you hear about us?', vi: 'Bạn biết đến chúng tôi qua đâu?' },
        type: 'radio',
        required: true,
        options: [
          { label: { en: 'Social Media (Instagram, TikTok, Facebook)', vi: 'Mạng xã hội (Instagram, TikTok, Facebook)' }, value: 'social_media' },
          { label: { en: 'Google/Search Engine', vi: 'Google/Công cụ tìm kiếm' }, value: 'google' },
          { label: { en: 'Online Ads', vi: 'Quảng cáo trực tuyến' }, value: 'ads' },
          { label: { en: 'Referral from friend/client', vi: 'Giới thiệu từ bạn bè/khách hàng' }, value: 'referral' },
          { label: { en: 'Walk-in/Other', vi: 'Đến trực tiếp/Khác' }, value: 'walk_in' }
        ]
      },
      { label: { en: 'If referral, friend/client name', vi: 'Nếu giới thiệu, tên bạn bè/khách hàng' }, type: 'text', required: false },
      {
        label: { en: 'Photo/Media Consent', vi: 'Đồng ý sử dụng hình ảnh' },
        type: 'radio',
        required: true,
        options: [
            { label: { en: 'Yes – I allow IVY Beauty & Spa to use my before & after images for marketing/education', vi: 'Có – Tôi cho phép IVY Beauty & Spa sử dụng hình ảnh trước và sau của tôi cho marketing/giáo dục' }, value: 'yes' },
            { label: { en: 'No – I do not consent to any image usage', vi: 'Không – Tôi không đồng ý sử dụng hình ảnh' }, value: 'no' },
            { label: { en: 'I trust IVY Beauty & Spa to use my images appropriately and respectfully', vi: 'Tôi tin tưởng IVY Beauty & Spa sử dụng hình ảnh của tôi một cách phù hợp và tôn trọng' }, value: 'trust' }
        ]
      },
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 5. BODY MASSAGE & HEAD SPA
  {
    title: { en: 'Body Massage & Head Spa Consent Form', vi: 'Biểu mẫu cam kết Massage Cơ thể & Spa Đầu' },
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Body Massage and Traditional Head Spa procedures.'),
        vi: createLexicalContent('Phiếu thông tin khách hàng và cam kết cho các quy trình massage cơ thể và spa đầu truyền thống.')
    },
    mediaConsentScope: 'none',
    content: {
        en: createLexicalContent(`
### TREATMENT DESCRIPTION
I understand that I am undergoing body massage and/or traditional head spa treatments. These services involve professional therapeutic touch, use of spa-grade products, water (for head spa), and manual techniques to promote relaxation and wellness.

### TREATMENT TYPES
* Body Massage: Therapeutic massage techniques for relaxation and muscle tension relief
* Head Spa: Traditional head massage with water, oils, and manual techniques
* Both services can be combined for complete wellness experience

### RISKS & SIDE EFFECTS
I understand that these treatments are generally safe but may include temporary side effects such as:
* Mild soreness or sensitivity post-treatment
* Temporary fatigue or drowsiness
* Water in ears (head spa) - will be cleared by therapist
* Allergic reactions to products (rare)

### CLIENT RESPONSIBILITIES
* Disclose all relevant health information and allergies
* Inform therapist of any discomfort during treatment
* Follow aftercare advice provided
* Understand that draping will be used for privacy and comfort

### CONSENT & RELEASE
* I confirm all information provided is accurate and complete.
* I understand the nature of massage and head spa services.
* I consent to necessary physical contact in a professional manner.
* I release IVY Beauty & Spa from liability for expected treatment responses.
* I understand no medical claims are made regarding these wellness services.
    `),
        vi: createLexicalContent(`
### MÔ TẢ ĐIỀU TRỊ
Tôi hiểu rằng tôi đang thực hiện các phương pháp massage cơ thể và/hoặc spa đầu truyền thống. Các dịch vụ này bao gồm chạm chữa trị chuyên nghiệp, sử dụng sản phẩm cấp spa, nước (cho spa đầu) và kỹ thuật thủ công để thúc đẩy sự thư giãn và sức khỏe.

### LOẠI ĐIỀU TRỊ
* Massage Cơ thể: Kỹ thuật massage chữa trị để thư giãn và giảm căng cơ
* Spa Đầu: Massage đầu truyền thống với nước, dầu và kỹ thuật thủ công
* Cả hai dịch vụ có thể kết hợp để có trải nghiệm wellness hoàn chỉnh

### RỦI RO & TÁC DỤNG PHỤ
Tôi hiểu rằng các phương pháp điều trị này nói chung là an toàn nhưng có thể bao gồm các tác dụng phụ tạm thời như:
* Đau nhẹ hoặc nhạy cảm sau điều trị
* Mệt mỏi hoặc buồn ngủ tạm thời
* Nước vào tai (spa đầu) - sẽ được làm sạch bởi kỹ thuật viên
* Phản ứng dị ứng với sản phẩm (hiếm gặp)

### TRÁCH NHIỆM KHÁCH HÀNG
* Tiết lộ tất cả thông tin sức khỏe liên quan và dị ứng
* Thông báo cho kỹ thuật viên về bất kỳ khó chịu nào trong quá trình điều trị
* Tuân thủ lời khuyên chăm sóc sau điều trị
* Hiểu rằng khăn che sẽ được sử dụng để đảm bảo quyền riêng tư và thoải mái

### CAM KẾT & MIỄN TRỪ TRÁCH NHIỆM
* Tôi xác nhận mọi thông tin cung cấp là chính xác và đầy đủ.
* Tôi hiểu bản chất của các dịch vụ massage và spa đầu.
* Tôi đồng ý với việc chạm cần thiết một cách chuyên nghiệp.
* Tôi miễn trừ IVY Beauty & Spa khỏi trách nhiệm đối với các phản ứng điều trị mong đợi.
* Tôi hiểu không có tuyên bố y tế nào về các dịch vụ wellness này.
    `)
    },
    intakeFields: [
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
      {
        label: { en: 'Treatment Type', vi: 'Loại điều trị' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Body Massage', vi: 'Massage cơ thể' }, value: 'body_massage' },
          { label: { en: 'Head Spa', vi: 'Spa đầu' }, value: 'head_spa' },
          { label: { en: 'Both', vi: 'Cả hai' }, value: 'both' }
        ]
      },
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email Address', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Emergency Contact Name', vi: 'Tên liên hệ khẩn cấp' }, type: 'text', required: true },
      { label: { en: 'Emergency Contact Phone', vi: 'Số điện thoại liên hệ khẩn cấp' }, type: 'text', required: true },
      { label: { en: 'Date of Treatment', vi: 'Ngày điều trị' }, type: 'date', required: true },
      {
        label: { en: 'How did you hear about us?', vi: 'Bạn biết đến chúng tôi qua đâu?' },
        type: 'radio',
        required: true,
        options: [
          { label: { en: 'Referral from family/friends', vi: 'Giới thiệu từ gia đình/bạn bè' }, value: 'referral' },
          { label: { en: 'Google/Search Engine', vi: 'Google/Công cụ tìm kiếm' }, value: 'google' },
          { label: { en: 'Social Media (Facebook, Instagram, TikTok)', vi: 'Mạng xã hội (Facebook, Instagram, TikTok)' }, value: 'social_media' },
          { label: { en: 'Online Ads', vi: 'Quảng cáo trực tuyến' }, value: 'ads' },
          { label: { en: 'Walk-in/Passed by', vi: 'Đến trực tiếp/Đi ngang qua' }, value: 'walk_in' },
          { label: { en: 'Previous visit', vi: 'Lần thăm trước' }, value: 'previous' },
          { label: { en: 'Other', vi: 'Khác' }, value: 'other' }
        ]
      },
      { label: { en: 'If other, please specify', vi: 'Nếu khác, vui lòng chỉ rõ' }, type: 'text', required: false },
      { label: { en: 'Have you received massage therapy or head spa before?', vi: 'Bạn đã từng nhận massage hoặc spa đầu chưa?' }, type: 'radio', required: true, options: [
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
        { label: { en: 'No', vi: 'Không' }, value: 'no' }
      ]},
      { label: { en: 'Are you currently taking any medication?', vi: 'Bạn hiện đang dùng thuốc nào không?' }, type: 'radio', required: true, options: [
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
        { label: { en: 'No', vi: 'Không' }, value: 'no' }
      ]},
      { label: { en: 'If yes, please list medications', vi: 'Nếu có, vui lòng liệt kê thuốc' }, type: 'textarea', required: false },
      { label: { en: 'Do you exercise regularly?', vi: 'Bạn có tập thể dục thường xuyên không?' }, type: 'radio', required: true, options: [
        { label: { en: 'Yes', vi: 'Có' }, value: 'yes' },
        { label: { en: 'No', vi: 'Không' }, value: 'no' }
      ]},
      { label: { en: 'If yes, how many times per week and hours per session?', vi: 'Nếu có, bao nhiêu lần/tuần và bao nhiêu giờ/lần?' }, type: 'text', required: false },
      {
        label: { en: 'Health Conditions (Check all that apply)', vi: 'Tình trạng sức khỏe' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Neck injury', vi: 'Chấn thương cổ' }, value: 'neck_injury' },
          { label: { en: 'Varicose veins', vi: 'Giãn tĩnh mạch' }, value: 'varicose_veins' },
          { label: { en: 'Pregnancy', vi: 'Mang thai' }, value: 'pregnancy' },
          { label: { en: 'Sinus congestion', vi: 'Nghẹt xoang' }, value: 'sinus' },
          { label: { en: 'Headaches', vi: 'Đau đầu' }, value: 'headaches' },
          { label: { en: 'Emotional stress/grief', vi: 'Căng thẳng cảm xúc/nỗi buồn' }, value: 'stress' },
          { label: { en: 'Diabetes', vi: 'Tiểu đường' }, value: 'diabetes' },
          { label: { en: 'Blood clots/Phlebitis', vi: 'Máu đông/Viêm tĩnh mạch' }, value: 'blood_clots' },
          { label: { en: 'Recent surgery', vi: 'Phẫu thuật gần đây' }, value: 'surgery' },
          { label: { en: 'High/Low blood pressure', vi: 'Huyết áp cao/thấp' }, value: 'blood_pressure' },
          { label: { en: 'Skin allergies/Sensitivities', vi: 'Dị ứng da/Nhạy cảm' }, value: 'skin_allergies' },
          { label: { en: 'Cold/Flu within 24hrs', vi: 'Cảm cúm trong 24 giờ' }, value: 'cold_flu' },
          { label: { en: 'Alcohol within 24hrs', vi: 'Uống rượu trong 24 giờ' }, value: 'alcohol' },
          { label: { en: 'Infection/Fever', vi: 'Nhiễm trùng/Sốt' }, value: 'infection' },
          { label: { en: 'Osteoporosis', vi: 'Loãng xương' }, value: 'osteoporosis' },
          { label: { en: 'Chronic pain/Sports injury', vi: 'Đau mãn tính/Chấn thương thể thao' }, value: 'chronic_pain' },
          { label: { en: 'Open wounds/Bruising', vi: 'Vết thương hở/Bầm tím' }, value: 'wounds' },
          { label: { en: 'Ear/Nose/Eye issues (past 2 years)', vi: 'Vấn đề tai/mũi/mắt (2 năm qua)' }, value: 'ear_nose_eye' }
        ]
      },
      { label: { en: 'Other health conditions', vi: 'Tình trạng sức khỏe khác' }, type: 'textarea', required: false },
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 6. HAIR REMOVAL
  {
    title: { en: 'Hair Removal Consent Form', vi: 'Biểu mẫu cam kết Triệt lông' },
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Hair Removal treatments including Laser, Waxing, Sugaring, and Threading.'),
        vi: createLexicalContent('Phiếu thông tin khách hàng và cam kết cho các phương pháp triệt lông bao gồm Laser, Waxing, Sugaring và Threading.')
    },
    mediaConsentScope: 'internal',
    content: {
        en: createLexicalContent(`
### TREATMENT DESCRIPTION
I understand that I am undergoing hair removal treatment using one or more methods including laser (IPL/Diode), waxing, sugaring, or threading. These procedures target hair follicles to reduce or eliminate unwanted hair growth.

### TREATMENT METHODS
* Laser/IPL: Uses light energy to target hair follicles
* Waxing: Removes hair from the root using wax
* Sugaring: Natural hair removal using sugar-based paste
* Threading: Removes hair using twisted thread

### RISKS & SIDE EFFECTS
I understand that hair removal treatments may include temporary side effects such as:
* Redness, sensitivity, or mild swelling
* Itching, tingling, or irritation
* Skin darkening/lightening (hyper/hypopigmentation)
* Folliculitis (inflammation of hair follicles)
* Burns, blistering, or scarring (rare with laser)
* Ingrown hairs or delayed hair regrowth

### BEFORE TREATMENT REQUIREMENTS
* Shave area 24 hours before laser treatment
* Avoid waxing/tweezing for 2-4 weeks before laser
* No sun exposure, tanning, or peels for 7 days prior
* Skin must be clean, dry, and free from lotions

### AFTERCARE INSTRUCTIONS
* Avoid heat (sauna, hot showers, exercise) for 24-48 hours
* Apply SPF 30+ to treated areas daily
* Do not pick, scrub, or exfoliate treated area
* Avoid waxing/tweezing between laser sessions
* Contact spa for any prolonged reactions

### CONSENT & RELEASE
* I confirm all information provided is accurate and complete.
* I understand the procedure, risks, and aftercare requirements.
* I acknowledge results vary and multiple sessions may be needed.
* I release IVY Beauty & Spa from liability for undisclosed conditions or failure to follow aftercare.
* I understand this is cosmetic and not medical treatment.
* I understand no refunds for completed treatments.
    `),
        vi: createLexicalContent(`
### MÔ TẢ ĐIỀU TRỊ
Tôi hiểu rằng tôi đang thực hiện phương pháp triệt lông sử dụng một hoặc nhiều phương pháp bao gồm laser (IPL/Diode), waxing, sugaring hoặc threading. Các thủ thuật này nhắm vào nang tóc để giảm hoặc loại bỏ sự mọc tóc không mong muốn.

### PHƯƠNG PHÁP ĐIỀU TRỊ
* Laser/IPL: Sử dụng năng lượng ánh sáng để nhắm vào nang tóc
* Waxing: Loại bỏ tóc từ gốc bằng sáp
* Sugaring: Triệt lông tự nhiên bằng hỗn hợp đường
* Threading: Loại bỏ tóc bằng chỉ xoắn

### RỦI RO & TÁC DỤNG PHỤ
Tôi hiểu rằng các phương pháp triệt lông có thể bao gồm các tác dụng phụ tạm thời như:
* Đỏ, nhạy cảm hoặc sưng nhẹ
* Ngứa, châm chích hoặc kích ứng
* Da tối/sáng hơn (tăng/giảm sắc tố)
* Viêm nang tóc
* Bỏng, phỏng hoặc sẹo (hiếm với laser)
* Tóc mọc ngược hoặc chậm mọc tóc

### YÊU CẦU TRƯỚC ĐIỀU TRỊ
* Cạo vùng điều trị 24 giờ trước laser
* Tránh waxing/tweezing 2-4 tuần trước laser
* Không tiếp xúc nắng, nhuộm da hoặc peels 7 ngày trước
* Da phải sạch, khô và không có lotion

### HƯỚNG DẪN CHĂM SÓC SAU ĐIỀU TRỊ
* Tránh nhiệt (sauna, tắm nước nóng, tập thể dục) 24-48 giờ
* Bôi kem chống nắng SPF 30+ hàng ngày lên vùng điều trị
* Không cạy, chà xát hoặc tẩy tế bào vùng điều trị
* Tránh waxing/tweezing giữa các buổi laser
* Liên hệ spa nếu có phản ứng kéo dài

### CAM KẾT & MIỄN TRỪ TRÁCH NHIỆM
* Tôi xác nhận mọi thông tin cung cấp là chính xác và đầy đủ.
* Tôi hiểu thủ thuật, rủi ro và yêu cầu chăm sóc sau.
* Tôi thừa nhận kết quả thay đổi và có thể cần nhiều buổi.
* Tôi miễn trừ IVY Beauty & Spa khỏi trách nhiệm đối với tình trạng không tiết lộ hoặc không tuân thủ chăm sóc sau.
* Tôi hiểu đây là thẩm mỹ chứ không phải điều trị y tế.
* Tôi hiểu không hoàn tiền cho các điều trị đã hoàn thành.
    `)
    },
    intakeFields: [
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      {
        label: { en: 'Treatment Method', vi: 'Phương pháp điều trị' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Laser (IPL/Diode)', vi: 'Laser (IPL/Diode)' }, value: 'laser' },
          { label: { en: 'Waxing', vi: 'Waxing' }, value: 'waxing' },
          { label: { en: 'Sugaring', vi: 'Sugaring' }, value: 'sugaring' },
          { label: { en: 'Threading', vi: 'Threading' }, value: 'threading' }
        ]
      },
      { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
      { label: { en: 'Treatment Area(s)', vi: 'Vùng điều trị' }, type: 'text', required: true },
      {
        label: { en: 'Skin Type (Fitzpatrick Scale)', vi: 'Loại da (Thang Fitzpatrick)' },
        type: 'radio',
        required: true,
        options: [
          { label: { en: 'I (Very fair)', vi: 'I (Rất sáng)' }, value: 'I' },
          { label: { en: 'II (Fair)', vi: 'II (Sáng)' }, value: 'II' },
          { label: { en: 'III (Medium)', vi: 'III (Trung bình)' }, value: 'III' },
          { label: { en: 'IV (Olive)', vi: 'IV (Ô liu)' }, value: 'IV' },
          { label: { en: 'V (Brown)', vi: 'V (Nâu)' }, value: 'V' },
          { label: { en: 'VI (Dark)', vi: 'VI (Tối)' }, value: 'VI' }
        ]
      },
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email Address', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Date of Treatment', vi: 'Ngày điều trị' }, type: 'date', required: true },
      {
        label: { en: 'Medical History (Check all that apply)', vi: 'Tiền sử bệnh lý' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Pregnant or breastfeeding', vi: 'Mang thai hoặc cho con bú' }, value: 'pregnancy' },
          { label: { en: 'Currently taking antibiotics or hormonal medications', vi: 'Hiện đang dùng kháng sinh hoặc thuốc hormone' }, value: 'antibiotics_hormonal' },
          { label: { en: 'History of keloid or hypertrophic scarring', vi: 'Tiền sử sẹo lồi hoặc sẹo phì đại' }, value: 'keloids' },
          { label: { en: 'Use of Accutane in the last 6 months', vi: 'Dùng Accutane trong 6 tháng qua' }, value: 'accutane' },
          { label: { en: 'Skin conditions (eczema, psoriasis, active acne, herpes)', vi: 'Tình trạng da (eczema, psoriasis, mụn hoạt động, herpes)' }, value: 'skin_conditions' },
          { label: { en: 'Photosensitivity or light-sensitive medications (Retinol, Tretinoin)', vi: 'Nhạy cảm với ánh sáng hoặc thuốc nhạy sáng (Retinol, Tretinoin)' }, value: 'photosensitivity' },
          { label: { en: 'Recent sunburn, tanning, or waxing in treatment area', vi: 'Cháy nắng, nhuộm da hoặc waxing gần đây ở vùng điều trị' }, value: 'sunburn_tanning' },
          { label: { en: 'Bleeding disorders or blood thinners (aspirin, warfarin)', vi: 'Rối loạn chảy máu hoặc thuốc làm loãng máu (aspirin, warfarin)' }, value: 'bleeding_disorders' },
          { label: { en: 'Tattoos or permanent makeup in treatment area', vi: 'Hình xăm hoặc trang điểm vĩnh viễn ở vùng điều trị' }, value: 'tattoos' },
          { label: { en: 'History of seizures (if laser treatment)', vi: 'Tiền sử co giật (nếu điều trị laser)' }, value: 'seizures' }
        ]
      },
      { label: { en: 'If any checked, please describe', vi: 'Nếu có, vui lòng mô tả' }, type: 'textarea', required: false },
      {
        label: { en: 'Potential Side Effects Acknowledged', vi: 'Công nhận tác dụng phụ tiềm ẩn' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Temporary redness, sensitivity, or mild swelling', vi: 'Đỏ tạm thời, nhạy cảm hoặc sưng nhẹ' }, value: 'redness' },
          { label: { en: 'Itching, tingling, or irritation', vi: 'Ngứa, châm chích hoặc kích ứng' }, value: 'itching' },
          { label: { en: 'Darkening/lightening of skin (hyper/hypopigmentation)', vi: 'Da tối/sáng hơn (tăng/giảm sắc tố)' }, value: 'pigmentation' },
          { label: { en: 'Folliculitis (inflammation of hair follicles)', vi: 'Viêm nang tóc' }, value: 'folliculitis' },
          { label: { en: 'Burns, blistering, or scarring (rare)', vi: 'Bỏng, phỏng hoặc sẹo (hiếm)' }, value: 'burns' },
          { label: { en: 'Ingrown hairs or delayed hair regrowth', vi: 'Tóc mọc ngược hoặc chậm mọc tóc' }, value: 'ingrown_hairs' }
        ]
      },
      {
        label: { en: 'Before Treatment Requirements', vi: 'Yêu cầu trước điều trị' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Shave area 24 hours before (laser only)', vi: 'Cạo vùng 24 giờ trước (chỉ laser)' }, value: 'shave' },
          { label: { en: 'Do not wax/tweeze/epilate for 2-4 weeks before laser', vi: 'Không wax/tweeze/epilate 2-4 tuần trước laser' }, value: 'no_wax' },
          { label: { en: 'Avoid sun exposure/tanning/peels at least 7 days prior', vi: 'Tránh tiếp xúc nắng/nhuộm da/peels ít nhất 7 ngày trước' }, value: 'no_sun' },
          { label: { en: 'Ensure skin is clean, dry, and free from lotions/deodorants', vi: 'Đảm bảo da sạch, khô và không có lotion/deodorant' }, value: 'clean_skin' }
        ]
      },
      {
        label: { en: 'Aftercare Instructions Acknowledged', vi: 'Công nhận hướng dẫn chăm sóc sau' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Avoid heat (sauna, hot showers, intense exercise) for 24-48 hours', vi: 'Tránh nhiệt (sauna, tắm nước nóng, tập thể dục mạnh) 24-48 giờ' }, value: 'avoid_heat' },
          { label: { en: 'Apply SPF 30+ to exposed areas daily', vi: 'Bôi SPF 30+ lên vùng lộ ra hàng ngày' }, value: 'spf' },
          { label: { en: 'Do not pick/scrub/exfoliate treated area', vi: 'Không cạy/chà xát/tẩy tế bào vùng điều trị' }, value: 'no_picking' },
          { label: { en: 'Avoid waxing/tweezing/threading between laser sessions', vi: 'Tránh waxing/tweezing/threading giữa các buổi laser' }, value: 'no_wax_after' },
          { label: { en: 'Contact spa for any prolonged or unusual reactions', vi: 'Liên hệ spa nếu có phản ứng kéo dài hoặc bất thường' }, value: 'contact_spa' }
        ]
      },
      {
        label: { en: 'Photo/Media Consent', vi: 'Đồng ý sử dụng hình ảnh' },
        type: 'radio',
        required: true,
        options: [
            { label: { en: 'Internal documentation only', vi: 'Chỉ lưu hành nội bộ' }, value: 'internal' },
            { label: { en: 'Marketing and educational purposes', vi: 'Marketing và giáo dục' }, value: 'marketing' },
            { label: { en: 'I do NOT consent', vi: 'Không đồng ý' }, value: 'no_consent' }
        ]
      },
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 7. HOT STONE MASSAGE
  {
    title: { en: 'Hot Stone Massage Consent Form', vi: 'Biểu mẫu cam kết Massage đá nóng' },
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Hot Stone Massage therapy including basalt stone placement and therapeutic massage techniques.'),
        vi: createLexicalContent('Phiếu thông tin khách hàng và cam kết cho liệu pháp massage đá nóng bao gồm đặt đá basalt và kỹ thuật massage trị liệu.')
    },
    mediaConsentScope: 'internal',
    content: {
        en: createLexicalContent(`
### TREATMENT DESCRIPTION
I understand that I am undergoing hot stone massage therapy using heated basalt stones placed on specific points of the body combined with traditional massage techniques. The stones are heated to approximately 130-145°F (54-63°C) and used to enhance muscle relaxation and circulation.

### BENEFITS
* Deep muscle relaxation and tension release
* Improved circulation and lymphatic drainage
* Enhanced therapeutic massage effects
* Stress reduction and mental relaxation
* Pain relief for chronic conditions

### RISKS & SIDE EFFECTS
I understand that hot stone massage may include temporary side effects such as:
* Temporary redness or warmth at stone placement sites
* Mild discomfort during initial stone placement
* Bruising or sensitivity (rare)
* Burns or skin irritation (extremely rare with proper technique)
* Allergic reaction to stone oils or massage products

### CONTRAINDICATIONS
Hot stone massage is NOT recommended if you have:
* High blood pressure or heart conditions
* Diabetes or circulation problems
* Pregnancy (first trimester or high-risk)
* Recent surgery or acute injury
* Fever, infection, or inflammatory conditions
* Cancer or undergoing chemotherapy
* Varicose veins or thrombosis
* Pacemaker or metal implants
* Acute skin conditions or open wounds

### BEFORE TREATMENT REQUIREMENTS
* Arrive 15 minutes early for consultation
* Wear comfortable, loose-fitting clothing
* Remove jewelry and contact lenses
* Inform therapist of any medical conditions
* Hydrate well before treatment

### AFTERCARE INSTRUCTIONS
* Drink plenty of water to flush toxins
* Avoid alcohol and heavy meals for 2 hours
* Rest and avoid strenuous activity
* Apply cool compress if experiencing discomfort
* Contact spa for any unusual reactions

### CONSENT & RELEASE
* I confirm all information provided is accurate and complete.
* I understand the procedure, benefits, risks, and contraindications.
* I have disclosed all relevant medical history and conditions.
* I release IVY Beauty & Spa from liability for undisclosed conditions.
* I understand this is therapeutic massage, not medical treatment.
* I understand no refunds for completed treatments.
    `),
        vi: createLexicalContent(`
### MÔ TẢ ĐIỀU TRỊ
Tôi hiểu rằng tôi đang trải qua liệu pháp massage đá nóng sử dụng đá basalt được làm nóng đặt trên các điểm cụ thể của cơ thể kết hợp với kỹ thuật massage truyền thống. Các viên đá được làm nóng đến khoảng 130-145°F (54-63°C) và được sử dụng để tăng cường thư giãn cơ bắp và tuần hoàn.

### LỢI ÍCH
* Thư giãn sâu cơ bắp và giải phóng căng thẳng
* Cải thiện tuần hoàn và dẫn lưu bạch huyết
* Tăng cường hiệu quả massage trị liệu
* Giảm stress và thư giãn tinh thần
* Giảm đau cho các tình trạng mãn tính

### RỦI RO & TÁC DỤNG PHỤ
Tôi hiểu rằng massage đá nóng có thể bao gồm các tác dụng phụ tạm thời như:
* Đỏ tạm thời hoặc ấm ở vị trí đặt đá
* Khó chịu nhẹ khi đặt đá ban đầu
* Bầm tím hoặc nhạy cảm (hiếm)
* Bỏng hoặc kích ứng da (cực kỳ hiếm với kỹ thuật đúng)
* Phản ứng dị ứng với dầu đá hoặc sản phẩm massage

### CHỐNG CHỈ ĐỊNH
Massage đá nóng KHÔNG được khuyến nghị nếu bạn có:
* Huyết áp cao hoặc bệnh tim mạch
* Bệnh tiểu đường hoặc vấn đề tuần hoàn
* Mang thai (3 tháng đầu hoặc nguy cơ cao)
* Phẫu thuật gần đây hoặc chấn thương cấp tính
* Sốt, nhiễm trùng hoặc tình trạng viêm
* Ung thư hoặc đang hóa trị
* Giãn tĩnh mạch hoặc huyết khối
* Máy tạo nhịp tim hoặc cấy ghép kim loại
* Tình trạng da cấp tính hoặc vết thương hở

### YÊU CẦU TRƯỚC ĐIỀU TRỊ
* Đến sớm 15 phút để tư vấn
* Mặc quần áo thoải mái, rộng rãi
* Tháo trang sức và kính áp tròng
* Thông báo cho trị liệu viên về bất kỳ tình trạng y tế nào
* Uống nhiều nước trước điều trị

### HƯỚNG DẪN CHĂM SÓC SAU ĐIỀU TRỊ
* Uống nhiều nước để loại bỏ độc tố
* Tránh rượu và bữa ăn nặng trong 2 giờ
* Nghỉ ngơi và tránh hoạt động mạnh
* Chườm lạnh nếu cảm thấy khó chịu
* Liên hệ spa nếu có phản ứng bất thường

### CAM KẾT & MIỄN TRỪ TRÁCH NHIỆM
* Tôi xác nhận mọi thông tin cung cấp là chính xác và đầy đủ.
* Tôi hiểu thủ thuật, lợi ích, rủi ro và chống chỉ định.
* Tôi đã tiết lộ tất cả tiền sử y tế và tình trạng liên quan.
* Tôi miễn trừ IVY Beauty & Spa khỏi trách nhiệm đối với tình trạng không tiết lộ.
* Tôi hiểu đây là massage trị liệu, không phải điều trị y tế.
* Tôi hiểu không hoàn tiền cho các điều trị đã hoàn thành.
    `)
    },
    intakeFields: [
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Therapist', vi: 'Trị liệu viên' }, type: 'text', required: false },
      { label: { en: 'Treatment Duration', vi: 'Thời gian điều trị' }, type: 'radio', required: true, options: [
        { label: { en: '60 minutes', vi: '60 phút' }, value: '60' },
        { label: { en: '90 minutes', vi: '90 phút' }, value: '90' },
        { label: { en: '120 minutes', vi: '120 phút' }, value: '120' }
      ]},
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email Address', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Date of Treatment', vi: 'Ngày điều trị' }, type: 'date', required: true },
      {
        label: { en: 'Medical History (Check all that apply)', vi: 'Tiền sử bệnh lý' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'High blood pressure or heart conditions', vi: 'Huyết áp cao hoặc bệnh tim mạch' }, value: 'heart_conditions' },
          { label: { en: 'Diabetes or circulation problems', vi: 'Bệnh tiểu đường hoặc vấn đề tuần hoàn' }, value: 'diabetes' },
          { label: { en: 'Pregnancy (first trimester or high-risk)', vi: 'Mang thai (3 tháng đầu hoặc nguy cơ cao)' }, value: 'pregnancy' },
          { label: { en: 'Recent surgery or acute injury', vi: 'Phẫu thuật gần đây hoặc chấn thương cấp tính' }, value: 'surgery_injury' },
          { label: { en: 'Fever, infection, or inflammatory conditions', vi: 'Sốt, nhiễm trùng hoặc tình trạng viêm' }, value: 'infection' },
          { label: { en: 'Cancer or undergoing chemotherapy', vi: 'Ung thư hoặc đang hóa trị' }, value: 'cancer' },
          { label: { en: 'Varicose veins or thrombosis', vi: 'Giãn tĩnh mạch hoặc huyết khối' }, value: 'varicose_veins' },
          { label: { en: 'Pacemaker or metal implants', vi: 'Máy tạo nhịp tim hoặc cấy ghép kim loại' }, value: 'pacemaker' },
          { label: { en: 'Acute skin conditions or open wounds', vi: 'Tình trạng da cấp tính hoặc vết thương hở' }, value: 'skin_conditions' },
          { label: { en: 'Allergies to oils, lotions, or heat', vi: 'Dị ứng với dầu, lotion hoặc nhiệt' }, value: 'allergies' }
        ]
      },
      { label: { en: 'If any checked, please describe', vi: 'Nếu có, vui lòng mô tả' }, type: 'textarea', required: false },
      {
        label: { en: 'Current Medications', vi: 'Thuốc đang dùng' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Blood thinners (aspirin, warfarin)', vi: 'Thuốc làm loãng máu (aspirin, warfarin)' }, value: 'blood_thinners' },
          { label: { en: 'Pain medications', vi: 'Thuốc giảm đau' }, value: 'pain_meds' },
          { label: { en: 'Anti-inflammatory drugs', vi: 'Thuốc chống viêm' }, value: 'anti_inflammatory' },
          { label: { en: 'Other medications', vi: 'Thuốc khác' }, value: 'other_meds' }
        ]
      },
      { label: { en: 'Please list medications', vi: 'Vui lòng liệt kê thuốc' }, type: 'textarea', required: false },
      {
        label: { en: 'Treatment Goals', vi: 'Mục tiêu điều trị' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Muscle relaxation and tension release', vi: 'Thư giãn cơ bắp và giải phóng căng thẳng' }, value: 'relaxation' },
          { label: { en: 'Pain relief', vi: 'Giảm đau' }, value: 'pain_relief' },
          { label: { en: 'Improved circulation', vi: 'Cải thiện tuần hoàn' }, value: 'circulation' },
          { label: { en: 'Stress reduction', vi: 'Giảm stress' }, value: 'stress_reduction' },
          { label: { en: 'General wellness', vi: 'Sức khỏe tổng thể' }, value: 'wellness' }
        ]
      },
      {
        label: { en: 'Comfort Level with Heat', vi: 'Mức độ thoải mái với nhiệt' },
        type: 'radio',
        required: true,
        options: [
          { label: { en: 'Very comfortable with heat', vi: 'Rất thoải mái với nhiệt' }, value: 'very_comfortable' },
          { label: { en: 'Somewhat comfortable', vi: 'Khá thoải mái' }, value: 'somewhat_comfortable' },
          { label: { en: 'Prefer minimal heat', vi: 'Thích nhiệt tối thiểu' }, value: 'minimal_heat' },
          { label: { en: 'No heat preference', vi: 'Không có sở thích nhiệt' }, value: 'no_preference' }
        ]
      },
      {
        label: { en: 'Potential Side Effects Acknowledged', vi: 'Công nhận tác dụng phụ tiềm ẩn' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Temporary redness or warmth at stone sites', vi: 'Đỏ tạm thời hoặc ấm ở vị trí đá' }, value: 'redness' },
          { label: { en: 'Mild discomfort during initial stone placement', vi: 'Khó chịu nhẹ khi đặt đá ban đầu' }, value: 'discomfort' },
          { label: { en: 'Bruising or sensitivity (rare)', vi: 'Bầm tím hoặc nhạy cảm (hiếm)' }, value: 'bruising' },
          { label: { en: 'Burns or skin irritation (extremely rare)', vi: 'Bỏng hoặc kích ứng da (cực kỳ hiếm)' }, value: 'burns' },
          { label: { en: 'Allergic reaction to oils or products', vi: 'Phản ứng dị ứng với dầu hoặc sản phẩm' }, value: 'allergic_reaction' }
        ]
      },
      {
        label: { en: 'Aftercare Instructions Acknowledged', vi: 'Công nhận hướng dẫn chăm sóc sau' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Drink plenty of water to flush toxins', vi: 'Uống nhiều nước để loại bỏ độc tố' }, value: 'hydrate' },
          { label: { en: 'Avoid alcohol and heavy meals for 2 hours', vi: 'Tránh rượu và bữa ăn nặng trong 2 giờ' }, value: 'avoid_alcohol' },
          { label: { en: 'Rest and avoid strenuous activity', vi: 'Nghỉ ngơi và tránh hoạt động mạnh' }, value: 'rest' },
          { label: { en: 'Apply cool compress if experiencing discomfort', vi: 'Chườm lạnh nếu cảm thấy khó chịu' }, value: 'cool_compress' },
          { label: { en: 'Contact spa for any unusual reactions', vi: 'Liên hệ spa nếu có phản ứng bất thường' }, value: 'contact_spa' }
        ]
      },
      {
        label: { en: 'Photo/Media Consent', vi: 'Đồng ý sử dụng hình ảnh' },
        type: 'radio',
        required: true,
        options: [
            { label: { en: 'Internal documentation only', vi: 'Chỉ lưu hành nội bộ' }, value: 'internal' },
            { label: { en: 'Marketing and educational purposes', vi: 'Marketing và giáo dục' }, value: 'marketing' },
            { label: { en: 'I do NOT consent', vi: 'Không đồng ý' }, value: 'no_consent' }
        ]
      },
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 8. IPL LASER TREATMENT
  {
    title: { en: 'IPL Laser Treatment Consent Form', vi: 'Biểu mẫu cam kết Điều trị Laser IPL' },
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Intense Pulsed Light (IPL) laser treatments including hair removal, skin rejuvenation, and pigmentation correction.'),
        vi: createLexicalContent('Phiếu thông tin khách hàng và cam kết cho các phương pháp điều trị laser ánh sáng xung mạnh (IPL) bao gồm triệt lông, tái tạo da và điều chỉnh sắc tố.')
    },
    mediaConsentScope: 'internal',
    content: {
        en: createLexicalContent(`
### TREATMENT DESCRIPTION
I understand that I am undergoing Intense Pulsed Light (IPL) laser treatment using broad-spectrum light energy to target specific skin concerns. IPL uses multiple wavelengths of light to treat various skin conditions and hair follicles.

### TREATMENT TYPES
* Hair Removal: Targets melanin in hair follicles
* Skin Rejuvenation: Improves skin texture and tone
* Pigmentation Correction: Reduces sunspots, freckles, melasma
* Vascular Lesions: Treats broken capillaries and redness
* Acne Treatment: Reduces active acne and prevents scarring

### RISKS & SIDE EFFECTS
I understand that IPL treatments may include temporary side effects such as:
* Redness, swelling, or mild discomfort
* Temporary darkening or lightening of skin
* Crusting, blistering, or scabbing (rare)
* Bruising or purpura (rare)
* Infection or scarring (extremely rare)
* Eye injury if protective eyewear not used
* Changes in skin pigmentation

### CONTRAINDICATIONS
IPL treatment is NOT recommended if you have:
* Active skin infections or cold sores
* Recent sun exposure or tanning (7-14 days)
* Use of Accutane in the last 6 months
* Pregnancy or breastfeeding
* Pacemaker or light-sensitive medical conditions
* History of keloid scarring
* Certain medications (photosensitizing drugs)
* Metal implants in treatment area

### BEFORE TREATMENT REQUIREMENTS
* Avoid sun exposure, tanning, and self-tanning products for 2-4 weeks
* Shave treatment area 24 hours before (hair removal)
* No waxing, plucking, or depilatory creams for 2-4 weeks
* Discontinue retinoids, glycolic acids, and exfoliants 1 week prior
* Clean, dry skin free of makeup, lotions, and deodorants
* Arrive 15 minutes early for skin preparation

### AFTERCARE INSTRUCTIONS
* Avoid sun exposure and use SPF 30+ daily for 4-6 weeks
* Do not pick, scratch, or exfoliate treated area
* Avoid hot showers, saunas, and strenuous exercise for 24-48 hours
* Apply prescribed soothing creams or aloe vera
* Use gentle, fragrance-free skincare products
* Contact spa immediately for severe reactions

### EXPECTED RESULTS & MAINTENANCE
* Results vary by individual and condition treated
* Multiple sessions (4-6) typically required for optimal results
* Maintenance treatments may be needed every 6-12 months
* Full results visible 4-6 weeks after final treatment

### CONSENT & RELEASE
* I confirm all information provided is accurate and complete.
* I understand the procedure, risks, and aftercare requirements.
* I have disclosed all medications, medical conditions, and skin history.
* I release IVY Beauty & Spa from liability for undisclosed conditions.
* I understand this is cosmetic treatment, not medical procedure.
* I understand no refunds for completed treatments.
    `),
        vi: createLexicalContent(`
### MÔ TẢ ĐIỀU TRỊ
Tôi hiểu rằng tôi đang trải qua phương pháp điều trị laser ánh sáng xung mạnh (IPL) sử dụng năng lượng ánh sáng phổ rộng để nhắm vào các vấn đề da cụ thể. IPL sử dụng nhiều bước sóng ánh sáng để điều trị các tình trạng da và nang tóc khác nhau.

### LOẠI ĐIỀU TRỊ
* Triệt lông: Nhắm vào melanin trong nang tóc
* Tái tạo da: Cải thiện kết cấu và tông màu da
* Điều chỉnh sắc tố: Giảm đốm nắng, tàn nhang, melasma
* Tổn thương mạch máu: Điều trị mao mạch vỡ và đỏ da
* Điều trị mụn: Giảm mụn hoạt động và ngăn ngừa sẹo

### RỦI RO & TÁC DỤNG PHỤ
Tôi hiểu rằng các phương pháp điều trị IPL có thể bao gồm các tác dụng phụ tạm thời như:
* Đỏ, sưng hoặc khó chịu nhẹ
* Tối hoặc sáng da tạm thời
* Vỏ, phỏng hoặc đóng vảy (hiếm)
* Bầm tím hoặc xuất huyết dưới da (hiếm)
* Nhiễm trùng hoặc sẹo (cực kỳ hiếm)
* Chấn thương mắt nếu không sử dụng kính bảo vệ
* Thay đổi sắc tố da

### CHỐNG CHỈ ĐỊNH
Điều trị IPL KHÔNG được khuyến nghị nếu bạn có:
* Nhiễm trùng da hoạt động hoặc mụn rộp lạnh
* Tiếp xúc nắng gần đây hoặc nhuộm da (7-14 ngày)
* Dùng Accutane trong 6 tháng qua
* Mang thai hoặc cho con bú
* Máy tạo nhịp tim hoặc tình trạng y tế nhạy cảm với ánh sáng
* Tiền sử sẹo lồi
* Thuốc nhất định (thuốc nhạy sáng)
* Cấy ghép kim loại ở vùng điều trị

### YÊU CẦU TRƯỚC ĐIỀU TRỊ
* Tránh tiếp xúc nắng, nhuộm da và sản phẩm tự nhuộm da trong 2-4 tuần
* Cạo vùng điều trị 24 giờ trước (triệt lông)
* Không waxing, nhổ hoặc kem tẩy lông trong 2-4 tuần
* Ngừng retinoids, glycolic acids và tẩy tế bào 1 tuần trước
* Da sạch, khô không có trang điểm, lotion và deodorant
* Đến sớm 15 phút để chuẩn bị da

### HƯỚNG DẪN CHĂM SÓC SAU ĐIỀU TRỊ
* Tránh tiếp xúc nắng và dùng SPF 30+ hàng ngày trong 4-6 tuần
* Không cạy, gãi hoặc tẩy tế bào vùng điều trị
* Tránh tắm nước nóng, sauna và tập thể dục mạnh trong 24-48 giờ
* Bôi kem làm dịu hoặc nha đam theo chỉ định
* Sử dụng sản phẩm chăm sóc da nhẹ, không mùi
* Liên hệ spa ngay lập tức nếu có phản ứng nghiêm trọng

### KẾT QUẢ DỰ KIẾN & BẢO TRÌ
* Kết quả thay đổi theo từng cá nhân và tình trạng được điều trị
* Thường cần nhiều buổi (4-6) để đạt kết quả tối ưu
* Có thể cần điều trị bảo trì mỗi 6-12 tháng
* Kết quả đầy đủ hiển thị sau 4-6 tuần kể từ buổi cuối

### CAM KẾT & MIỄN TRỪ TRÁCH NHIỆM
* Tôi xác nhận mọi thông tin cung cấp là chính xác và đầy đủ.
* Tôi hiểu thủ thuật, rủi ro và yêu cầu chăm sóc sau.
* Tôi đã tiết lộ tất cả thuốc, tình trạng y tế và tiền sử da.
* Tôi miễn trừ IVY Beauty & Spa khỏi trách nhiệm đối với tình trạng không tiết lộ.
* Tôi hiểu đây là điều trị thẩm mỹ, không phải thủ thuật y tế.
* Tôi hiểu không hoàn tiền cho các điều trị đã hoàn thành.
    `)
    },
    intakeFields: [
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      {
        label: { en: 'Treatment Type', vi: 'Loại điều trị' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Hair Removal', vi: 'Triệt lông' }, value: 'hair_removal' },
          { label: { en: 'Skin Rejuvenation', vi: 'Tái tạo da' }, value: 'skin_rejuvenation' },
          { label: { en: 'Pigmentation Correction', vi: 'Điều chỉnh sắc tố' }, value: 'pigmentation' },
          { label: { en: 'Vascular Lesions', vi: 'Tổn thương mạch máu' }, value: 'vascular' },
          { label: { en: 'Acne Treatment', vi: 'Điều trị mụn' }, value: 'acne' }
        ]
      },
      { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'text', required: false },
      { label: { en: 'Treatment Area(s)', vi: 'Vùng điều trị' }, type: 'text', required: true },
      {
        label: { en: 'Skin Type (Fitzpatrick Scale)', vi: 'Loại da (Thang Fitzpatrick)' },
        type: 'radio',
        required: true,
        options: [
          { label: { en: 'I (Very fair)', vi: 'I (Rất sáng)' }, value: 'I' },
          { label: { en: 'II (Fair)', vi: 'II (Sáng)' }, value: 'II' },
          { label: { en: 'III (Medium)', vi: 'III (Trung bình)' }, value: 'III' },
          { label: { en: 'IV (Olive)', vi: 'IV (Ô liu)' }, value: 'IV' },
          { label: { en: 'V (Brown)', vi: 'V (Nâu)' }, value: 'V' },
          { label: { en: 'VI (Dark)', vi: 'VI (Tối)' }, value: 'VI' }
        ]
      },
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email Address', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Date of Treatment', vi: 'Ngày điều trị' }, type: 'date', required: true },
      {
        label: { en: 'Medical History (Check all that apply)', vi: 'Tiền sử bệnh lý' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Pregnancy or breastfeeding', vi: 'Mang thai hoặc cho con bú' }, value: 'pregnancy' },
          { label: { en: 'Active skin infections or cold sores', vi: 'Nhiễm trùng da hoạt động hoặc mụn rộp lạnh' }, value: 'skin_infections' },
          { label: { en: 'Recent sun exposure or tanning', vi: 'Tiếp xúc nắng gần đây hoặc nhuộm da' }, value: 'sun_exposure' },
          { label: { en: 'Use of Accutane in the last 6 months', vi: 'Dùng Accutane trong 6 tháng qua' }, value: 'accutane' },
          { label: { en: 'Pacemaker or light-sensitive conditions', vi: 'Máy tạo nhịp tim hoặc tình trạng nhạy sáng' }, value: 'pacemaker' },
          { label: { en: 'History of keloid scarring', vi: 'Tiền sử sẹo lồi' }, value: 'keloids' },
          { label: { en: 'Photosensitizing medications', vi: 'Thuốc nhạy sáng' }, value: 'photosensitizing' },
          { label: { en: 'Metal implants in treatment area', vi: 'Cấy ghép kim loại ở vùng điều trị' }, value: 'implants' },
          { label: { en: 'Autoimmune disorders', vi: 'Rối loạn tự miễn' }, value: 'autoimmune' },
          { label: { en: 'Diabetes', vi: 'Bệnh tiểu đường' }, value: 'diabetes' }
        ]
      },
      { label: { en: 'If any checked, please describe', vi: 'Nếu có, vui lòng mô tả' }, type: 'textarea', required: false },
      {
        label: { en: 'Current Medications & Skincare', vi: 'Thuốc và chăm sóc da hiện tại' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Retinoids (Retin-A, Tretinoin)', vi: 'Retinoids (Retin-A, Tretinoin)' }, value: 'retinoids' },
          { label: { en: 'Antibiotics', vi: 'Kháng sinh' }, value: 'antibiotics' },
          { label: { en: 'Hormonal medications', vi: 'Thuốc hormone' }, value: 'hormonal' },
          { label: { en: 'Blood thinners', vi: 'Thuốc làm loãng máu' }, value: 'blood_thinners' },
          { label: { en: 'Exfoliating products (glycolic acid, salicylic acid)', vi: 'Sản phẩm tẩy tế bào (glycolic acid, salicylic acid)' }, value: 'exfoliants' },
          { label: { en: 'Other photosensitizing medications', vi: 'Thuốc nhạy sáng khác' }, value: 'other_photosensitizing' }
        ]
      },
      { label: { en: 'Please list medications/products', vi: 'Vui lòng liệt kê thuốc/sản phẩm' }, type: 'textarea', required: false },
      {
        label: { en: 'Treatment Goals', vi: 'Mục tiêu điều trị' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Reduce unwanted hair', vi: 'Giảm lông không mong muốn' }, value: 'hair_reduction' },
          { label: { en: 'Improve skin texture and tone', vi: 'Cải thiện kết cấu và tông màu da' }, value: 'skin_texture' },
          { label: { en: 'Reduce pigmentation spots', vi: 'Giảm đốm sắc tố' }, value: 'pigmentation' },
          { label: { en: 'Treat vascular redness', vi: 'Điều trị đỏ mạch máu' }, value: 'vascular_redness' },
          { label: { en: 'Control acne breakouts', vi: 'Kiểm soát mụn' }, value: 'acne_control' }
        ]
      },
      {
        label: { en: 'Previous Laser/IPL Treatments', vi: 'Điều trị Laser/IPL trước đây' },
        type: 'radio',
        required: true,
        options: [
          { label: { en: 'None', vi: 'Không' }, value: 'none' },
          { label: { en: '1-3 sessions', vi: '1-3 buổi' }, value: 'few' },
          { label: { en: '4+ sessions', vi: '4+ buổi' }, value: 'many' }
        ]
      },
      {
        label: { en: 'Potential Side Effects Acknowledged', vi: 'Công nhận tác dụng phụ tiềm ẩn' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Redness, swelling, or mild discomfort', vi: 'Đỏ, sưng hoặc khó chịu nhẹ' }, value: 'redness' },
          { label: { en: 'Temporary darkening/lightening of skin', vi: 'Tối/sáng da tạm thời' }, value: 'pigmentation_change' },
          { label: { en: 'Crusting, blistering, or scabbing (rare)', vi: 'Vỏ, phỏng hoặc đóng vảy (hiếm)' }, value: 'crusting' },
          { label: { en: 'Bruising or purpura (rare)', vi: 'Bầm tím hoặc xuất huyết dưới da (hiếm)' }, value: 'bruising' },
          { label: { en: 'Infection or scarring (extremely rare)', vi: 'Nhiễm trùng hoặc sẹo (cực kỳ hiếm)' }, value: 'infection' },
          { label: { en: 'Eye injury if protective eyewear not used', vi: 'Chấn thương mắt nếu không dùng kính bảo vệ' }, value: 'eye_injury' }
        ]
      },
      {
        label: { en: 'Before Treatment Requirements', vi: 'Yêu cầu trước điều trị' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Avoid sun exposure/tanning for 2-4 weeks', vi: 'Tránh tiếp xúc nắng/nhuộm da 2-4 tuần' }, value: 'no_sun' },
          { label: { en: 'Shave area 24 hours before (hair removal)', vi: 'Cạo vùng 24 giờ trước (triệt lông)' }, value: 'shave' },
          { label: { en: 'No waxing/plucking/depilatory creams for 2-4 weeks', vi: 'Không waxing/nhổ/kem tẩy lông 2-4 tuần' }, value: 'no_wax' },
          { label: { en: 'Discontinue retinoids/exfoliants 1 week prior', vi: 'Ngừng retinoids/tẩy tế bào 1 tuần trước' }, value: 'no_retinoids' },
          { label: { en: 'Clean, dry skin free of products', vi: 'Da sạch, khô không có sản phẩm' }, value: 'clean_skin' }
        ]
      },
      {
        label: { en: 'Aftercare Instructions Acknowledged', vi: 'Công nhận hướng dẫn chăm sóc sau' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Avoid sun exposure, use SPF 30+ daily for 4-6 weeks', vi: 'Tránh tiếp xúc nắng, dùng SPF 30+ hàng ngày 4-6 tuần' }, value: 'spf' },
          { label: { en: 'Do not pick/scratch/exfoliate treated area', vi: 'Không cạy/gãi/tẩy tế bào vùng điều trị' }, value: 'no_picking' },
          { label: { en: 'Avoid hot showers/saunas/exercise for 24-48 hours', vi: 'Tránh tắm nước nóng/sauna/tập thể dục 24-48 giờ' }, value: 'avoid_heat' },
          { label: { en: 'Apply prescribed soothing creams', vi: 'Bôi kem làm dịu theo chỉ định' }, value: 'soothing_cream' },
          { label: { en: 'Use gentle, fragrance-free skincare', vi: 'Dùng chăm sóc da nhẹ, không mùi' }, value: 'gentle_products' },
          { label: { en: 'Contact spa immediately for severe reactions', vi: 'Liên hệ spa ngay lập tức nếu phản ứng nghiêm trọng' }, value: 'contact_spa' }
        ]
      },
      {
        label: { en: 'Photo/Media Consent', vi: 'Đồng ý sử dụng hình ảnh' },
        type: 'radio',
        required: true,
        options: [
            { label: { en: 'Internal documentation only', vi: 'Chỉ lưu hành nội bộ' }, value: 'internal' },
            { label: { en: 'Marketing and educational purposes', vi: 'Marketing và giáo dục' }, value: 'marketing' },
            { label: { en: 'I do NOT consent', vi: 'Không đồng ý' }, value: 'no_consent' }
        ]
      },
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },
  {
    slug: 'mesotherapy-treatment',
    title: { en: 'Mesotherapy Treatment', vi: 'Điều trị Mesotherapy' },
    description: { en: 'Non-surgical cosmetic treatment with microinjections', vi: 'Điều trị thẩm mỹ không phẫu thuật với vi tiêm' },
    mediaConsentScope: 'internal',
    category: 'injectables',
    intakeFields: [
      {
        label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' },
        type: 'textarea',
        required: false
      },
      {
        label: { en: 'Client Information', vi: 'Thông tin khách hàng' },
        type: 'section'
      },
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email', vi: 'Email' }, type: 'email', required: false },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      {
        label: { en: 'Treatment Selection', vi: 'Lựa chọn điều trị' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'HA (Hyaluronic Acid) – Hydration and improved skin elasticity', vi: 'HA (Axit Hyaluronic) – Cung cấp nước và cải thiện độ đàn hồi da' }, value: 'ha' },
          { label: { en: 'HA + DNA – Collagen stimulation, brightening, and skin repair', vi: 'HA + DNA – Kích thích collagen, làm sáng và sửa chữa da' }, value: 'ha_dna' },
          { label: { en: 'Brightening Injection – Reduces pigmentation and evens skin tone', vi: 'Tiêm làm sáng – Giảm sắc tố và làm đều màu da' }, value: 'brightening' },
          { label: { en: 'Acne Injection – Reduces inflammation and accelerates healing', vi: 'Tiêm trị mụn – Giảm viêm và tăng tốc chữa lành' }, value: 'acne' },
          { label: { en: 'Eye Contour – Hydrates and smooths the eye area', vi: 'Vùng mắt – Cung cấp nước và làm mịn vùng mắt' }, value: 'eye_contour' },
          { label: { en: 'B.A.P Injection (Bio Aesthetic Points) – Lifting, firming, and brightening', vi: 'Tiêm B.A.P (Điểm thẩm mỹ sinh học) – Nâng cơ, làm căng và làm sáng' }, value: 'bap' }
        ]
      },
      {
        label: { en: 'Medical History', vi: 'Tiền sử bệnh' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Allergies to medications or injectables', vi: 'Dị ứng với thuốc hoặc chất tiêm' }, value: 'allergies' },
          { label: { en: 'Autoimmune disorders', vi: 'Rối loạn tự miễn' }, value: 'autoimmune' },
          { label: { en: 'Diabetes', vi: 'Bệnh tiểu đường' }, value: 'diabetes' },
          { label: { en: 'Blood clotting disorders', vi: 'Rối loạn đông máu' }, value: 'blood_clotting' },
          { label: { en: 'Heart or liver disease', vi: 'Bệnh tim hoặc gan' }, value: 'heart_liver' },
          { label: { en: 'Pregnant or breastfeeding', vi: 'Mang thai hoặc cho con bú' }, value: 'pregnancy' },
          { label: { en: 'Use of blood thinners', vi: 'Sử dụng thuốc làm loãng máu' }, value: 'blood_thinners' },
          { label: { en: 'Active skin infections', vi: 'Nhiễm trùng da hoạt động' }, value: 'skin_infections' }
        ]
      },
      { label: { en: 'Please describe if yes', vi: 'Vui lòng mô tả nếu có' }, type: 'textarea', required: false },
      {
        label: { en: 'Treatment Goals', vi: 'Mục tiêu điều trị' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Hydration and improved skin elasticity', vi: 'Cung cấp nước và cải thiện độ đàn hồi da' }, value: 'hydration' },
          { label: { en: 'Collagen stimulation and skin repair', vi: 'Kích thích collagen và sửa chữa da' }, value: 'collagen' },
          { label: { en: 'Brightening and evening skin tone', vi: 'Làm sáng và làm đều màu da' }, value: 'brightening' },
          { label: { en: 'Reduce inflammation and acne', vi: 'Giảm viêm và mụn' }, value: 'acne_reduction' },
          { label: { en: 'Hydrate and smooth eye area', vi: 'Cung cấp nước và làm mịn vùng mắt' }, value: 'eye_hydration' },
          { label: { en: 'Lifting, firming, and brightening', vi: 'Nâng cơ, làm căng và làm sáng' }, value: 'lifting' }
        ]
      },
      {
        label: { en: 'Potential Side Effects Acknowledged', vi: 'Công nhận tác dụng phụ tiềm ẩn' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Temporary swelling, redness, or bruising', vi: 'Sưng, đỏ hoặc bầm tím tạm thời' }, value: 'swelling' },
          { label: { en: 'Mild itching or tenderness', vi: 'Ngứa nhẹ hoặc đau nhức' }, value: 'itching' },
          { label: { en: 'Infection or allergic reaction (rare)', vi: 'Nhiễm trùng hoặc phản ứng dị ứng (hiếm)' }, value: 'infection' },
          { label: { en: 'Temporary skin sensitivity or discoloration', vi: 'Nhạy cảm da tạm thời hoặc đổi màu' }, value: 'sensitivity' }
        ]
      },
      {
        label: { en: 'Aftercare Instructions Acknowledged', vi: 'Công nhận hướng dẫn chăm sóc sau' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Avoid touching treated areas for 24 hours', vi: 'Tránh chạm vào vùng điều trị trong 24 giờ' }, value: 'no_touching' },
          { label: { en: 'Avoid exercise, alcohol, and saunas for 24-48 hours', vi: 'Tránh tập thể dục, rượu và sauna trong 24-48 giờ' }, value: 'no_exercise' },
          { label: { en: 'Apply cold compresses if needed', vi: 'Áp dụng khăn lạnh nếu cần' }, value: 'cold_compress' },
          { label: { en: 'Follow all technician instructions', vi: 'Tuân thủ tất cả hướng dẫn của kỹ thuật viên' }, value: 'follow_instructions' }
        ]
      },
      {
        label: { en: 'Photo/Media Consent', vi: 'Đồng ý sử dụng hình ảnh' },
        type: 'radio',
        required: true,
        options: [
          { label: { en: 'Internal medical records only', vi: 'Chỉ lưu hành nội bộ' }, value: 'internal' },
          { label: { en: 'Marketing and educational purposes', vi: 'Marketing và giáo dục' }, value: 'marketing' },
          { label: { en: 'I do NOT consent', vi: 'Không đồng ý' }, value: 'no_consent' }
        ]
      },
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },];

export { forms };
