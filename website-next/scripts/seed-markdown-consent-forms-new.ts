
import { getPayloadClient } from '../lib/payload';
import { Payload } from 'payload';

// Helper to create Lexical JSON with Heading and Bold support
const createLexicalContent = (text: string) => {
  const lines = text.split('\n');
  const children: any[] = [];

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
        children: processInlineFormatting(trimmedLine),
        direction: 'ltr'
      });
    } else if (trimmedLine.startsWith('* ')) { // Bullet point detection (simple)
      children.push({
        type: 'paragraph',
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

export const forms = [
  // 1. Acne Treatment / Chemical Peel
  {
    title: { en: 'Acne Treatment / Chemical Peel Consent Form', vi: 'Biểu mẫu cam kết điều trị mụn / Peel da' },
    description: {
      en: createLexicalContent('Consent form for Acne Treatment and Chemical Peel procedures.'),
      vi: createLexicalContent('Biểu mẫu cam kết cho các quy trình điều trị mụn và Peel da.')
    },
    mediaConsentScope: 'none',
    categorySlugs: ['acne-treatment'],
    content: {
      en: createLexicalContent(`
### 3. TREATMENT OVERVIEW

#### Acne Treatment
Includes cleansing, exfoliation, manual extractions, LED light therapy, and active serums. Designed to reduce breakouts, control oil, and minimize inflammation.

#### Chemical Peel
Utilizes professional-grade exfoliating acids to treat acne, pigmentation, dullness, and uneven texture. Peel strength and type will be selected based on your skin condition.

### EXTRACTION NOTICE
Manual extraction applies pressure to release clogged pores and may result in temporary **redness, swelling, or sensitivity**, which is a **normal and expected** skin response.

### 5. POTENTIAL RISKS & SIDE EFFECTS
* Temporary redness, tingling, peeling, or tightness
* Increased sun sensitivity and temporary hyper/hypopigmentation
* Risk of acne purging or flare-ups in early sessions
* Risk of allergic reaction or delayed healing if aftercare is not followed

### 6. CLIENT RESPONSIBILITIES & AFTERCARE
* Avoid direct sun exposure for at least 7 days; wear SPF 30+ daily
* Do not pick, peel, or exfoliate the treated area
* Use only products recommended by IVY Beauty & Spa
* Avoid sweating, gym, saunas, or hot water (24–48 hours)
* Avoid makeup for 24 hours post-treatment (or as advised)
* Contact the spa if you experience unusual or prolonged reactions

### 8. INFORMED CONSENT & RELEASE
By signing below, I confirm that:
* All information provided is true and complete to the best of my knowledge
* I understand the **nature, risks, benefits, and alternatives** of the selected treatment
* I understand **results vary**, and multiple sessions may be necessary
* I release IVY Beauty & Spa and its staff from any liability resulting from **undisclosed medical conditions, improper aftercare, or known risks** of the procedure
* I understand this is a cosmetic procedure and **not a substitute for medical treatment**
    `),
      vi: createLexicalContent(`
### 3. MÔ TẢ ĐIỀU TRỊ

#### Trị mụn
Bao gồm làm sạch, tẩy tế bào chết, nặn mụn, chiếu đèn LED và serum chuyên sâu. Giúp giảm mụn, kiểm soát dầu và giảm viêm.

#### Peel da
Sử dụng axit chuyên dụng để điều trị mụn, nám, sạm da và cải thiện kết cấu da.

### 5. RỦI RO & TÁC DỤNG PHỤ
* Đỏ da tạm thời, châm chích, bong tróc
* Da nhạy cảm hơn với ánh nắng
* Nguy cơ đẩy mụn trong các buổi đầu

### 6. TRÁCH NHIỆM KHÁCH HÀNG & CHĂM SÓC SAU ĐIỀU TRỊ
* Tránh nắng trực tiếp ít nhất 7 ngày
* Không cạy, bóc vảy
* Chỉ sử dụng sản phẩm được chỉ định
    `)
    },
    intakeFields: [
      // 1. Staff Use
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },
      {
        label: { en: 'Select Treatment Type', vi: 'Chọn loại điều trị' },
        type: 'select',
        required: true,
        options: [
          { label: { en: 'Acne Treatment', vi: 'Trị mụn' }, value: 'acne_treatment' },
          { label: { en: 'Chemical Peel', vi: 'Peel da' }, value: 'chemical_peel' }
        ]
      },
      { label: { en: 'Assigned Technician', vi: 'Kỹ thuật viên' }, type: 'staff-select', required: false },

      // 2. Client Info
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email Address', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Date of Treatment', vi: 'Ngày điều trị' }, type: 'date', required: true },

      // 4. Medical History Header
      { label: 'SECTION: 4. MEDICAL HISTORY', type: 'text', required: false, isInternal: false }, // Header only
      {
        label: { en: 'Have you had or currently have any of the following? (Check all that apply)', vi: 'Tiền sử bệnh lý (Chọn tất cả mục phù hợp)' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Used Accutane (past 6 months)', vi: 'Dùng Accutane (6 tháng qua)' }, value: 'accutane' }
        ]
      },

      // 8. Signature
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 2. Body Massage & Head Spa
  {
    title: { en: 'Body Massage & Head Spa Consent Form', vi: 'Biểu mẫu cam kết Massage Body & Gội đầu' },
    description: {
      en: createLexicalContent('Consent form for Body Massage and Head Spa services.'),
      vi: createLexicalContent('Biểu mẫu cam kết cho dịch vụ Massage Body và Gội đầu dưỡng sinh.')
    },
    mediaConsentScope: 'none',
    categorySlugs: ['relaxing-massage', 'relaxing-head-spa'],
    content: {
      en: createLexicalContent(`
### 5. CLIENT CONSENT

#### BODY MASSAGE & HEAD SPA
* I voluntarily consent to receive **Body Massage** and/or **Traditional Head Spa** at IVY Beauty & Spa
* I understand that these services involve **professional therapeutic touch**, use of **spa-grade products**, **water** (for head spa), and **manual techniques**
* I understand that **mild soreness or sensitivity** may occur post-treatment
* I confirm that I have **disclosed all relevant health information and allergies**
* I understand that this is a **wellness and relaxation service**, not a medical treatment
* I agree to **follow all aftercare advice** provided by the therapist
* I understand I will be **properly draped** during massage and that **hair will be wet** during head spa
* I acknowledge that **insurance billing is not provided** by the spa

#### CONSENT FOR PROFESSIONAL TOUCH
* I consent to necessary physical contact during massage and hair spa in a **professional, respectful, and confidential manner**

### CLIENT ACKNOWLEDGEMENT
By signing below, I confirm that:
* I have read and understood this form
* I had the opportunity to ask questions
* I voluntarily consent to receive the selected services
      `),
      vi: createLexicalContent(`
### CAM KẾT KHÁCH HÀNG
Tôi thừa nhận rằng tôi đã tự nguyện chọn thực hiện liệu trình massage body và/hoặc gội đầu dưỡng sinh do Ivy Spa & Beauty cung cấp.

#### ĐỒNG Ý TIẾP XÚC CHUYÊN NGHIỆP
Tôi đồng ý với các tiếp xúc vật lý cần thiết trong quá trình massage và gội đầu một cách chuyên nghiệp, tôn trọng và bảo mật.
      `)
    },
    intakeFields: [
      // 1. Staff Use
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Esthetician / Therapist', vi: 'Kỹ thuật viên' }, type: 'staff-select', required: false },
      {
        label: { en: 'Treatment Type', vi: 'Loại dịch vụ' },
        type: 'select',
        required: true,
        options: [
          { label: { en: 'Body Massage', vi: 'Massage Body' }, value: 'body_massage' },
          { label: { en: 'Head Spa', vi: 'Gội đầu dưỡng sinh' }, value: 'head_spa' },
          { label: { en: 'Both', vi: 'Cả hai' }, value: 'both' }
        ]
      },
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },

      // 2. Client Info
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email Address', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Emergency Contact Name', vi: 'Liên hệ khẩn cấp (Tên)' }, type: 'text', required: false },
      { label: { en: 'Emergency Contact Phone', vi: 'Liên hệ khẩn cấp (SĐT)' }, type: 'text', required: false },

      // 3. Client Questionnaire Header
      { label: 'SECTION: 3. CLIENT QUESTIONNAIRE', type: 'text', required: false, isInternal: false },
      {
        label: { en: 'How did you hear about IVY Beauty & Spa?', vi: 'Bạn biết đến chúng tôi qua đâu?' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Referral from family/friends', vi: 'Giới thiệu' }, value: 'referral' },
          { label: { en: 'Google / Search Engine', vi: 'Google' }, value: 'google' },
          { label: { en: 'Social Media (Facebook, Instagram, TikTok…)', vi: 'Mạng xã hội' }, value: 'social' },
          { label: { en: 'Online Ads', vi: 'Quảng cáo online' }, value: 'online_ads' },
          { label: { en: 'Walk-in / Passed by', vi: 'Vãng lai' }, value: 'walkin' },
          { label: { en: 'Previous visit', vi: 'Đã từng đến' }, value: 'previous' }
        ]
      },
      { label: { en: 'Have you received massage therapy or head spa before?', vi: 'Đã từng massage/gội đầu chưa?' }, type: 'boolean', required: true },
      { label: { en: 'Are you currently taking any medication?', vi: 'Bạn có đang dùng thuốc không?' }, type: 'boolean', required: true },
      { label: { en: 'If yes, please list', vi: 'Nếu có, vui lòng liệt kê' }, type: 'text', required: false },
      { label: { en: 'Do you exercise regularly?', vi: 'Bạn có tập thể dục thường xuyên không?' }, type: 'boolean', required: true },

      // 4. Health Conditions Header
      { label: 'SECTION: 4. HEALTH CONDITIONS', type: 'text', required: false, isInternal: false },
      {
        label: { en: 'Please check any that apply to you currently or recently', vi: 'Tình trạng sức khỏe (Hiện tại/Gần đây)' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Neck injury', vi: 'Chấn thương cổ' }, value: 'neck_injury' },
          { label: { en: 'Pregnancy', vi: 'Mang thai' }, value: 'pregnancy' },
          { label: { en: 'Headaches', vi: 'Đau đầu' }, value: 'headaches' },
          { label: { en: 'Diabetes', vi: 'Tiểu đường' }, value: 'diabetes' },
          { label: { en: 'Recent surgery', vi: 'Phẫu thuật gần đây' }, value: 'surgery' },
          { label: { en: 'Skin allergies / Sensitivities', vi: 'Dị ứng da' }, value: 'allergies' },
          { label: { en: 'Varicose veins', vi: 'Giãn tĩnh mạch' }, value: 'varicose_veins' },
          { label: { en: 'High/Low blood pressure', vi: 'Huyết áp Cao/Thấp' }, value: 'bp_issues' },
          { label: { en: 'Sinus congestion', vi: 'Nghẹt mũi xoang' }, value: 'sinus' },
          { label: { en: 'Emotional stress/grief', vi: 'Căng thẳng/Buồn phiền' }, value: 'stress' },
          { label: { en: 'Blood clots / Phlebitis', vi: 'Cục máu đông' }, value: 'clots' },
          { label: { en: 'Cold/Flu within 24hrs', vi: 'Cảm/Cúm gần đây' }, value: 'cold_flu' },
          { label: { en: 'Alcohol within 24hrs', vi: 'Uống rượu bia gần đây' }, value: 'alcohol' },
          { label: { en: 'Infection / Fever', vi: 'Nhiễm trùng / Sốt' }, value: 'infection' },
          { label: { en: 'Osteoporosis', vi: 'Loãng xương' }, value: 'osteoporosis' },
          { label: { en: 'Chronic pain / Sports injury', vi: 'Đau mãn tính / Chấn thương thể thao' }, value: 'chronic_pain' },
          { label: { en: 'Open wounds / Bruising', vi: 'Vết thương hở / Bầm tím' }, value: 'open_wounds' },
          { label: { en: 'Ear/Nose/Eye issues (past 2 years)', vi: 'Vấn đề Tai/Mũi/Họng' }, value: 'ent_issues' }
        ]
      },
      { label: { en: 'Other conditions (please specify)', vi: 'Tình trạng khác' }, type: 'textarea', required: false },

      // Signature
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 3. Botox & Dermal Filler
  {
    title: { en: 'Botox & Dermal Filler Consent Form', vi: 'Biểu mẫu cam kết Botox & Filler' },
    description: {
      en: createLexicalContent('Consent form for Botox and Dermal Filler injections.'),
      vi: createLexicalContent('Biểu mẫu cam kết cho dịch vụ tiêm Botox và Filler.')
    },
    mediaConsentScope: 'none',
    categorySlugs: ['skin-treatment'],
    content: {
      en: createLexicalContent(`
### 4. PROCEDURE UNDERSTANDING & EXPECTATIONS
* I understand that **Botox** works by temporarily relaxing targeted muscles to reduce fine lines and wrinkles.
* I understand that **Fillers** add volume and contour using injectable gel (e.g., hyaluronic acid).
* I understand results are **temporary**:
    * Botox typically lasts **3–4 months**
    * Fillers may last **6–12 months** depending on area and product used
* Results vary depending on **age, lifestyle, metabolism, and product** used
* Multiple sessions may be necessary to achieve or maintain desired outcome
* I understand that **no guarantees** are made regarding specific outcomes

### 5. POSSIBLE SIDE EFFECTS & COMPLICATIONS
* Redness, swelling, or bruising at injection site
* Tenderness, itching, or small lumps
* Headache, flu-like symptoms (Botox)
* Asymmetry or over/under-correction
* Infection or delayed healing
* Allergic reaction or vascular occlusion (rare, filler only – requires urgent care)
* Migration or nodule formation (filler)
* Temporary muscle weakness (Botox)
* **If any unusual symptoms occur, I agree to contact IVY Beauty & Spa or seek medical attention immediately.**

### 6. BEFORE & AFTERCARE INSTRUCTIONS
**Before Treatment:**
* Avoid alcohol, aspirin, NSAIDs, fish oil, or Vitamin E for 48 hours prior
* Avoid dental procedures 2 weeks before/after filler
* Arrive with clean, makeup-free skin

**After Treatment:**
* Do not touch, massage, or apply pressure to the treated area for 6–24 hours
* Avoid strenuous exercise, heat (sauna/steam), and alcohol for 24–48 hours
* Remain upright 4 hours post Botox
* Apply cold compress if needed for swelling or bruising
* Avoid facials, massage, or laser in the treated area for at least 1 week
* Contact clinic immediately if signs of skin discoloration, pain, or vision issues occur

### 8. INFORMED CONSENT & LIABILITY WAIVER
By signing below, I confirm that:
* I have read and understood the **nature, benefits, risks, alternatives**, and post-care requirements of the treatment(s)
* I voluntarily consent to the administration of **Botulinum Toxin and/or Dermal Filler**
* I understand this is a **cosmetic procedure** and not medically necessary
* I understand **no refunds** will be given for completed treatments
* I have had the opportunity to ask all questions and received satisfactory answers
* I release IVY Beauty & Spa and its staff from any liability related to **adverse outcomes from undisclosed conditions or failure to follow aftercare**
      `),
      vi: createLexicalContent(`
### HIỂU VỀ QUY TRÌNH & KỲ VỌNG
* **Botox:** Làm thư giãn tạm thời cơ mục tiêu để giảm nếp nhăn (kéo dài 3-4 tháng).
* **Fillers:** Thêm thể tích và đường nét bằng gel tiêm (kéo dài 6-12 tháng).

### TÁC DỤNG PHỤ CÓ THỂ XẢY RA
* Đỏ, sưng, bầm tím, đau hoặc ngứa.
* Đau đầu/triệu chứng giống cúm (Botox).
* Hiếm gặp: Nhiễm trùng, không đối xứng, phản ứng dị ứng hoặc tắc mạch (filler).
      `)
    },
    intakeFields: [
      // 1. Staff Use
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Practitioner', vi: 'Bác sĩ/KTV' }, type: 'staff-select', required: false },
      {
        label: { en: 'Treatment Performed', vi: 'Dịch vụ thực hiện' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Botox / Dysport (Botulinum Toxin)', vi: 'Botox / Dysport' }, value: 'botox' },
          { label: { en: 'Hyaluronic Acid Filler (e.g. Juvederm, Restylane)', vi: 'Filler HA' }, value: 'filler' }
        ]
      },
      { label: { en: 'Treatment Area(s)', vi: 'Vùng điều trị' }, type: 'text', required: false },
      { label: { en: 'Batch / Lot Number (optional)', vi: 'Số lô (tùy chọn)' }, type: 'text', required: false },

      // 2. Client Info
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email Address', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Date of Treatment', vi: 'Ngày điều trị' }, type: 'date', required: true },

      // 3. Medical History Header
      { label: 'SECTION: 3. MEDICAL HISTORY', type: 'text', required: false, isInternal: false },
      {
        label: { en: 'Please check all that apply:', vi: 'Tiền sử bệnh lý (Chọn tất cả)' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Pregnant or breastfeeding', vi: 'Mang thai/Cho con bú' }, value: 'pregnancy' },
          { label: { en: 'History of severe allergies or anaphylaxis', vi: 'Dị ứng nặng/Sốc phản vệ' }, value: 'severe_allergies' },
          { label: { en: 'Allergies to lidocaine, botulinum toxin, or dermal fillers', vi: 'Dị ứng Lidocaine/Botox/Filler' }, value: 'product_allergies' },
          { label: { en: 'Neuromuscular disorders (e.g., myasthenia gravis, ALS)', vi: 'Rối loạn thần kinh cơ' }, value: 'neuromuscular' },
          { label: { en: 'Autoimmune diseases or immunosuppressive therapy', vi: 'Bệnh tự miễn' }, value: 'autoimmune' },
          { label: { en: 'Blood-thinning medications or bleeding disorders', vi: 'Thuốc làm loãng máu/Rối loạn đông máu' }, value: 'blood_thinners' },
          { label: { en: 'History of cold sores (herpes simplex)', vi: 'Tiền sử mụn rộp' }, value: 'cold_sores' },
          { label: { en: 'Facial surgery, trauma, or implants', vi: 'Phẫu thuật/Implant mặt' }, value: 'facial_surgery' },
          { label: { en: 'Dental procedures within 2 weeks (planned or recent)', vi: 'Thủ thuật nha khoa (2 tuần)' }, value: 'dental' },
          { label: { en: 'Skin infections, rashes, or acne in treatment area', vi: 'Nhiễm trùng da vùng điều trị' }, value: 'skin_infections' },
          { label: { en: 'Previous Botox/Filler complications', vi: 'Biến chứng Botox/Filler trước đây' }, value: 'complications' }
        ]
      },
      { label: { en: 'If any checked, please explain', vi: 'Giải thích thêm nếu có' }, type: 'textarea', required: false },

      // 7. Photo Consent Header
      { label: 'SECTION: 7. PHOTO / MEDIA CONSENT', type: 'text', required: false, isInternal: false },
      {
        label: { en: 'I give IVY Beauty & Spa permission to take before & after photos for:', vi: 'Đồng ý sử dụng hình ảnh' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Internal medical records only', vi: 'Chỉ hồ sơ nội bộ' }, value: 'internal' },
          { label: { en: 'Marketing and educational purposes (website, social media, etc.)', vi: 'Marketing & giáo dục' }, value: 'marketing' },
          { label: { en: 'I DO NOT consent to any photos/videos', vi: 'KHÔNG đồng ý' }, value: 'no_consent' }
        ]
      },

      // Signature
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 4. CO2 Fractional Laser
  {
    title: { en: 'CO2 Fractional Laser Consent Form', vi: 'Biểu mẫu cam kết Laser CO2 Fractional' },
    description: {
      en: createLexicalContent('Consent form for CO2 Fractional Laser treatment.'),
      vi: createLexicalContent('Biểu mẫu cam kết cho điều trị Laser CO2 Fractional.')
    },
    mediaConsentScope: 'none',
    categorySlugs: ['skin-treatment'],
    content: {
      en: createLexicalContent(`
### 3. TREATMENT OVERVIEW
By checking the boxes below, I acknowledge and understand that:
* I am receiving **CO2 Fractional Laser Treatment** to improve skin texture, reduce scars, wrinkles, and pigmentation.
* This procedure uses controlled micro-laser beams to stimulate **collagen regeneration and skin resurfacing**.
* Multiple sessions may be necessary to achieve optimal results.
* Results may vary depending on skin type, lifestyle, and aftercare compliance.

### 5. POTENTIAL RISKS & SIDE EFFECTS
* Redness, swelling, tenderness, or mild discomfort
* Temporary dryness, peeling, crusting, or scabbing
* Temporary darkening/lightening of skin (hyper/hypopigmentation)
* Minor risk of scarring or infection (rare with proper aftercare)
* Cold sore reactivation (if previously infected)

### 6. AFTERCARE & CLIENT RESPONSIBILITIES
I understand and agree to:
* Follow all post-treatment instructions provided by IVY Beauty & Spa
* Avoid direct sun exposure and use SPF 30+ daily after healing
* Use only recommended gentle skincare products
* Keep treated area clean, moisturized, and avoid touching
* Not pick, peel, or scratch the treated area
* Downtime can vary from 3–10 days depending on intensity of treatment

### 8. CONSENT & RELEASE AGREEMENT
By signing below, I confirm that:
* All information provided is true and complete
* I understand the **treatment process, potential benefits, risks, and alternatives**
* I acknowledge that **results are not guaranteed**
* I release IVY Beauty & Spa and its staff from liability related to **undisclosed conditions or failure to follow aftercare**
      `),
      vi: createLexicalContent(`
### TỔNG QUAN ĐIỀU TRỊ
Tôi xác nhận và hiểu rằng:
* Tôi đang thực hiện liệu trình Laser CO2 Fractional để cải thiện kết cấu da, giảm sẹo, nếp nhăn và sắc tố.
* Quy trình này sử dụng tia laser vi điểm để kích thích tái tạo collagen và bề mặt da.

### RỦI RO & TÁC DỤNG PHỤ
* Đỏ, sưng, đau nhẹ hoặc khó chịu.
* Khô da tạm thời, bong tróc hoặc đóng vảy.
* Tăng/giảm sắc tố tạm thời.
* Nguy cơ để lại sẹo hoặc nhiễm trùng (hiếm gặp nếu chăm sóc đúng cách).

### TRÁCH NHIỆM KHÁCH HÀNG & CHĂM SÓC SAU ĐIỀU TRỊ
* Tuân thủ mọi hướng dẫn sau điều trị từ Ivy Spa.
* Tránh nắng trực tiếp và dùng kem chống nắng SPF 30+ hàng ngày.
* Chỉ sử dụng sản phẩm dịu nhẹ được khuyên dùng.
* Không cạy, bóc hoặc gãi vùng điều trị.
* Thời gian nghỉ dưỡng có thể từ 3-10 ngày tùy cường độ điều trị.
      `)
    },
    intakeFields: [
      // 1. Staff Use
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'staff-select', required: false },
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },

      // 2. Client Info
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email Address', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Date of Treatment', vi: 'Ngày điều trị' }, type: 'date', required: true },

      // 4. Medical History Header
      { label: 'SECTION: 4. MEDICAL HISTORY', type: 'text', required: false, isInternal: false },
      {
        label: { en: 'Please check YES or NO for each:', vi: 'Tiền sử Bệnh lý' },
        type: 'text', // Using checkboxes below visually grouped
        required: false,
        readOnly: true
      },
      {
        label: { en: 'History of cold sores/herpes', vi: 'Tiền sử mụn rộp' },
        type: 'boolean',
        required: false
      },
      {
        label: { en: 'Diabetes', vi: 'Tiểu đường' },
        type: 'boolean',
        required: false
      },
      {
        label: { en: 'Accutane/Retinol use (last 6 months)', vi: 'Sử dụng Accutane/Retinol (6 tháng qua)' },
        type: 'boolean',
        required: false
      },
      {
        label: { en: 'Blood-thinning medications', vi: 'Thuốc làm loãng máu' },
        type: 'boolean',
        required: false
      },
      {
        label: { en: 'Keloid or hypertrophic scarring', vi: 'Sẹo lồi' },
        type: 'boolean',
        required: false
      },
      {
        label: { en: 'Currently pregnant or breastfeeding', vi: 'Đang mang thai/Cho con bú' },
        type: 'boolean',
        required: false
      },
      {
        label: { en: 'Recent sunburn or tanning', vi: 'Cháy nắng/Tắm nắng gần đây' },
        type: 'boolean',
        required: false
      },
      {
        label: { en: 'Skin cancer or abnormal pigmentation', vi: 'Ung thư da/Sắc tố bất thường' },
        type: 'boolean',
        required: false
      },
      {
        label: { en: 'Active acne or open wounds in treatment area', vi: 'Mụn viêm/Vết thương hở vùng điều trị' },
        type: 'boolean',
        required: false
      },
      {
        label: { en: 'Any allergies to skincare products or anesthetics', vi: 'Dị ứng mỹ phẩm/thuốc tê' },
        type: 'boolean',
        required: false
      },

      // 7. Photo Consent Header
      { label: 'SECTION: 7. PHOTO / MEDIA CONSENT', type: 'text', required: false, isInternal: false },
      {
        label: { en: 'I consent to photography/videography for:', vi: 'Đồng ý sử dụng hình ảnh' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Internal medical documentation ONLY', vi: 'Chỉ hồ sơ nội bộ' }, value: 'internal' },
          { label: { en: 'Marketing & educational content (website, social media)', vi: 'Marketing & giáo dục' }, value: 'marketing' },
          { label: { en: 'I DO NOT consent', vi: 'KHÔNG đồng ý' }, value: 'no_consent' }
        ]
      },

      // Signature
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 5. Facial Treatment
  {
    title: { en: 'Facial Treatment Consent Form', vi: 'Biểu mẫu cam kết chăm sóc da mặt' },
    description: {
      en: createLexicalContent('Consent form for Facial Treatment.'),
      vi: createLexicalContent('Biểu mẫu cam kết cho dịch vụ chăm sóc da mặt.')
    },
    mediaConsentScope: 'none',
    categorySlugs: ['facial-skincare'],
    content: {
      en: createLexicalContent(`
### 8. INFORMED CONSENT & LIABILITY WAIVER
By signing below, I confirm that:
* I voluntarily consent to receive facial treatment(s) at IVY Beauty & Spa
* I understand that temporary redness, dryness, irritation, or breakouts may occur
* I have fully disclosed my medical and skin history truthfully
* I acknowledge that this is a cosmetic procedure, not a medical treatment
* I understand that IVY Beauty & Spa has a **NO REFUND** policy
* I allow the aesthetician to adjust the treatment based on my skin condition
* I understand that **results vary** and no guarantees are made
* I am over 18 years old and legally able to give consent
          `),
      vi: createLexicalContent(`
### CAM KẾT & MIỄN TRỪ TRÁCH NHIỆM
Bằng cách ký dưới đây, tôi xác nhận rằng:
* Tôi tự nguyện đồng ý thực hiện các liệu trình chăm sóc da mặt tại Ivy Beauty & Spa.
* Tôi hiểu rằng có thể xảy ra đỏ da tạm thời, khô da, kích ứng hoặc nổi mụn.
* Tôi đã khai báo đầy đủ và trung thực về tiền sử bệnh lý và da liễu của mình.
* Tôi thừa nhận rằng đây là một quy trình thẩm mỹ, không phải điều trị y tế.
* Tôi hiểu rằng Ivy Beauty & Spa có chính sách **KHÔNG HOÀN TIỀN**.
* Tôi cho phép kỹ thuật viên điều chỉnh liệu trình dựa trên tình trạng da của tôi.
* Tôi hiểu rằng **kết quả có thể thay đổi** và không có sự đảm bảo nào.
          `)
    },
    intakeFields: [
      // 1. Client Info (No Staff Fields)
      { label: { en: 'First Name', vi: 'Tên' }, type: 'text', required: true },
      { label: { en: 'Last Name', vi: 'Họ' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Email', vi: 'Email' }, type: 'text', required: true },
      { label: { en: 'Address', vi: 'Địa chỉ' }, type: 'text', required: false },
      { label: { en: 'Referred By', vi: 'Người giới thiệu' }, type: 'text', required: false },
      { label: { en: 'Assigned Aesthetician', vi: 'KTV phụ trách' }, type: 'staff-select', required: false },

      // 2. Treatment Goals
      { label: 'SECTION: 2. TREATMENT GOALS', type: 'text', required: false },
      {
        label: { en: 'What skin concerns would you like to improve?', vi: 'Mối quan tâm về da' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Acne / Acne Scars', vi: 'Mụn / Sẹo mụn' }, value: 'acne' },
          { label: { en: 'Pigmentation / Melasma', vi: 'Sắc tố / Nám' }, value: 'pigmentation' },
          { label: { en: 'Rosacea / Redness', vi: 'Hồng ban / Đỏ da' }, value: 'rosacea' },
          { label: { en: 'Wrinkles / Fine Lines', vi: 'Nếp nhăn / Rãnh nhăn' }, value: 'wrinkles' },
          { label: { en: 'Anti-Aging / Skin Lifting', vi: 'Chống lão hóa / Nâng cơ' }, value: 'anti_aging' },
          { label: { en: 'Oily Skin / Large Pores', vi: 'Da dầu / Lỗ chân lông to' }, value: 'oily_skin' },
          { label: { en: 'Scalp / Hair Loss', vi: 'Da đầu / Rụng tóc' }, value: 'hair_loss' },
        ]
      },
      { label: { en: 'Other', vi: 'Khác' }, type: 'text', required: false },

      // 3. Medical & Skin History
      { label: 'SECTION: 3. MEDICAL & SKIN HISTORY', type: 'text', required: false },
      { label: { en: 'Do you have allergies?', vi: 'Bạn có bị dị ứng không?' }, type: 'boolean', required: true },
      { label: { en: 'If yes, specify:', vi: 'Nếu có, ghi rõ:' }, type: 'text', required: false },
      {
        label: { en: 'Previous reactions to:', vi: 'Phản ứng trước đây với:' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Food', vi: 'Thực phẩm' }, value: 'food' },
          { label: { en: 'Latex', vi: 'Cao su (Latex)' }, value: 'latex' },
          { label: { en: 'Aloe Vera', vi: 'Nha đam' }, value: 'aloe' },
          { label: { en: 'Aspirin', vi: 'Aspirin' }, value: 'aspirin' },
          { label: { en: 'Hydrocortisone', vi: 'Hydrocortisone' }, value: 'hydrocortisone' },
        ]
      },
      { label: { en: 'Other reactions', vi: 'Phản ứng khác' }, type: 'text', required: false },
      { label: { en: 'Do you have sensitive skin?', vi: 'Da bạn có nhạy cảm không?' }, type: 'boolean', required: true },
      { label: { en: 'Current skin conditions? (e.g. acne, eczema)', vi: 'Tình trạng da hiện tại?' }, type: 'boolean', required: true },
      {
        label: { en: 'Currently using skincare with:', vi: 'Đang dùng sản phẩm chứa:' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Retinol', vi: 'Retinol' }, value: 'retinol' },
          { label: { en: 'Tretinoin', vi: 'Tretinoin' }, value: 'tretinoin' },
          { label: { en: 'AHA/BHA', vi: 'AHA/BHA' }, value: 'acids' },
          { label: { en: 'Benzoyl Peroxide', vi: 'Benzoyl Peroxide' }, value: 'bp' },
        ]
      },
      {
        label: { en: 'Recent treatments in last 4 weeks?', vi: 'Điều trị gần đây (4 tuần)?' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Microneedling', vi: 'Lăn kim' }, value: 'microneedling' },
          { label: { en: 'Laser', vi: 'Laser' }, value: 'laser' },
          { label: { en: 'IPL', vi: 'IPL' }, value: 'ipl' },
          { label: { en: 'Chemical Peel', vi: 'Peel da' }, value: 'chemical_peel' },
        ]
      },
      {
        label: { en: 'Medications you’re currently taking:', vi: 'Thuốc đang dùng:' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Accutane', vi: 'Accutane' }, value: 'accutane' },
          { label: { en: 'Antibiotics', vi: 'Kháng sinh' }, value: 'antibiotics' },
          { label: { en: 'Hormonal / Birth Control', vi: 'Nội tiết / Tránh thai' }, value: 'hormonal' },
          { label: { en: 'Blood Thinners / Aspirin', vi: 'Loãng máu / Aspirin' }, value: 'blood_thinners' },
          { label: { en: 'Antidepressants', vi: 'Thuốc chống trầm cảm' }, value: 'antidepressants' },
        ]
      },
      { label: { en: 'Others medications', vi: 'Thuốc khác' }, type: 'text', required: false },
      { label: { en: 'Ever used Accutane?', vi: 'Đã từng dùng Accutane?' }, type: 'boolean', required: true },
      { label: { en: 'Cosmetic procedures (Botox, filler, surgery)?', vi: 'Thẩm mỹ (Botox, filler, phẫu thuật)?' }, type: 'boolean', required: true },
      { label: { en: 'If yes, Date:', vi: 'Nếu có, ngày:' }, type: 'date', required: false },
      { label: { en: 'Recent tanning or sun exposure?', vi: 'Tắm nắng/Phơi nắng gần đây?' }, type: 'boolean', required: true },
      { label: { en: 'Used self-tanner recently?', vi: 'Dùng kem nhuộm da gần đây?' }, type: 'boolean', required: true },
      { label: { en: 'Other health conditions to disclose', vi: 'Tình trạng sức khỏe khác' }, type: 'text', required: false },

      // 4. Female Clients
      { label: 'SECTION: 4. FEMALE CLIENTS ONLY', type: 'text', required: false },
      {
        label: { en: 'Are you currently:', vi: 'Bạn có đang:' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Pregnant', vi: 'Mang thai' }, value: 'pregnant' },
          { label: { en: 'Breastfeeding', vi: 'Cho con bú' }, value: 'breastfeeding' },
          { label: { en: 'Trying to conceive', vi: 'Đang mong con' }, value: 'trying_conceive' },
        ]
      },
      { label: { en: 'Weeks pregnant (if applicable)', vi: 'Số tuần thai (nếu có)' }, type: 'text', required: false },

      // 5. Skincare Habits
      { label: 'SECTION: 5. SKINCARE HABITS', type: 'text', required: false },
      { label: { en: 'What skincare products are you using?', vi: 'Sản phẩm dưỡng da đang dùng?' }, type: 'textarea', required: false },
      { label: { en: 'Do you use sunscreen daily?', vi: 'Dùng kem chống nắng hàng ngày?' }, type: 'boolean', required: true },
      { label: { en: 'Ever had a reaction to skincare products?', vi: 'Từng bị kích ứng sản phẩm?' }, type: 'boolean', required: true },
      { label: { en: 'Interested in skincare recommendations?', vi: 'Muốn được tư vấn sản phẩm?' }, type: 'boolean', required: true },
      { label: { en: 'Would you prefer your aesthetician wear a mask?', vi: 'Muốn KTV đeo khẩu trang?' }, type: 'boolean', required: true },

      // 6. How did you hear
      { label: 'SECTION: 6. HOW DID YOU HEAR ABOUT US?', type: 'text', required: false },
      {
        label: { en: 'Source', vi: 'Nguồn' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Social Media', vi: 'Mạng xã hội' }, value: 'social' },
          { label: { en: 'Google / Search Engine', vi: 'Google' }, value: 'google' },
          { label: { en: 'Online Ads', vi: 'Quảng cáo online' }, value: 'ads' },
          { label: { en: 'Referral', vi: 'Lời giới thiệu' }, value: 'referral' },
          { label: { en: 'Walk-in / Other', vi: 'Vãng lai / Khác' }, value: 'other' },
        ]
      },

      // 7. Image Consent
      { label: 'SECTION: 7. IMAGE CONSENT', type: 'text', required: false },
      {
        label: { en: 'Select one', vi: 'Chọn một' },
        type: 'select',
        required: true,
        options: [
          { label: { en: 'Yes – Marketing/Education', vi: 'Đồng ý – Marketing/Giáo dục' }, value: 'marketing' },
          { label: { en: 'No – No usage', vi: 'Không đồng ý' }, value: 'no' },
          { label: { en: 'Trust IVY Beauty to use appropriately', vi: 'Tin tưởng Ivy Beauty sử dụng phù hợp' }, value: 'trust' },
        ]
      },

      // Signature
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 6. Hair Removal (Laser & Waxing)
  {
    title: { en: 'Hair Removal Consent Form (Laser & Waxing)', vi: 'Biểu mẫu cam kết Triệt lông (Laser & Waxing)' },
    description: {
      en: createLexicalContent('Consent form for Laser Hair Removal and Waxing services.'),
      vi: createLexicalContent('Biểu mẫu cam kết cho dịch vụ Triệt lông Laser và Waxing.')
    },
    mediaConsentScope: 'none',
    categorySlugs: ['laser-hair-removal', 'waxing'],
    content: {
      en: createLexicalContent(`
### 3. TREATMENT OVERVIEW
**Waxing:** Temporary hair removal that pulls hair from the root.
**Laser Hair Removal:** Uses light energy to permanently reduce hair growth over multiple sessions.
* **Waxing Risks:** Skin lifting, redness, bumps, ingrown hairs.
* **Laser Risks:** Burns, blistering, pigmentation changes (rare), redness/swelling.

### 5. POTENTIAL SIDE EFFECTS & RISKS
* Temporary redness, sensitivity, or mild swelling
* Itching, tingling, or irritation in treated area
* Darkening/lightening of skin (hyper/hypopigmentation)
* Folliculitis (mild inflammation of hair follicles)
* Burns, blistering, or scarring (rare in laser treatments)
* Ingrown hairs or delayed hair regrowth

### 6. CLIENT RESPONSIBILITIES & AFTERCARE
#### Before Treatment:
* Shave the area 24 hours before (laser only)
* Do not wax, tweeze, or epilate for 2–4 weeks before laser
* Avoid sun exposure, tanning, or peels at least 7 days prior
* Ensure skin is clean, dry, and free from lotions/deodorants

#### After Treatment:
* Avoid heat (sauna, hot showers, intense exercise) for 24–48 hours
* Apply SPF 30+ to exposed areas daily
* Do not pick, scrub, or exfoliate the treated area
* Avoid waxing, tweezing, or threading between laser sessions
* Contact the spa for any prolonged or unusual reactions

### 8. INFORMED CONSENT & RELEASE
By signing below, I confirm that:
* All information I provided is accurate and complete
* I understand the **procedure, risks, side effects, and post-care** instructions
* I acknowledge that **results vary**, and multiple sessions may be required
* I release IVY Beauty & Spa and its staff from any liability due to reactions caused by **undisclosed conditions or failure to follow aftercare**
      `),
      vi: createLexicalContent(`
### MÔ TẢ QUY TRÌNH
*   **Waxing:** Loại bỏ lông tạm thời tận gốc. Có thể gây đỏ/châm chích.
*   **Laser:** Giảm lông vĩnh viễn bằng năng lượng ánh sáng. Cần nhiều liệu trình.

### CHỐNG CHỈ ĐỊNH
*   Sử dụng Accutane gần đây (6-12 tháng qua).
*   Cháy nắng, herpes hoặc vết thương hở vùng điều trị.
*   Sử dụng Retin-A/Retinol (3-7 ngày qua).

### RỦI RO
*   **Waxing:** Trầy da, đỏ, lông mọc ngược.
*   **Laser:** Tăng/Giảm sắc tố, bỏng (hiếm), phồng rộp (hiếm).

### CHĂM SÓC SAU ĐIỀU TRỊ
*   Tránh nhiệt (xông hơi, tắm nóng) và quần áo bó sát trong 24-48 giờ.
*   Không tẩy tế bào chết trong 48 giờ.
*   **Laser:** Tránh nắng tuyệt đối vùng điều trị trong 2 tuần.
      `)
    },
    intakeFields: [
      // 1. Staff Use
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'staff-select', required: false },
      {
        label: { en: 'Service Type', vi: 'Loại dịch vụ' },
        type: 'select',
        required: true,
        options: [
          { label: { en: 'Waxing', vi: 'Waxing' }, value: 'waxing' },
          { label: { en: 'Laser Hair Removal', vi: 'Triệt lông Laser' }, value: 'laser' }
        ]
      },
      { label: { en: 'Area Treated', vi: 'Vùng điều trị' }, type: 'text', required: true },

      // 2. Client Info
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Email', vi: 'Email' }, type: 'text', required: true },

      // 4. Medical History
      { label: 'SECTION: 4. MEDICAL HISTORY', type: 'text', required: false },
      {
        label: { en: 'Contraindications Check', vi: 'Kiểm tra chống chỉ định' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'I am using Accutane/Retin-A', vi: 'Tôi đang dùng Accutane/Retin-A' }, value: 'accutane' },
          { label: { en: 'I have a sunburn/open wound', vi: 'Tôi bị cháy nắng/vết thương hở' }, value: 'sunburn' },
          { label: { en: 'I am pregnant/nursing', vi: 'Tôi đang mang thai/cho con bú' }, value: 'pregnancy' },
          { label: { en: 'None of the above', vi: 'Không có mục nào ở trên' }, value: 'none' }
        ]
      },
      { label: { en: 'Any other medical conditions?', vi: 'Tình trạng y tế khác?' }, type: 'text', required: false },

      // 7. Photo Consent
      { label: 'SECTION: 7. PHOTO / MEDIA CONSENT', type: 'text', required: false },
      {
        label: { en: 'Image Consent', vi: 'Đồng ý sử dụng hình ảnh' },
        type: 'select',
        required: true,
        options: [
          { label: { en: 'Yes – Marketing/Education', vi: 'Đồng ý – Marketing/Giáo dục' }, value: 'marketing' },
          { label: { en: 'No – No usage', vi: 'Không đồng ý' }, value: 'no' },
        ]
      },

      // Signature
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 7. Hot Stone Massage
  {
    title: { en: 'Hot Stone Massage Informed Consent', vi: 'Biểu mẫu cam kết Massage Đá nóng' },
    description: {
      en: createLexicalContent('Informed consent for Hot Stone Massage.'),
      vi: createLexicalContent('Biểu mẫu cam kết cho dịch vụ Massage Đá nóng.')
    },
    categorySlugs: ['relaxing-massage'],
    mediaConsentScope: 'none',
    content: {
      en: createLexicalContent(`
### 4. CONTRAINDICATIONS
Hot Stone Massage is not recommended for clients with:
* Diabetic neuropathy or loss of sensation
* High blood pressure (uncontrolled)
* Heart disease or pacemakers
* Recent surgery or open wounds
* Pregnancy (requires special caution)
* Skin conditions aggravated by heat (eczema, psoriasis, burns)

### 5. RISKS & RELEASE
I understand that:
* The stones are heated and may cause **burns or skin irritation** if my heat sensitivity is compromised.
* **Bruising or soreness** may occur after deep tissue work.
* It is my responsibility to **communicate immediately** if the stones are too hot or pressure is uncomfortable.

### 6. INFORMED CONSENT
By signing below, I voluntarily consent to receive Hot Stone Massage. I release IVY Beauty & Spa and its therapists from any liability involved in this service. I confirm that I have disclosed all medical conditions and will communicate my comfort level during the session.
          `),
      vi: createLexicalContent(`
### CHỐNG CHỈ ĐỊNH
Không khuyến khích cho người bị tiểu đường, huyết áp cao, bệnh tim, phẫu thuật gần đây, mang thai hoặc bệnh da liễu nhạy cảm nhiệt.

### RỦI RO & MIỄN TRỪ
Đá nóng có thể gây bỏng hoặc kích ứng. Cần thông báo ngay nếu đá quá nóng. Có thể bị bầm tím hoặc đau nhức sau khi massage.

### ĐỒNG Ý
Tôi tự nguyện đồng ý thực hiện massage đá nóng và miễn trừ trách nhiệm cho IVY Beauty & Spa.
          `)
    },
    intakeFields: [
      // 1. Staff Use
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Therapist Name', vi: 'Tên KTV' }, type: 'staff-select', required: false },
      { label: { en: 'Staff Notes', vi: 'Ghi chú nhân viên' }, type: 'textarea', required: false },

      // 2. Client Info
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },

      // 3. Health Questionnaire
      { label: 'SECTION: 3. HEALTH QUESTIONNAIRE', type: 'text', required: false },
      {
        label: { en: 'Heat Sensitivity: Do you have normal sensation?', vi: 'Cảm giác nhiệt bình thường?' },
        type: 'boolean',
        required: true
      },
      { label: { en: 'High Blood Pressure?', vi: 'Huyết áp cao?' }, type: 'boolean', required: true },
      { label: { en: 'Diabetes?', vi: 'Tiểu đường?' }, type: 'boolean', required: true },
      { label: { en: 'Heart Disease / Pacemaker?', vi: 'Bệnh tim / Máy tạo nhịp?' }, type: 'boolean', required: true },
      { label: { en: 'Skin conditions (Eczema, Psoriasis, Burns)?', vi: 'Bệnh da liễu (Chàm, Vảy nến)?' }, type: 'boolean', required: true },
      { label: { en: 'Open wounds or sores?', vi: 'Vết thương hở?' }, type: 'boolean', required: true },
      { label: { en: 'Recent Surgery?', vi: 'Phẫu thuật gần đây?' }, type: 'boolean', required: true },
      { label: { en: 'Currently Pregnant?', vi: 'Đang mang thai?' }, type: 'boolean', required: true },
      { label: { en: 'Metal Implants?', vi: 'Cấy ghép kim loại?' }, type: 'boolean', required: true },
      { label: { en: 'Taking medication that affects heat sensitivity?', vi: 'Dùng thuốc ảnh hưởng cảm giác nhiệt?' }, type: 'boolean', required: true },

      // Signature
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 8. IPL Laser Treatment
  {
    title: { en: 'IPL Treatment Consent Form', vi: 'Biểu mẫu cam kết điều trị IPL' },
    description: {
      en: createLexicalContent('Consent form for IPL (Intense Pulsed Light) treatments.'),
      vi: createLexicalContent('Biểu mẫu cam kết cho điều trị IPL (Ánh sáng xung cường độ cao).')
    },
    mediaConsentScope: 'none',
    categorySlugs: ['skin-treatment', 'laser-hair-removal'],
    content: {
      en: createLexicalContent(`
### 3. TREATMENT OVERVIEW
**Intense Pulsed Light (IPL)** is a non-invasive light-based therapy that targets various skin concerns by delivering broad-spectrum light into the skin. It is used for:
* Permanent hair reduction
* Treatment of pigmentation (dark spots, freckles)
* Vascular lesions (redness, broken capillaries)
* Acne and skin texture improvement
* Multiple sessions are typically required for best results. Individual results may vary.

### 5. POSSIBLE RISKS & SIDE EFFECTS
* Temporary redness, swelling, warmth, or tenderness
* Itching or mild irritation
* Darkening of treated spots or light crusting
* Temporary pigmentation changes (hyper/hypopigmentation)
* Blistering, burns, or scarring (rare)
* Acne flare-ups (for acne treatments)
* *Adverse effects are rare when pre- and post-care instructions are followed.*

### 6. CLIENT RESPONSIBILITIES & AFTERCARE
#### Before Treatment:
* Shave treatment area 24 hours prior (hair removal only)
* Avoid sun exposure, tanning, waxing, and chemical peels 2 weeks before
* Discontinue use of Retinol, AHA/BHA, or light-sensitizing products 3–5 days prior
* Do not apply lotions, creams, deodorants, or makeup on treatment area

#### After Treatment:
* Avoid direct sun exposure and use SPF 30+ daily
* Do not pick, scratch, or exfoliate treated skin
* Avoid heat, saunas, vigorous exercise for 24–48 hours
* Do not wax or pluck during IPL hair removal course
* Avoid biotin or hair growth stimulants during treatment period

### 8. INFORMED CONSENT & LIABILITY WAIVER
By signing below, I confirm that:
* I have provided complete and accurate health information
* I understand the **nature, purpose, risks, and potential outcomes** of IPL treatment
* I understand that **multiple sessions** may be necessary and results are not guaranteed
* I accept that stopping treatment prematurely may affect final results
      `),
      vi: createLexicalContent(`
### ĐIỀU TRỊ IPL
Ánh sáng xung cường độ cao (IPL) được sử dụng để triệt lông, trẻ hóa da và điều trị mụn.
**Rủi ro:** Khó chịu (cảm giác như thun bắn), đỏ da, sưng, bầm tím, phồng rộp (hiếm), hoặc thay đổi sắc tố.
**Bảo vệ mắt:** Phải đeo kính bảo hộ trong suốt quá trình.

### CHĂM SÓC TRƯỚC/SAU
*   Tránh nắng 4 tuần trước và sau khi điều trị.
*   Không nhuộm da hoặc dùng kem làm nâu da.
*   Không wax hoặc nhổ lông trước khi điều trị (đối với triệt lông).
      `)
    },
    intakeFields: [
      // 1. Staff Use
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Technician', vi: 'Kỹ thuật viên' }, type: 'staff-select', required: false },
      {
        label: { en: 'Treatment Purpose', vi: 'Mục đích điều trị' },
        type: 'select',
        required: true,
        options: [
          { label: { en: 'Hair Removal', vi: 'Triệt lông' }, value: 'hair_removal' },
          { label: { en: 'Rejuvenation', vi: 'Trẻ hóa' }, value: 'rejuvenation' },
          { label: { en: 'Acne Clearance', vi: 'Trị mụn' }, value: 'acne' },
          { label: { en: 'Pigmentation/Vascular', vi: 'Sắc tố/Mạch máu' }, value: 'pigmentation' }
        ]
      },
      { label: { en: 'Parameters (J/cm2, ms, Filter)', vi: 'Thông số kỹ thuật' }, type: 'text', required: false },

      // 2. Client Info
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Email', vi: 'Email' }, type: 'text', required: true },

      // 4. Medical History
      { label: 'SECTION: 4. MEDICAL HISTORY', type: 'text', required: false },
      {
        label: { en: 'Have you had any of these recently?', vi: 'Tiền sử gần đây?' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Sun exposure/Tanning (last 4 weeks)', vi: 'Phơi nắng/Nhuộm da (4 tuần)' }, value: 'sun_exposure' },
          { label: { en: 'Accutane use (last 6 months)', vi: 'Dùng Accutane (6 tháng)' }, value: 'accutane' },
          { label: { en: 'History of seizures (light induced)', vi: 'Tiền sử động kinh (do ánh sáng)' }, value: 'seizures' },
          { label: { en: 'Pregnant or breastfeeding', vi: 'Mang thai/Cho con bú' }, value: 'pregnancy' },
          { label: { en: 'Active infection/Herpes', vi: 'Nhiễm trùng/Herpes đang hoạt động' }, value: 'infection' },
          { label: { en: 'None apply', vi: 'Không có' }, value: 'none' }
        ]
      },
      { label: { en: 'List current medications', vi: 'Thuốc đang dùng' }, type: 'textarea', required: false },

      // 7. Photo Consent
      { label: 'SECTION: 7. PHOTO / MEDIA CONSENT', type: 'text', required: false },
      {
        label: { en: 'Photo Consent', vi: 'Đồng ý chụp ảnh' },
        type: 'select',
        required: true,
        options: [
          { label: { en: 'Internal Use Only', vi: 'Chỉ nội bộ' }, value: 'internal' },
          { label: { en: 'Marketing Allowed', vi: 'Được dùng Marketing' }, value: 'marketing' },
          { label: { en: 'No Photos', vi: 'Không chụp ảnh' }, value: 'no' }
        ]
      },

      // Signature
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },
  // 9. Mesotherapy
  {
    title: { en: 'Mesotherapy Consent Form', vi: 'Biểu mẫu cam kết Mesotherapy' },
    description: {
      en: createLexicalContent('Consent form for Mesotherapy micro-injection treatments.'),
      vi: createLexicalContent('Biểu mẫu cam kết cho liệu trình tiêm vi điểm Mesotherapy.')
    },
    mediaConsentScope: 'marketing',
    categorySlugs: ['skin-treatment', 'relaxation'],
    content: {
      en: createLexicalContent(`
### 3. WHAT IS MESOTHERAPY?
Mesotherapy involves multiple micro-injections of vitamins, enzymes, hormones, and plant extracts to rejuvenate and tighten skin, as well as remove excess fat.

### 5. RISKS & SIDE EFFECTS
*   **Common:** Bruising, selling, redness at injection sites. Stinging or burning sensation.
*   **Rare:** Infection, allergic reaction to ingredients, granulomas (lumps), pigmentation changes.

### 6. POST-CARE INSTRUCTIONS
*   Do not wash the treated area for at least 4-6 hours.
*   Avoid vigorous exercise and hot showers for 24 hours.
*   Avoid sun exposure and use sunscreen.
      `),
      vi: createLexicalContent(`
### MÔ TẢ MESOTHERAPY
Mesotherapy bao gồm nhiều mũi tiêm vi điểm chứa vitamin, enzyme, hormone và chiết xuất thực vật để trẻ hóa và làm săn chắc da, cũng như loại bỏ mỡ thừa.

### RỦI RO
*   **Phổ biến:** Bầm tím, sưng, đỏ tại vị trí tiêm. Cảm giác châm chích hoặc nóng rát.
*   **Hiếm gặp:** Nhiễm trùng, phản ứng dị ứng với thành phần, u hạt (cục u), thay đổi sắc tố.

### CHĂM SÓC SAU ĐIỀU TRỊ
*   Không rửa vùng điều trị ít nhất 4-6 giờ.
*   Tránh tập thể dục mạnh và tắm nước nóng trong 24 giờ.
*   Tránh tiếp xúc ánh nắng và dùng kem chống nắng.
      `)
    },
    intakeFields: [
      // 1. Client Info with standard Staff fields
      { label: { en: 'Record Date', vi: 'Ngày ghi' }, type: 'date', required: true },
      { label: { en: 'Practitioner', vi: 'KTV / Bác sĩ' }, type: 'staff-select', required: false },
      { label: { en: 'Product Used', vi: 'Sản phẩm sử dụng' }, type: 'text', required: true },
      { label: { en: 'Injection Depth/Technique', vi: 'Kỹ thuật / Độ sâu tiêm' }, type: 'text', required: false },

      // Client Info
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },

      // Medical History
      { label: 'SECTION: MEDICAL HISTORY', type: 'text', required: false },
      {
        label: { en: 'Medical Check (Select all that apply)', vi: 'Kiểm tra y tế (Chọn tất cả mục phù hợp)' },
        type: 'checkbox',
        required: false,
        options: [
          { label: { en: 'Pregnancy / Breastfeeding', vi: 'Mang thai / Cho con bú' }, value: 'pregnancy' },
          { label: { en: 'Diabetes', vi: 'Tiểu đường' }, value: 'diabetes' },
          { label: { en: 'Autoimmune Disorders', vi: 'Rối loạn tự miễn' }, value: 'autoimmune' },
          { label: { en: 'Aspirin/Blood Thinner Use', vi: 'Dùng Aspirin/Thuốc loãng máu' }, value: 'blood_thinners' },
          { label: { en: 'Allergies', vi: 'Dị ứng' }, value: 'allergies' },
          { label: { en: 'History of Keloids', vi: 'Tiền sử sẹo lồi' }, value: 'keloids' }
        ]
      },
      { label: { en: 'Allergy Details', vi: 'Chi tiết dị ứng' }, type: 'textarea', required: false },

      // Photo Consent
      { label: 'SECTION: PHOTO CONSENT', type: 'text', required: false },
      {
        label: { en: 'I consent to photos/videos', vi: 'Đồng ý chụp ảnh/video' },
        type: 'checkbox',
        required: true,
        options: [
          { label: { en: 'Internal Use', vi: 'Nội bộ' }, value: 'internal' },
          { label: { en: 'Marketing', vi: 'Marketing' }, value: 'marketing' },
          { label: { en: 'No Photos', vi: 'Không chụp ảnh' }, value: 'no' }
        ]
      },

      // Signature
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  },

  // 10. XERF Treatment
  {
    title: { en: 'XERF Treatment Consent Form', vi: 'Biểu mẫu cam kết điều trị XERF' },
    description: {
      en: createLexicalContent('Comprehensive consent form for XERF (Exosome RF) treatments.'),
      vi: createLexicalContent('Biểu mẫu cam kết toàn diện cho điều trị XERF (Exosome RF).')
    },
    mediaConsentScope: 'none',
    categorySlugs: ['skin-treatment'],
    content: {
      en: createLexicalContent(`
### 3. PRE & POST TREATMENT CARE INSTRUCTIONS
**Pre-Treatment:**
* Avoid sun/tanning 2-4 weeks prior.
* Discontinue retinoids/exfoliants 5-7 days before.
* Drink plenty of water in 24-48 hours prior.
* Inform provider of metal implants/pacemakers.

**Post-Treatment:**
* Mild redness/swelling is normal (1-3 days).
* Do NOT use ice packs directly on skin.
* Use gentle moisturizer and SPF 50+.
* Avoid alcohol-based cosmetics for 1 week.
* Avoid sun exposure.

### 4. GENERAL INFORMED CONSENT
I request and authorize a designated, licensed healthcare professional, using the CYNOSURE LUTRONIC XERF, to perform a procedure on me.
* The nature and effects of the procedure, the risks involved, as well as alternative methods of treatment have been fully explained to me.
* I understand that possible adverse effects may include but are not limited to bleeding, infection, scarring, skin contour irregularities, asymmetry, burns, allergic reaction.
* I understand the importance of pre-treatment and post-treatment instructions and that my failure to comply with these instructions may increase the possibility of complications.
* I certify that I have read the above and fully understand such explanations.
      `),
      vi: createLexicalContent(`
### CHĂM SÓC TRƯỚC/SAU ĐIỀU TRỊ
*   **Trước:** Tránh nắng 2-4 tuần, ngưng retinol 1 tuần. Uống nhiều nước.
*   **Sau:** Đỏ/sưng là bình thường. Không chườm đá. Dùng dưỡng ẩm và chống nắng SPF 50+.

### CAM KẾT ĐỒNG Ý
Tôi ủy quyền sử dụng thiết bị CYNOSURE LUTRONIC XERF. Tôi hiểu các rủi ro bao gồm chảy máu, nhiễm trùng, sẹo, bỏng và thay đổi sắc tố. Tôi hiểu kết quả không được đảm bảo.
      `)
    },
    intakeFields: [
      // 1. Client Info
      { label: { en: 'Full Name', vi: 'Họ và tên' }, type: 'text', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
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
      { label: { en: 'Emergency Contact & Phone', vi: 'Liên hệ khẩn cấp & SĐT' }, type: 'text', required: true },
      {
        label: { en: 'Fitzpatrick Skin Type', vi: 'Loại da Fitzpatrick' },
        type: 'select',
        required: true,
        options: [
          { label: { en: 'Type I-VI (Select)', vi: 'Loại I-VI (Chọn)' }, value: 'select' }
        ]
      },
      { label: { en: 'Treatment Area', vi: 'Vùng điều trị' }, type: 'textarea', required: true },

      // 2. Medical Questionnaire
      { label: 'SECTION: 2. MEDICAL HISTORY QUESTIONNAIRE', type: 'text', required: false },
      { label: { en: 'Chronic Illnesses?', vi: 'Bệnh mãn tính?' }, type: 'boolean', required: true },
      { label: { en: 'Skin Conditions (Eczema, Psoriasis)?', vi: 'Bệnh da liễu?' }, type: 'boolean', required: true },
      { label: { en: 'Under Doctor’s Care?', vi: 'Đang điều trị bác sĩ?' }, type: 'boolean', required: true },
      { label: { en: 'Daily Medications?', vi: 'Thuốc dùng hàng ngày?' }, type: 'boolean', required: true },
      { label: { en: 'Previous Gold Therapy?', vi: 'Từng điều trị Vàng?' }, type: 'boolean', required: true },
      { label: { en: 'Oral Steroids?', vi: 'Steroid đường uống?' }, type: 'boolean', required: true },
      { label: { en: 'Allergies?', vi: 'Dị ứng?' }, type: 'boolean', required: true },
      { label: { en: 'Pregnant/Suspected?', vi: 'Mang thai/Nghi ngờ?' }, type: 'boolean', required: false },
      { label: { en: 'Herpes History?', vi: 'Tiền sử Herpes?' }, type: 'boolean', required: true },
      { label: { en: 'Keloid History?', vi: 'Tiền sử Sẹo lồi?' }, type: 'boolean', required: true },
      { label: { en: 'Light Induced Seizures?', vi: 'Co giật do ánh sáng?' }, type: 'boolean', required: true },
      { label: { en: 'Blood Thinners (last 6 mo)?', vi: 'Thuốc loãng máu?' }, type: 'boolean', required: true },
      { label: { en: 'Accutane (last 12 mo)?', vi: 'Accutane (12 tháng)?' }, type: 'boolean', required: true },
      { label: { en: 'Retin-A (last 6 mo)?', vi: 'Retin-A (6 tháng)?' }, type: 'boolean', required: true },
      { label: { en: 'Recent Sun Exposure?', vi: 'Phơi nắng gần đây?' }, type: 'boolean', required: true },
      { label: { en: 'Permanent Makeup/Tattoos in area?', vi: 'Phun xăm/Hình xăm?' }, type: 'boolean', required: true },
      { label: { en: 'Botox/Fillers in area?', vi: 'Botox/Filler?' }, type: 'boolean', required: true },

      // Signature
      { label: { en: 'Client Signature', vi: 'Chữ ký khách hàng' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true }
    ]
  }
]; // End of forms array

const runSeed = async () => {
  const payload = await getPayloadClient();

  console.log('🌱 Seeding Consent Forms...');

  // Helper to find category ID by slug
  const getCategoryId = async (slug: string) => {
    const result = await payload.find({
      collection: 'categories',
      where: { slug: { equals: slug } },
    });
    return result.docs[0]?.id;
  };

  // Pre-fetch category IDs
  const categoryMap: Record<string, string> = {};
  const neededCategories = [
    'acne-treatment', 'skin-treatment', 'facial-care',
    'relaxing-massage', 'relaxing-head-spa', 'laser-hair-removal', 'waxing'
  ];

  for (const slug of neededCategories) {
    const id = await getCategoryId(slug);
    if (id) categoryMap[slug] = id;
    else console.warn(`⚠️ Category not found: ${slug}`);
  }

  for (const form of forms) {
    try {
      const existing = await payload.find({
        collection: 'consent-forms',
        where: {
          'title.en': { equals: form.title.en }
        }
      });

      // Map category slugs to IDs
      const requiredCategories = form.categorySlugs
        .map(slug => categoryMap[slug])
        .filter(Boolean);

      const commonData = {
        mediaConsentScope: form.mediaConsentScope,
        requiredCategories: requiredCategories.length > 0 ? requiredCategories : undefined,
      };

      if (existing.totalDocs > 0) {
        console.log(`⚠️ Form already exists: ${form.title.en}. Deleting to ensure clean seed...`);
        await payload.delete({
          collection: 'consent-forms',
          id: existing.docs[0].id,
        });
      }

      console.log(`Creating form: ${form.title.en}`);

      const enData = {
        ...commonData,
        title: form.title.en,
        description: form.description.en as any,
        content: form.content.en as any,
        intakeFields: form.intakeFields.map((f: any) => ({
          label: typeof f.label === 'string' ? f.label : f.label.en,
          type: f.type,
          required: f.required,
          options: f.options?.map((o: any) => ({ label: o.label.en, value: o.value })),
          suggestions: f.suggestions?.map((s: any) => ({ text: s.text.en }))
        }))
      };

      const doc = await payload.create({
        collection: 'consent-forms',
        data: enData as any,
        locale: 'en',
      });

      const viData = {
        title: form.title.vi,
        description: form.description.vi as any,
        content: form.content.vi as any,
        intakeFields: doc.intakeFields?.map((f: any, i: number) => {
          const sourceField: any = form.intakeFields[i];
          return {
            id: f.id,
            label: typeof sourceField.label === 'string' ? sourceField.label : sourceField.label.vi,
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
        data: viData as any,
        locale: 'vi',
      });

      console.log(`✅ Created: ${doc.id}`);

    } catch (error) {
      console.error(`❌ Failed to create form: ${form.title.en}`, error);
    }
  }

  console.log('🏁 Seeding complete.');
  process.exit(0);
};

void runSeed();