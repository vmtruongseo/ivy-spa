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
    description: createLexicalContent('Client Intake & Consent Form for Acne Treatment and Chemical Peel procedures.'),
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
        en: createLexicalContent(`
### TREATMENT DESCRIPTION
**Acne Treatment:** May involve cleansing, exfoliation, extraction, LED light, and spot treatment serums to reduce acne and inflammation.
**Chemical Peel:** Uses professional-grade exfoliating acids to improve skin texture, treat acne scars, reduce pigmentation and boost radiance. Peel depth varies per skin condition.

### EXTRACTION NOTICE
Manual extraction involves applying pressure to the skin to remove impurities and acne. Temporary redness or swelling may occur after treatment â€” this is a normal skin reaction. Clients are advised to avoid makeup, events, or exposure to pollution after the procedure.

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
### MÃ” Táº¢ ÄIá»€U TRá»Š
**Äiá»u trá»‹ má»¥n:** CÃ³ thá»ƒ bao gá»“m lÃ m sáº¡ch, táº©y táº¿ bÃ o cháº¿t, náº·n má»¥n, chiáº¿u Ä‘Ã¨n LED vÃ  serum cháº¥m má»¥n Ä‘á»ƒ giáº£m má»¥n vÃ  viÃªm.
**Peel da:** Sá»­ dá»¥ng axit táº©y táº¿ bÃ o cháº¿t chuyÃªn nghiá»‡p Ä‘á»ƒ cáº£i thiá»‡n káº¿t cáº¥u da, trá»‹ sáº¹o má»¥n, giáº£m sáº¯c tá»‘ vÃ  tÄƒng Ä‘á»™ ráº¡ng rá»¡. Äá»™ sÃ¢u cá»§a peel thay Ä‘á»•i tÃ¹y theo tÃ¬nh tráº¡ng da.

### LÆ¯U Ã Vá»€ Náº¶N Má»¤N
Náº·n má»¥n thá»§ cÃ´ng bao gá»“m viá»‡c tÃ¡c Ä‘á»™ng lá»±c lÃªn da Ä‘á»ƒ loáº¡i bá» táº¡p cháº¥t vÃ  nhÃ¢n má»¥n. Äá» hoáº·c sÆ°ng táº¡m thá»i cÃ³ thá»ƒ xáº£y ra sau Ä‘iá»u trá»‹ â€” Ä‘Ã¢y lÃ  pháº£n á»©ng bÃ¬nh thÆ°á»ng cá»§a da. KhÃ¡ch hÃ ng Ä‘Æ°á»£c khuyÃªn trÃ¡nh trang Ä‘iá»ƒm, sá»± kiá»‡n hoáº·c tiáº¿p xÃºc vá»›i Ã´ nhiá»…m sau thá»§ thuáº­t.

### Rá»¦I RO & TÃC Dá»¤NG PHá»¤
* Äá», kÃ­ch á»©ng, bong trÃ³c hoáº·c lá»™t da
* Nháº¡y cáº£m vá»›i Ã¡nh náº¯ng máº·t trá»i vÃ  sáº£n pháº©m dÆ°á»¡ng da
* CÃ³ thá»ƒ thay Ä‘á»•i sáº¯c tá»‘ hoáº·c bÃ¹ng phÃ¡t má»¥n
* Nguy cÆ¡ pháº£n á»©ng dá»‹ á»©ng hoáº·c lÃ¢u lÃ nh náº¿u khÃ´ng tuÃ¢n thá»§ chÄƒm sÃ³c sau Ä‘iá»u trá»‹

### TRÃCH NHIá»†M KHÃCH HÃ€NG & CHÄ‚M SÃ“C SAU ÄIá»€U TRá»Š
* TrÃ¡nh tiáº¿p xÃºc Ã¡nh náº¯ng vÃ  luÃ´n dÃ¹ng kem chá»‘ng náº¯ng
* KhÃ´ng cáº¡y hoáº·c táº©y táº¿ bÃ o cháº¿t vÃ¹ng da Ä‘iá»u trá»‹
* Chá»‰ sá»­ dá»¥ng sáº£n pháº©m Ä‘Æ°á»£c khuyáº¿n nghá»‹
* TrÃ¡nh Ä‘á»• má»“ hÃ´i, xÃ´ng hÆ¡i hoáº·c táº¯m nÆ°á»›c nÃ³ng trong 24-48 giá»

### CAM Káº¾T & MIá»„N TRá»ª TRÃCH NHIá»†M
* TÃ´i xÃ¡c nháº­n táº¥t cáº£ thÃ´ng tin cung cáº¥p lÃ  chÃ­nh xÃ¡c.
* TÃ´i hiá»ƒu báº£n cháº¥t, rá»§i ro vÃ  káº¿t quáº£ mong Ä‘á»£i cá»§a phÆ°Æ¡ng phÃ¡p Ä‘iá»u trá»‹ Ä‘Ã£ chá»n.
* TÃ´i miá»…n trá»« Ivy Spa & Beauty vÃ  nhÃ¢n viÃªn khá»i trÃ¡ch nhiá»‡m Ä‘á»‘i vá»›i báº¥t ká»³ pháº£n á»©ng hoáº·c káº¿t quáº£ nÃ o do tÃ¬nh tráº¡ng khÃ´ng Ä‘Æ°á»£c tiáº¿t lá»™ hoáº·c khÃ´ng tuÃ¢n thá»§ chÄƒm sÃ³c sau Ä‘iá»u trá»‹.
* TÃ´i hiá»ƒu káº¿t quáº£ cÃ³ thá»ƒ thay Ä‘á»•i vÃ  cÃ³ thá»ƒ cáº§n nhiá»u liá»‡u trÃ¬nh.
    `)
    `), [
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
        label: Photo/Media Consent,
        type: 'checkbox',
        required: true,
        options: [
            { label: Internal records only, value: 'internal' },
            { label: Marketing and educational purposes, value: 'marketing' },
            { label: I do NOT consent, value: 'no_consent' }
        ]
      },
      { label: Client Signature, type: 'text', required: true },
      { label: Date, type: 'date', required: true }
    ]
  },

  // 2. BOTOX & FILLER
  {
    title: Botox & Dermal Filler Consent Form,
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Botox and Dermal Filler procedures.'),
        vi: createLexicalContent('Phiáº¿u thÃ´ng tin khÃ¡ch hÃ ng vÃ  cam káº¿t cho cÃ¡c quy trÃ¬nh Botox vÃ  Filler.')
    },
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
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
### MÃ” Táº¢ ÄIá»€U TRá»Š
**Botox:** Hoáº¡t Ä‘á»™ng báº±ng cÃ¡ch thÆ° giÃ£n táº¡m thá»i cÃ¡c cÆ¡ Ä‘Æ°á»£c chá»n Ä‘á»ƒ giáº£m náº¿p nhÄƒn vÃ  Ä‘Æ°á»ng nhÄƒn.
**Filler:** ThÃªm thá»ƒ tÃ­ch vÃ  Ä‘Æ°á»ng nÃ©t báº±ng gel tiÃªm (vÃ­ dá»¥: axit hyaluronic).

### HIá»‚U BIáº¾T Vá»€ QUY TRÃŒNH & Ká»² Vá»ŒNG
* Káº¿t quáº£ lÃ  táº¡m thá»i: Botox kÃ©o dÃ i 3-4 thÃ¡ng, filler cÃ³ thá»ƒ kÃ©o dÃ i 6-12 thÃ¡ng
* Káº¿t quáº£ thay Ä‘á»•i tÃ¹y theo tuá»•i tÃ¡c, lá»‘i sá»‘ng, chuyá»ƒn hÃ³a vÃ  sáº£n pháº©m Ä‘Æ°á»£c dÃ¹ng
* CÃ³ thá»ƒ cáº§n nhiá»u liá»‡u trÃ¬nh Ä‘á»ƒ Ä‘áº¡t hoáº·c duy trÃ¬ káº¿t quáº£ mong muá»‘n
* KhÃ´ng cÃ³ Ä‘áº£m báº£o nÃ o vá» káº¿t quáº£ cá»¥ thá»ƒ

### TÃC Dá»¤NG PHá»¤ & BIáº¾N CHá»¨NG CÃ“ THá»‚ CÃ“
* Äá», sÆ°ng hoáº·c báº§m tÃ­m táº¡i vá»‹ trÃ­ tiÃªm
* Äau nhá»©c, ngá»©a hoáº·c cá»¥c nhá»
* Äau Ä‘áº§u, triá»‡u chá»©ng giá»‘ng cÃºm (Botox)
* Báº¥t Ä‘á»‘i xá»©ng hoáº·c hiá»‡u chá»‰nh quÃ¡/khÃ´ng Ä‘á»§
* Nhiá»…m trÃ¹ng hoáº·c lÃ nh thÆ°Æ¡ng cháº­m
* Pháº£n á»©ng dá»‹ á»©ng hoáº·c táº¯c máº¡ch (hiáº¿m gáº·p, chá»‰ filler)

### HÆ¯á»šNG DáºªN TRÆ¯á»šC & SAU ÄIá»€U TRá»Š
**TrÆ°á»›c Ä‘iá»u trá»‹:**
* TrÃ¡nh rÆ°á»£u, aspirin, NSAIDs, dáº§u cÃ¡ hoáº·c Vitamin E trong 48 giá» trÆ°á»›c
* TrÃ¡nh thá»§ thuáº­t nha khoa 2 tuáº§n trÆ°á»›c/sau filler

**Sau Ä‘iá»u trá»‹:**
* KhÃ´ng cháº¡m, massage hoáº·c tÃ¡c Ä‘á»™ng lá»±c lÃªn vÃ¹ng Ä‘iá»u trá»‹ trong 6-24 giá»
* TrÃ¡nh táº­p thá»ƒ dá»¥c máº¡nh, nhiá»‡t (xÃ´ng hÆ¡i/hÆ¡i nÆ°á»›c) vÃ  rÆ°á»£u trong 24-48 giá»
* Giá»¯ tháº³ng ngÆ°á»i 4 giá» sau Botox
* ChÆ°á»m láº¡nh náº¿u cáº§n cho sÆ°ng hoáº·c báº§m tÃ­m
* TrÃ¡nh facial, massage hoáº·c laser á»Ÿ vÃ¹ng Ä‘iá»u trá»‹ Ã­t nháº¥t 1 tuáº§n

### CAM Káº¾T & MIá»„N TRá»ª TRÃCH NHIá»†M
* TÃ´i Ä‘Ã£ Ä‘á»c vÃ  hiá»ƒu báº£n cháº¥t, lá»£i Ã­ch, rá»§i ro, lá»±a chá»n thay tháº¿ vÃ  yÃªu cáº§u chÄƒm sÃ³c sau
* TÃ´i tá»± nguyá»‡n Ä‘á»“ng Ã½ tiÃªm Botulinum Toxin vÃ /hoáº·c Dermal Filler
* TÃ´i hiá»ƒu Ä‘Ã¢y lÃ  thá»§ thuáº­t tháº©m má»¹ vÃ  khÃ´ng cáº§n thiáº¿t vá» máº·t y táº¿
* TÃ´i hiá»ƒu khÃ´ng hoÃ n tiá»n cho cÃ¡c liá»‡u trÃ¬nh Ä‘Ã£ hoÃ n thÃ nh
* TÃ´i miá»…n trá»« Ivy Spa & Beauty vÃ  nhÃ¢n viÃªn khá»i trÃ¡ch nhiá»‡m liÃªn quan Ä‘áº¿n káº¿t quáº£ báº¥t lá»£i tá»« tÃ¬nh tráº¡ng khÃ´ng tiáº¿t lá»™ hoáº·c khÃ´ng tuÃ¢n thá»§ chÄƒm sÃ³c sau
    `)
    `), [
      { label: Staff Notes, type: 'textarea', required: false },
      { label: Record Date, type: 'date', required: true },
      { label: Practitioner, type: 'text', required: false },
      {
        label: Treatment Performed,
        type: 'checkbox',
        required: true,
        options: [
          { label: Botox / Dysport (Botulinum Toxin), value: 'botox' },
          { label: Hyaluronic Acid Filler, value: 'filler' }
        ]
      },
      { label: Treatment Area(s), type: 'text', required: false },
      { label: Batch / Lot Number, type: 'text', required: false },
      { label: Full Name, type: 'text', required: true },
      { label: Phone Number, type: 'text', required: true },
      { label: Email Address, type: 'text', required: true },
      { label: Date of Birth, type: 'date', required: true },
      { label: Date of Treatment, type: 'date', required: true },
      {
        label: Medical History (Check all that apply),
        type: 'checkbox',
        required: false,
        options: [
          { label: Pregnant or breastfeeding, value: 'pregnancy' },
          { label: History of severe allergies or anaphylaxis, value: 'allergies' },
          { label: Allergies to lidocaine, botulinum toxin, or dermal fillers, value: 'drug_allergies' },
          { label: Neuromuscular disorders (myasthenia gravis, ALS), value: 'neuromuscular' },
          { label: Autoimmune diseases or immunosuppressive therapy, value: 'autoimmune' },
          { label: Blood-thinning medications or bleeding disorders, value: 'blood_thinners' },
          { label: History of cold sores (herpes simplex), value: 'herpes' },
          { label: Facial surgery, trauma, or implants, value: 'facial_surgery' },
          { label: Dental procedures within 2 weeks, value: 'dental' },
          { label: Skin infections, rashes, or acne in treatment area, value: 'skin_infections' },
          { label: Previous Botox/Filler complications, value: 'previous_complications' }
        ]
      },
      { label: If any checked, please explain, type: 'textarea', required: false },
      {
        label: Photo/Media Consent,
        type: 'checkbox',
        required: true,
        options: [
            { label: Internal medical records only, value: 'internal' },
            { label: Marketing and educational purposes, value: 'marketing' },
            { label: I do NOT consent, value: 'no_consent' }
        ]
      },
      { label: Client Signature, type: 'text', required: true },
      { label: Date, type: 'date', required: true }
    ]
  },

  // 3. CO2 FRACTIONAL LASER
  {
    title: CO2 Fractional Laser Consent Form,
    description: {
        en: createLexicalContent('Client Intake & Consent Form for CO2 Fractional Laser treatment.'),
        vi: createLexicalContent('Phiáº¿u thÃ´ng tin khÃ¡ch hÃ ng vÃ  cam káº¿t cho Ä‘iá»u trá»‹ Laser CO2 Fractional.')
    },
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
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
### MÃ” Táº¢ ÄIá»€U TRá»Š
TÃ´i, ngÆ°á»i kÃ½ tÃªn dÆ°á»›i Ä‘Ã¢y, hiá»ƒu ráº±ng tÃ´i Ä‘ang thá»±c hiá»‡n Ä‘iá»u trá»‹ Laser CO2 Fractional Ä‘á»ƒ cáº£i thiá»‡n káº¿t cáº¥u da, giáº£m sáº¹o má»¥n, náº¿p nhÄƒn vÃ  sáº¯c tá»‘. Thá»§ thuáº­t nÃ y Ä‘Æ°a cÃ¡c cá»™t nÄƒng lÆ°á»£ng laser vi Ä‘iá»ƒm vÃ o da Ä‘á»ƒ kÃ­ch thÃ­ch sáº£n sinh collagen vÃ  tÃ¡i táº¡o da. CÃ³ thá»ƒ cáº§n nhiá»u liá»‡u trÃ¬nh Ä‘á»ƒ Ä‘áº¡t káº¿t quáº£ tá»‘i Æ°u.

### Rá»¦I RO & TÃC Dá»¤NG PHá»¤
TÃ´i hiá»ƒu ráº±ng máº·c dÃ¹ Ä‘iá»u trá»‹ Laser CO2 Fractional nÃ³i chung lÃ  an toÃ n, cÃ¡c tÃ¡c dá»¥ng phá»¥ cÃ³ thá»ƒ bao gá»“m:
* Äá», sÆ°ng hoáº·c khÃ³ chá»‹u
* Bong trÃ³c, khÃ´ hoáº·c Ä‘Ã³ng váº£y trong quÃ¡ trÃ¬nh lÃ nh thÆ°Æ¡ng
* TÄƒng sáº¯c tá»‘ hoáº·c giáº£m sáº¯c tá»‘
* Nguy cÆ¡ nhiá»…m trÃ¹ng hoáº·c Ä‘á»ƒ láº¡i sáº¹o (hiáº¿m gáº·p)
* BÃ¹ng phÃ¡t má»¥n rá»™p náº¿u cÃ³ cÆ¡ Ä‘á»‹a

### TRÃCH NHIá»†M KHÃCH HÃ€NG & CHÄ‚M SÃ“C SAU ÄIá»€U TRá»Š
TÃ´i Ä‘á»“ng Ã½ tuÃ¢n thá»§ má»i hÆ°á»›ng dáº«n sau Ä‘iá»u trá»‹:
* TrÃ¡nh tiáº¿p xÃºc Ã¡nh náº¯ng vÃ  bÃ´i kem chá»‘ng náº¯ng SPF 30+ sau khi lÃ nh
* Chá»‰ sá»­ dá»¥ng cÃ¡c sáº£n pháº©m dÆ°á»¡ng da dá»‹u nháº¹ Ä‘Æ°á»£c khuyáº¿n nghá»‹
* Giá»¯ vÃ¹ng da sáº¡ch sáº½ vÃ  Ä‘á»§ áº©m
* KhÃ´ng cáº¡y, bÃ³c hoáº·c gÃ£i da
TÃ´i hiá»ƒu ráº±ng thá»i gian nghá»‰ dÆ°á»¡ng cÃ³ thá»ƒ thay Ä‘á»•i tá»« 3-10 ngÃ y tÃ¹y thuá»™c vÃ o Ä‘á»™ sÃ¢u Ä‘iá»u trá»‹.

### CAM Káº¾T & MIá»„N TRá»ª TRÃCH NHIá»†M
* TÃ´i xÃ¡c nháº­n má»i thÃ´ng tin cung cáº¥p lÃ  chÃ­nh xÃ¡c.
* TÃ´i hiá»ƒu báº£n cháº¥t, rá»§i ro vÃ  cÃ¡c lá»±a chá»n thay tháº¿ cá»§a phÆ°Æ¡ng phÃ¡p Ä‘iá»u trá»‹ nÃ y.
* TÃ´i miá»…n trá»« Ivy Spa & Beauty vÃ  nhÃ¢n viÃªn khá»i trÃ¡ch nhiá»‡m Ä‘á»‘i vá»›i báº¥t ká»³ káº¿t quáº£ báº¥t lá»£i nÃ o náº¿u khÃ´ng tuÃ¢n thá»§ chÄƒm sÃ³c sau Ä‘iá»u trá»‹ hoáº·c khÃ´ng tiáº¿t lá»™ tÃ¬nh tráº¡ng sá»©c khá»e.
* TÃ´i hiá»ƒu khÃ´ng cÃ³ Ä‘áº£m báº£o nÃ o vá» káº¿t quáº£.
    `)
    `), [
      { label: Staff Notes, type: 'textarea', required: false },
      { label: Record Date, type: 'date', required: true },
      { label: Technician, type: 'text', required: false },
      { label: Full Name, type: 'text', required: true },
      { label: Phone Number, type: 'text', required: true },
      { label: Email Address, type: 'text', required: true },
      { label: Date of Birth, type: 'date', required: true },
      { label: Date of Treatment, type: 'date', required: true },
      {
        label: Medical History (Check all that apply),
        type: 'checkbox',
        required: false,
        options: [
          { label: Cold sores/herpes, value: 'herpes' },
          { label: Diabetes, value: 'diabetes' },
          { label: Accutane/Retinol (last 6 months), value: 'accutane_retinol' },
          { label: Blood thinners, value: 'blood_thinners' },
          { label: Keloid scarring, value: 'keloids' },
          { label: Pregnant/Breastfeeding, value: 'pregnancy' },
          { label: Recent tanning/sunburn, value: 'tanning' },
          { label: History of skin cancer or abnormal pigmentation, value: 'skin_cancer' }
        ]
      },
      { label: If any are checked, please describe, type: 'textarea', required: false },
      {
        label: Photo/Media Consent,
        type: 'checkbox',
        required: true,
        options: [
            { label: Internal records only, value: 'internal' },
            { label: Marketing and educational purposes, value: 'marketing' },
            { label: I do NOT consent, value: 'no_consent' }
        ]
      },
      { label: Client Signature, type: 'text', required: true },
      { label: Date, type: 'date', required: true }
    ]
  },

  // 4. FACIAL TREATMENT
  {
    title: Facial Treatment Consent Form,
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Facial Treatment procedures.'),
        vi: createLexicalContent('Phiáº¿u thÃ´ng tin khÃ¡ch hÃ ng vÃ  cam káº¿t cho cÃ¡c quy trÃ¬nh Ä‘iá»u trá»‹ da máº·t.')
    },
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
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
### MÃ” Táº¢ ÄIá»€U TRá»Š
TÃ´i hiá»ƒu ráº±ng tÃ´i Ä‘ang thá»±c hiá»‡n Ä‘iá»u trá»‹ da máº·t Ä‘á»ƒ giáº£i quyáº¿t cÃ¡c váº¥n Ä‘á» vá» da vÃ  cáº£i thiá»‡n sá»©c khá»e lÃ n da. Äiá»u nÃ y cÃ³ thá»ƒ bao gá»“m lÃ m sáº¡ch, táº©y táº¿ bÃ o cháº¿t, chiáº¿t táº©y, Ä‘áº¯p máº·t vÃ  cÃ¡c phÆ°Æ¡ng phÃ¡p Ä‘iá»u trá»‹ chuyÃªn biá»‡t dá»±a trÃªn loáº¡i da vÃ  má»¥c tiÃªu cá»§a tÃ´i.

### Má»¤C TIÃŠU ÄIá»€U TRá»Š
CÃ¡c váº¥n Ä‘á» vá» da phá»• biáº¿n cÃ³ thá»ƒ Ä‘Æ°á»£c giáº£i quyáº¿t bao gá»“m má»¥n, sáº¯c tá»‘, náº¿p nhÄƒn, da dáº§u vÃ  chá»‘ng lÃ£o hÃ³a. Káº¿t quáº£ thay Ä‘á»•i dá»±a trÃªn tÃ¬nh tráº¡ng da cÃ¡ nhÃ¢n vÃ  káº¿ hoáº¡ch Ä‘iá»u trá»‹.

### Rá»¦I RO & TÃC Dá»¤NG PHá»¤
TÃ´i hiá»ƒu ráº±ng cÃ¡c phÆ°Æ¡ng phÃ¡p Ä‘iá»u trá»‹ da máº·t nÃ³i chung lÃ  an toÃ n nhÆ°ng cÃ³ thá»ƒ bao gá»“m cÃ¡c tÃ¡c dá»¥ng phá»¥ táº¡m thá»i nhÆ°:
* Äá» nháº¹ hoáº·c kÃ­ch á»©ng
* KhÃ´ hoáº·c bong trÃ³c
* Má»¥n táº¡m thá»i
* Nháº¡y cáº£m vá»›i sáº£n pháº©m

### TRÃCH NHIá»†M KHÃCH HÃ€NG
* Tiáº¿t lá»™ táº¥t cáº£ tiá»n sá»­ bá»‡nh lÃ½ vÃ  thuá»‘c Ä‘ang dÃ¹ng
* TuÃ¢n thá»§ hÆ°á»›ng dáº«n trÆ°á»›c vÃ  sau Ä‘iá»u trá»‹
* ThÃ´ng bÃ¡o cho nhÃ¢n viÃªn vá» báº¥t ká»³ dá»‹ á»©ng hoáº·c nháº¡y cáº£m nÃ o
* Duy trÃ¬ ká»³ vá»ng thá»±c táº¿ vá» káº¿t quáº£

### CAM Káº¾T & MIá»„N TRá»ª TRÃCH NHIá»†M
* TÃ´i xÃ¡c nháº­n má»i thÃ´ng tin cung cáº¥p lÃ  chÃ­nh xÃ¡c vÃ  Ä‘áº§y Ä‘á»§.
* TÃ´i hiá»ƒu báº£n cháº¥t cá»§a cÃ¡c phÆ°Æ¡ng phÃ¡p Ä‘iá»u trá»‹ da máº·t vÃ  káº¿t quáº£ tiá»m nÄƒng.
* TÃ´i miá»…n trá»« IVY Beauty & Spa khá»i trÃ¡ch nhiá»‡m Ä‘á»‘i vá»›i cÃ¡c pháº£n á»©ng Ä‘iá»u trá»‹ mong Ä‘á»£i.
* TÃ´i hiá»ƒu khÃ´ng cÃ³ Ä‘áº£m báº£o nÃ o vá» káº¿t quáº£.
    `)
    `), [
      { label: Staff Notes, type: 'textarea', required: false },
      { label: Record Date, type: 'date', required: true },
      { label: Technician, type: 'text', required: false },
      { label: Full Name, type: 'text', required: true },
      { label: Phone Number, type: 'text', required: true },
      { label: Email Address, type: 'text', required: true },
      { label: Date of Birth, type: 'date', required: true },
      { label: Date of Treatment, type: 'date', required: true },
      {
        label: Treatment Goals (Check all that apply),
        type: 'checkbox',
        required: false,
        options: [
          { label: Acne / Acne Scars, value: 'acne_scars' },
          { label: Pigmentation / Melasma, value: 'pigmentation' },
          { label: Rosacea / Redness, value: 'rosacea' },
          { label: Wrinkles / Fine Lines, value: 'wrinkles' },
          { label: Anti-Aging / Skin Lifting, value: 'anti_aging' },
          { label: Oily Skin / Large Pores, value: 'oily_skin' },
          { label: Scalp / Hair Loss, value: 'scalp' }
        ]
      },
      { label: Other treatment goals, type: 'textarea', required: false },
      { label: Do you have allergies?, type: 'radio', required: true, options: [
        { label: No, value: 'no' },
        { label: Yes, value: 'yes' }
      ]},
      { label: If yes, specify allergies, type: 'textarea', required: false },
      {
        label: Previous reactions to,
        type: 'checkbox',
        required: false,
        options: [
          { label: Food, value: 'food' },
          { label: Latex, value: 'latex' },
          { label: Aloe Vera, value: 'aloe' },
          { label: Aspirin, value: 'aspirin' },
          { label: Hydrocortisone, value: 'hydrocortisone' }
        ]
      },
      { label: Other reactions, type: 'textarea', required: false },
      { label: Do you have sensitive skin?, type: 'radio', required: true, options: [
        { label: Yes, value: 'yes' },
        { label: No, value: 'no' }
      ]},
      { label: Current skin conditions (e.g. acne, eczema), type: 'textarea', required: false },
      {
        label: Currently using skincare with,
        type: 'checkbox',
        required: false,
        options: [
          { label: Retinol, value: 'retinol' },
          { label: Tretinoin, value: 'tretinoin' },
          { label: AHA/BHA, value: 'aha_bha' },
          { label: Benzoyl Peroxide, value: 'benzoyl' },
          { label: None, value: 'none' }
        ]
      },
      {
        label: Recent treatments in last 4 weeks,
        type: 'checkbox',
        required: false,
        options: [
          { label: Microneedling, value: 'microneedling' },
          { label: Laser, value: 'laser' },
          { label: IPL, value: 'ipl' },
          { label: Chemical Peel, value: 'chemical_peel' },
          { label: None, value: 'none' }
        ]
      },
      {
        label: Medications currently taking,
        type: 'checkbox',
        required: false,
        options: [
          { label: Accutane, value: 'accutane' },
          { label: Antibiotics, value: 'antibiotics' },
          { label: Hormonal/Birth Control, value: 'hormonal' },
          { label: Blood Thinners/Aspirin, value: 'blood_thinners' },
          { label: Antidepressants/Mood Regulators, value: 'antidepressants' }
        ]
      },
      { label: Other medications, type: 'textarea', required: false },
      { label: Ever used Accutane?, type: 'radio', required: true, options: [
        { label: Yes, value: 'yes' },
        { label: No, value: 'no' }
      ]},
      { label: Cosmetic procedures (Botox, filler, surgery)?, type: 'radio', required: true, options: [
        { label: Yes, value: 'yes' },
        { label: No, value: 'no' }
      ]},
      { label: If yes, date of last procedure, type: 'date', required: false },
      { label: Recent tanning or sun exposure?, type: 'radio', required: true, options: [
        { label: Yes, value: 'yes' },
        { label: No, value: 'no' }
      ]},
      { label: Used self-tanner recently?, type: 'radio', required: true, options: [
        { label: Yes, value: 'yes' },
        { label: No, value: 'no' }
      ]},
      { label: If yes, type of self-tanner, type: 'text', required: false },
      { label: Other health conditions to disclose, type: 'textarea', required: false },
      { label: Are you pregnant, breastfeeding, or trying to conceive?, type: 'radio', required: true, options: [
        { label: Pregnant, value: 'pregnant' },
        { label: Breastfeeding, value: 'breastfeeding' },
        { label: Trying to conceive, value: 'trying' },
        { label: None, value: 'none' }
      ]},
      { label: If pregnant, how many weeks?, type: 'text', required: false },
      { label: What skincare products are you using?, type: 'textarea', required: false },
      { label: Do you use sunscreen daily?, type: 'radio', required: true, options: [
        { label: Yes, value: 'yes' },
        { label: No, value: 'no' }
      ]},
      { label: Ever had a reaction to skincare products?, type: 'radio', required: true, options: [
        { label: Yes, value: 'yes' },
        { label: No, value: 'no' }
      ]},
      { label: Interested in skincare recommendations?, type: 'radio', required: true, options: [
        { label: Yes, value: 'yes' },
        { label: No, value: 'no' }
      ]},
      { label: Would you prefer your aesthetician wear a mask during treatment?, type: 'radio', required: true, options: [
        { label: Yes, value: 'yes' },
        { label: No, value: 'no' }
      ]},
      {
        label: How did you hear about us?,
        type: 'radio',
        required: true,
        options: [
          { label: Social Media (Instagram, TikTok, Facebook), value: 'social_media' },
          { label: Google/Search Engine, value: 'google' },
          { label: Online Ads, value: 'ads' },
          { label: Referral from friend/client, value: 'referral' },
          { label: Walk-in/Other, value: 'walk_in' }
        ]
      },
      { label: If referral, friend/client name, type: 'text', required: false },
      {
        label: Photo/Media Consent,
        type: 'radio',
        required: true,
        options: [
            { label: Yes â€“ I allow IVY Beauty & Spa to use my before & after images for marketing/education, value: 'yes' },
            { label: No â€“ I do not consent to any image usage, value: 'no' },
            { label: I trust IVY Beauty & Spa to use my images appropriately and respectfully, value: 'trust' }
        ]
      },
      { label: Client Signature, type: 'text', required: true },
      { label: Date, type: 'date', required: true }
    ]
  },

  // 5. BODY MASSAGE & HEAD SPA
  {
    title: Body Massage & Head Spa Consent Form,
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Body Massage and Traditional Head Spa procedures.'),
        vi: createLexicalContent('Phiáº¿u thÃ´ng tin khÃ¡ch hÃ ng vÃ  cam káº¿t cho cÃ¡c quy trÃ¬nh massage cÆ¡ thá»ƒ vÃ  spa Ä‘áº§u truyá»n thá»‘ng.')
    },
    mediaConsentScope: 'none',
    content: createLexicalContent(`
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
### MÃ” Táº¢ ÄIá»€U TRá»Š
TÃ´i hiá»ƒu ráº±ng tÃ´i Ä‘ang thá»±c hiá»‡n cÃ¡c phÆ°Æ¡ng phÃ¡p massage cÆ¡ thá»ƒ vÃ /hoáº·c spa Ä‘áº§u truyá»n thá»‘ng. CÃ¡c dá»‹ch vá»¥ nÃ y bao gá»“m cháº¡m chá»¯a trá»‹ chuyÃªn nghiá»‡p, sá»­ dá»¥ng sáº£n pháº©m cáº¥p spa, nÆ°á»›c (cho spa Ä‘áº§u) vÃ  ká»¹ thuáº­t thá»§ cÃ´ng Ä‘á»ƒ thÃºc Ä‘áº©y sá»± thÆ° giÃ£n vÃ  sá»©c khá»e.

### LOáº I ÄIá»€U TRá»Š
* Massage CÆ¡ thá»ƒ: Ká»¹ thuáº­t massage chá»¯a trá»‹ Ä‘á»ƒ thÆ° giÃ£n vÃ  giáº£m cÄƒng cÆ¡
* Spa Äáº§u: Massage Ä‘áº§u truyá»n thá»‘ng vá»›i nÆ°á»›c, dáº§u vÃ  ká»¹ thuáº­t thá»§ cÃ´ng
* Cáº£ hai dá»‹ch vá»¥ cÃ³ thá»ƒ káº¿t há»£p Ä‘á»ƒ cÃ³ tráº£i nghiá»‡m wellness hoÃ n chá»‰nh

### Rá»¦I RO & TÃC Dá»¤NG PHá»¤
TÃ´i hiá»ƒu ráº±ng cÃ¡c phÆ°Æ¡ng phÃ¡p Ä‘iá»u trá»‹ nÃ y nÃ³i chung lÃ  an toÃ n nhÆ°ng cÃ³ thá»ƒ bao gá»“m cÃ¡c tÃ¡c dá»¥ng phá»¥ táº¡m thá»i nhÆ°:
* Äau nháº¹ hoáº·c nháº¡y cáº£m sau Ä‘iá»u trá»‹
* Má»‡t má»i hoáº·c buá»“n ngá»§ táº¡m thá»i
* NÆ°á»›c vÃ o tai (spa Ä‘áº§u) - sáº½ Ä‘Æ°á»£c lÃ m sáº¡ch bá»Ÿi ká»¹ thuáº­t viÃªn
* Pháº£n á»©ng dá»‹ á»©ng vá»›i sáº£n pháº©m (hiáº¿m gáº·p)

### TRÃCH NHIá»†M KHÃCH HÃ€NG
* Tiáº¿t lá»™ táº¥t cáº£ thÃ´ng tin sá»©c khá»e liÃªn quan vÃ  dá»‹ á»©ng
* ThÃ´ng bÃ¡o cho ká»¹ thuáº­t viÃªn vá» báº¥t ká»³ khÃ³ chá»‹u nÃ o trong quÃ¡ trÃ¬nh Ä‘iá»u trá»‹
* TuÃ¢n thá»§ lá»i khuyÃªn chÄƒm sÃ³c sau Ä‘iá»u trá»‹
* Hiá»ƒu ráº±ng khÄƒn che sáº½ Ä‘Æ°á»£c sá»­ dá»¥ng Ä‘á»ƒ Ä‘áº£m báº£o quyá»n riÃªng tÆ° vÃ  thoáº£i mÃ¡i

### CAM Káº¾T & MIá»„N TRá»ª TRÃCH NHIá»†M
* TÃ´i xÃ¡c nháº­n má»i thÃ´ng tin cung cáº¥p lÃ  chÃ­nh xÃ¡c vÃ  Ä‘áº§y Ä‘á»§.
* TÃ´i hiá»ƒu báº£n cháº¥t cá»§a cÃ¡c dá»‹ch vá»¥ massage vÃ  spa Ä‘áº§u.
* TÃ´i Ä‘á»“ng Ã½ vá»›i viá»‡c cháº¡m cáº§n thiáº¿t má»™t cÃ¡ch chuyÃªn nghiá»‡p.
* TÃ´i miá»…n trá»« IVY Beauty & Spa khá»i trÃ¡ch nhiá»‡m Ä‘á»‘i vá»›i cÃ¡c pháº£n á»©ng Ä‘iá»u trá»‹ mong Ä‘á»£i.
* TÃ´i hiá»ƒu khÃ´ng cÃ³ tuyÃªn bá»‘ y táº¿ nÃ o vá» cÃ¡c dá»‹ch vá»¥ wellness nÃ y.
    `)
    `), [
      { label: Staff Notes, type: 'textarea', required: false },
      { label: Record Date, type: 'date', required: true },
      { label: Technician, type: 'text', required: false },
      {
        label: Treatment Type,
        type: 'checkbox',
        required: true,
        options: [
          { label: Body Massage, value: 'body_massage' },
          { label: Head Spa, value: 'head_spa' },
          { label: Both, value: 'both' }
        ]
      },
      { label: Full Name, type: 'text', required: true },
      { label: Date of Birth, type: 'date', required: true },
      { label: Phone Number, type: 'text', required: true },
      { label: Email Address, type: 'text', required: true },
      { label: Emergency Contact Name, type: 'text', required: true },
      { label: Emergency Contact Phone, type: 'text', required: true },
      { label: Date of Treatment, type: 'date', required: true },
      {
        label: How did you hear about us?,
        type: 'radio',
        required: true,
        options: [
          { label: Referral from family/friends, value: 'referral' },
          { label: Google/Search Engine, value: 'google' },
          { label: Social Media (Facebook, Instagram, TikTok), value: 'social_media' },
          { label: Online Ads, value: 'ads' },
          { label: Walk-in/Passed by, value: 'walk_in' },
          { label: Previous visit, value: 'previous' },
          { label: Other, value: 'other' }
        ]
      },
      { label: If other, please specify, type: 'text', required: false },
      { label: Have you received massage therapy or head spa before?, type: 'radio', required: true, options: [
        { label: Yes, value: 'yes' },
        { label: No, value: 'no' }
      ]},
      { label: Are you currently taking any medication?, type: 'radio', required: true, options: [
        { label: Yes, value: 'yes' },
        { label: No, value: 'no' }
      ]},
      { label: If yes, please list medications, type: 'textarea', required: false },
      { label: Do you exercise regularly?, type: 'radio', required: true, options: [
        { label: Yes, value: 'yes' },
        { label: No, value: 'no' }
      ]},
      { label: If yes, how many times per week and hours per session?, type: 'text', required: false },
      {
        label: Health Conditions (Check all that apply),
        type: 'checkbox',
        required: false,
        options: [
          { label: Neck injury, value: 'neck_injury' },
          { label: Varicose veins, value: 'varicose_veins' },
          { label: Pregnancy, value: 'pregnancy' },
          { label: Sinus congestion, value: 'sinus' },
          { label: Headaches, value: 'headaches' },
          { label: Emotional stress/grief, value: 'stress' },
          { label: Diabetes, value: 'diabetes' },
          { label: Blood clots/Phlebitis, value: 'blood_clots' },
          { label: Recent surgery, value: 'surgery' },
          { label: High/Low blood pressure, value: 'blood_pressure' },
          { label: Skin allergies/Sensitivities, value: 'skin_allergies' },
          { label: Cold/Flu within 24hrs, value: 'cold_flu' },
          { label: Alcohol within 24hrs, value: 'alcohol' },
          { label: Infection/Fever, value: 'infection' },
          { label: Osteoporosis, value: 'osteoporosis' },
          { label: Chronic pain/Sports injury, value: 'chronic_pain' },
          { label: Open wounds/Bruising, value: 'wounds' },
          { label: Ear/Nose/Eye issues (past 2 years), value: 'ear_nose_eye' }
        ]
      },
      { label: Other health conditions, type: 'textarea', required: false },
      { label: Client Signature, type: 'text', required: true },
      { label: Date, type: 'date', required: true }
    ]
  },

  // 6. HAIR REMOVAL
  {
    title: Hair Removal Consent Form,
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Hair Removal treatments including Laser, Waxing, Sugaring, and Threading.'),
        vi: createLexicalContent('Phiáº¿u thÃ´ng tin khÃ¡ch hÃ ng vÃ  cam káº¿t cho cÃ¡c phÆ°Æ¡ng phÃ¡p triá»‡t lÃ´ng bao gá»“m Laser, Waxing, Sugaring vÃ  Threading.')
    },
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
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
### MÃ” Táº¢ ÄIá»€U TRá»Š
TÃ´i hiá»ƒu ráº±ng tÃ´i Ä‘ang thá»±c hiá»‡n phÆ°Æ¡ng phÃ¡p triá»‡t lÃ´ng sá»­ dá»¥ng má»™t hoáº·c nhiá»u phÆ°Æ¡ng phÃ¡p bao gá»“m laser (IPL/Diode), waxing, sugaring hoáº·c threading. CÃ¡c thá»§ thuáº­t nÃ y nháº¯m vÃ o nang tÃ³c Ä‘á»ƒ giáº£m hoáº·c loáº¡i bá» sá»± má»c tÃ³c khÃ´ng mong muá»‘n.

### PHÆ¯Æ NG PHÃP ÄIá»€U TRá»Š
* Laser/IPL: Sá»­ dá»¥ng nÄƒng lÆ°á»£ng Ã¡nh sÃ¡ng Ä‘á»ƒ nháº¯m vÃ o nang tÃ³c
* Waxing: Loáº¡i bá» tÃ³c tá»« gá»‘c báº±ng sÃ¡p
* Sugaring: Triá»‡t lÃ´ng tá»± nhiÃªn báº±ng há»—n há»£p Ä‘Æ°á»ng
* Threading: Loáº¡i bá» tÃ³c báº±ng chá»‰ xoáº¯n

### Rá»¦I RO & TÃC Dá»¤NG PHá»¤
TÃ´i hiá»ƒu ráº±ng cÃ¡c phÆ°Æ¡ng phÃ¡p triá»‡t lÃ´ng cÃ³ thá»ƒ bao gá»“m cÃ¡c tÃ¡c dá»¥ng phá»¥ táº¡m thá»i nhÆ°:
* Äá», nháº¡y cáº£m hoáº·c sÆ°ng nháº¹
* Ngá»©a, chÃ¢m chÃ­ch hoáº·c kÃ­ch á»©ng
* Da tá»‘i/sÃ¡ng hÆ¡n (tÄƒng/giáº£m sáº¯c tá»‘)
* ViÃªm nang tÃ³c
* Bá»ng, phá»ng hoáº·c sáº¹o (hiáº¿m vá»›i laser)
* TÃ³c má»c ngÆ°á»£c hoáº·c cháº­m má»c tÃ³c

### YÃŠU Cáº¦U TRÆ¯á»šC ÄIá»€U TRá»Š
* Cáº¡o vÃ¹ng Ä‘iá»u trá»‹ 24 giá» trÆ°á»›c laser
* TrÃ¡nh waxing/tweezing 2-4 tuáº§n trÆ°á»›c laser
* KhÃ´ng tiáº¿p xÃºc náº¯ng, nhuá»™m da hoáº·c peels 7 ngÃ y trÆ°á»›c
* Da pháº£i sáº¡ch, khÃ´ vÃ  khÃ´ng cÃ³ lotion

### HÆ¯á»šNG DáºªN CHÄ‚M SÃ“C SAU ÄIá»€U TRá»Š
* TrÃ¡nh nhiá»‡t (sauna, táº¯m nÆ°á»›c nÃ³ng, táº­p thá»ƒ dá»¥c) 24-48 giá»
* BÃ´i kem chá»‘ng náº¯ng SPF 30+ hÃ ng ngÃ y lÃªn vÃ¹ng Ä‘iá»u trá»‹
* KhÃ´ng cáº¡y, chÃ  xÃ¡t hoáº·c táº©y táº¿ bÃ o vÃ¹ng Ä‘iá»u trá»‹
* TrÃ¡nh waxing/tweezing giá»¯a cÃ¡c buá»•i laser
* LiÃªn há»‡ spa náº¿u cÃ³ pháº£n á»©ng kÃ©o dÃ i

### CAM Káº¾T & MIá»„N TRá»ª TRÃCH NHIá»†M
* TÃ´i xÃ¡c nháº­n má»i thÃ´ng tin cung cáº¥p lÃ  chÃ­nh xÃ¡c vÃ  Ä‘áº§y Ä‘á»§.
* TÃ´i hiá»ƒu thá»§ thuáº­t, rá»§i ro vÃ  yÃªu cáº§u chÄƒm sÃ³c sau.
* TÃ´i thá»«a nháº­n káº¿t quáº£ thay Ä‘á»•i vÃ  cÃ³ thá»ƒ cáº§n nhiá»u buá»•i.
* TÃ´i miá»…n trá»« IVY Beauty & Spa khá»i trÃ¡ch nhiá»‡m Ä‘á»‘i vá»›i tÃ¬nh tráº¡ng khÃ´ng tiáº¿t lá»™ hoáº·c khÃ´ng tuÃ¢n thá»§ chÄƒm sÃ³c sau.
* TÃ´i hiá»ƒu Ä‘Ã¢y lÃ  tháº©m má»¹ chá»© khÃ´ng pháº£i Ä‘iá»u trá»‹ y táº¿.
* TÃ´i hiá»ƒu khÃ´ng hoÃ n tiá»n cho cÃ¡c Ä‘iá»u trá»‹ Ä‘Ã£ hoÃ n thÃ nh.
    `)
    `), [
      { label: Staff Notes, type: 'textarea', required: false },
      { label: Record Date, type: 'date', required: true },
      {
        label: Treatment Method,
        type: 'checkbox',
        required: true,
        options: [
          { label: Laser (IPL/Diode), value: 'laser' },
          { label: Waxing, value: 'waxing' },
          { label: Sugaring, value: 'sugaring' },
          { label: Threading, value: 'threading' }
        ]
      },
      { label: Technician, type: 'text', required: false },
      { label: Treatment Area(s), type: 'text', required: true },
      {
        label: Skin Type (Fitzpatrick Scale),
        type: 'radio',
        required: true,
        options: [
          { label: I (Very fair), value: 'I' },
          { label: II (Fair), value: 'II' },
          { label: III (Medium), value: 'III' },
          { label: IV (Olive), value: 'IV' },
          { label: V (Brown), value: 'V' },
          { label: VI (Dark), value: 'VI' }
        ]
      },
      { label: Full Name, type: 'text', required: true },
      { label: Phone Number, type: 'text', required: true },
      { label: Email Address, type: 'text', required: true },
      { label: Date of Birth, type: 'date', required: true },
      { label: Date of Treatment, type: 'date', required: true },
      {
        label: Medical History (Check all that apply),
        type: 'checkbox',
        required: false,
        options: [
          { label: Pregnant or breastfeeding, value: 'pregnancy' },
          { label: Currently taking antibiotics or hormonal medications, value: 'antibiotics_hormonal' },
          { label: History of keloid or hypertrophic scarring, value: 'keloids' },
          { label: Use of Accutane in the last 6 months, value: 'accutane' },
          { label: Skin conditions (eczema, psoriasis, active acne, herpes), value: 'skin_conditions' },
          { label: Photosensitivity or light-sensitive medications (Retinol, Tretinoin), value: 'photosensitivity' },
          { label: Recent sunburn, tanning, or waxing in treatment area, value: 'sunburn_tanning' },
          { label: Bleeding disorders or blood thinners (aspirin, warfarin), value: 'bleeding_disorders' },
          { label: Tattoos or permanent makeup in treatment area, value: 'tattoos' },
          { label: History of seizures (if laser treatment), value: 'seizures' }
        ]
      },
      { label: If any checked, please describe, type: 'textarea', required: false },
      {
        label: Potential Side Effects Acknowledged,
        type: 'checkbox',
        required: true,
        options: [
          { label: Temporary redness, sensitivity, or mild swelling, value: 'redness' },
          { label: Itching, tingling, or irritation, value: 'itching' },
          { label: Darkening/lightening of skin (hyper/hypopigmentation), value: 'pigmentation' },
          { label: Folliculitis (inflammation of hair follicles), value: 'folliculitis' },
          { label: Burns, blistering, or scarring (rare), value: 'burns' },
          { label: Ingrown hairs or delayed hair regrowth, value: 'ingrown_hairs' }
        ]
      },
      {
        label: Before Treatment Requirements,
        type: 'checkbox',
        required: true,
        options: [
          { label: Shave area 24 hours before (laser only), value: 'shave' },
          { label: Do not wax/tweeze/epilate for 2-4 weeks before laser, value: 'no_wax' },
          { label: Avoid sun exposure/tanning/peels at least 7 days prior, value: 'no_sun' },
          { label: Ensure skin is clean, dry, and free from lotions/deodorants, value: 'clean_skin' }
        ]
      },
      {
        label: Aftercare Instructions Acknowledged,
        type: 'checkbox',
        required: true,
        options: [
          { label: Avoid heat (sauna, hot showers, intense exercise) for 24-48 hours, value: 'avoid_heat' },
          { label: Apply SPF 30+ to exposed areas daily, value: 'spf' },
          { label: Do not pick/scrub/exfoliate treated area, value: 'no_picking' },
          { label: Avoid waxing/tweezing/threading between laser sessions, value: 'no_wax_after' },
          { label: Contact spa for any prolonged or unusual reactions, value: 'contact_spa' }
        ]
      },
      {
        label: Photo/Media Consent,
        type: 'radio',
        required: true,
        options: [
            { label: Internal documentation only, value: 'internal' },
            { label: Marketing and educational purposes, value: 'marketing' },
            { label: I do NOT consent, value: 'no_consent' }
        ]
      },
      { label: Client Signature, type: 'text', required: true },
      { label: Date, type: 'date', required: true }
    ]
  },

  // 7. HOT STONE MASSAGE
  {
    title: Hot Stone Massage Consent Form,
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Hot Stone Massage therapy including basalt stone placement and therapeutic massage techniques.'),
        vi: createLexicalContent('Phiáº¿u thÃ´ng tin khÃ¡ch hÃ ng vÃ  cam káº¿t cho liá»‡u phÃ¡p massage Ä‘Ã¡ nÃ³ng bao gá»“m Ä‘áº·t Ä‘Ã¡ basalt vÃ  ká»¹ thuáº­t massage trá»‹ liá»‡u.')
    },
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
        en: createLexicalContent(`
### TREATMENT DESCRIPTION
I understand that I am undergoing hot stone massage therapy using heated basalt stones placed on specific points of the body combined with traditional massage techniques. The stones are heated to approximately 130-145Â°F (54-63Â°C) and used to enhance muscle relaxation and circulation.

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
### MÃ” Táº¢ ÄIá»€U TRá»Š
TÃ´i hiá»ƒu ráº±ng tÃ´i Ä‘ang tráº£i qua liá»‡u phÃ¡p massage Ä‘Ã¡ nÃ³ng sá»­ dá»¥ng Ä‘Ã¡ basalt Ä‘Æ°á»£c lÃ m nÃ³ng Ä‘áº·t trÃªn cÃ¡c Ä‘iá»ƒm cá»¥ thá»ƒ cá»§a cÆ¡ thá»ƒ káº¿t há»£p vá»›i ká»¹ thuáº­t massage truyá»n thá»‘ng. CÃ¡c viÃªn Ä‘Ã¡ Ä‘Æ°á»£c lÃ m nÃ³ng Ä‘áº¿n khoáº£ng 130-145Â°F (54-63Â°C) vÃ  Ä‘Æ°á»£c sá»­ dá»¥ng Ä‘á»ƒ tÄƒng cÆ°á»ng thÆ° giÃ£n cÆ¡ báº¯p vÃ  tuáº§n hoÃ n.

### Lá»¢I ÃCH
* ThÆ° giÃ£n sÃ¢u cÆ¡ báº¯p vÃ  giáº£i phÃ³ng cÄƒng tháº³ng
* Cáº£i thiá»‡n tuáº§n hoÃ n vÃ  dáº«n lÆ°u báº¡ch huyáº¿t
* TÄƒng cÆ°á»ng hiá»‡u quáº£ massage trá»‹ liá»‡u
* Giáº£m stress vÃ  thÆ° giÃ£n tinh tháº§n
* Giáº£m Ä‘au cho cÃ¡c tÃ¬nh tráº¡ng mÃ£n tÃ­nh

### Rá»¦I RO & TÃC Dá»¤NG PHá»¤
TÃ´i hiá»ƒu ráº±ng massage Ä‘Ã¡ nÃ³ng cÃ³ thá»ƒ bao gá»“m cÃ¡c tÃ¡c dá»¥ng phá»¥ táº¡m thá»i nhÆ°:
* Äá» táº¡m thá»i hoáº·c áº¥m á»Ÿ vá»‹ trÃ­ Ä‘áº·t Ä‘Ã¡
* KhÃ³ chá»‹u nháº¹ khi Ä‘áº·t Ä‘Ã¡ ban Ä‘áº§u
* Báº§m tÃ­m hoáº·c nháº¡y cáº£m (hiáº¿m)
* Bá»ng hoáº·c kÃ­ch á»©ng da (cá»±c ká»³ hiáº¿m vá»›i ká»¹ thuáº­t Ä‘Ãºng)
* Pháº£n á»©ng dá»‹ á»©ng vá»›i dáº§u Ä‘Ã¡ hoáº·c sáº£n pháº©m massage

### CHá»NG CHá»ˆ Äá»ŠNH
Massage Ä‘Ã¡ nÃ³ng KHÃ”NG Ä‘Æ°á»£c khuyáº¿n nghá»‹ náº¿u báº¡n cÃ³:
* Huyáº¿t Ã¡p cao hoáº·c bá»‡nh tim máº¡ch
* Bá»‡nh tiá»ƒu Ä‘Æ°á»ng hoáº·c váº¥n Ä‘á» tuáº§n hoÃ n
* Mang thai (3 thÃ¡ng Ä‘áº§u hoáº·c nguy cÆ¡ cao)
* Pháº«u thuáº­t gáº§n Ä‘Ã¢y hoáº·c cháº¥n thÆ°Æ¡ng cáº¥p tÃ­nh
* Sá»‘t, nhiá»…m trÃ¹ng hoáº·c tÃ¬nh tráº¡ng viÃªm
* Ung thÆ° hoáº·c Ä‘ang hÃ³a trá»‹
* GiÃ£n tÄ©nh máº¡ch hoáº·c huyáº¿t khá»‘i
* MÃ¡y táº¡o nhá»‹p tim hoáº·c cáº¥y ghÃ©p kim loáº¡i
* TÃ¬nh tráº¡ng da cáº¥p tÃ­nh hoáº·c váº¿t thÆ°Æ¡ng há»Ÿ

### YÃŠU Cáº¦U TRÆ¯á»šC ÄIá»€U TRá»Š
* Äáº¿n sá»›m 15 phÃºt Ä‘á»ƒ tÆ° váº¥n
* Máº·c quáº§n Ã¡o thoáº£i mÃ¡i, rá»™ng rÃ£i
* ThÃ¡o trang sá»©c vÃ  kÃ­nh Ã¡p trÃ²ng
* ThÃ´ng bÃ¡o cho trá»‹ liá»‡u viÃªn vá» báº¥t ká»³ tÃ¬nh tráº¡ng y táº¿ nÃ o
* Uá»‘ng nhiá»u nÆ°á»›c trÆ°á»›c Ä‘iá»u trá»‹

### HÆ¯á»šNG DáºªN CHÄ‚M SÃ“C SAU ÄIá»€U TRá»Š
* Uá»‘ng nhiá»u nÆ°á»›c Ä‘á»ƒ loáº¡i bá» Ä‘á»™c tá»‘
* TrÃ¡nh rÆ°á»£u vÃ  bá»¯a Äƒn náº·ng trong 2 giá»
* Nghá»‰ ngÆ¡i vÃ  trÃ¡nh hoáº¡t Ä‘á»™ng máº¡nh
* ChÆ°á»m láº¡nh náº¿u cáº£m tháº¥y khÃ³ chá»‹u
* LiÃªn há»‡ spa náº¿u cÃ³ pháº£n á»©ng báº¥t thÆ°á»ng

### CAM Káº¾T & MIá»„N TRá»ª TRÃCH NHIá»†M
* TÃ´i xÃ¡c nháº­n má»i thÃ´ng tin cung cáº¥p lÃ  chÃ­nh xÃ¡c vÃ  Ä‘áº§y Ä‘á»§.
* TÃ´i hiá»ƒu thá»§ thuáº­t, lá»£i Ã­ch, rá»§i ro vÃ  chá»‘ng chá»‰ Ä‘á»‹nh.
* TÃ´i Ä‘Ã£ tiáº¿t lá»™ táº¥t cáº£ tiá»n sá»­ y táº¿ vÃ  tÃ¬nh tráº¡ng liÃªn quan.
* TÃ´i miá»…n trá»« IVY Beauty & Spa khá»i trÃ¡ch nhiá»‡m Ä‘á»‘i vá»›i tÃ¬nh tráº¡ng khÃ´ng tiáº¿t lá»™.
* TÃ´i hiá»ƒu Ä‘Ã¢y lÃ  massage trá»‹ liá»‡u, khÃ´ng pháº£i Ä‘iá»u trá»‹ y táº¿.
* TÃ´i hiá»ƒu khÃ´ng hoÃ n tiá»n cho cÃ¡c Ä‘iá»u trá»‹ Ä‘Ã£ hoÃ n thÃ nh.
    `)
    `), [
      { label: Staff Notes, type: 'textarea', required: false },
      { label: Record Date, type: 'date', required: true },
      { label: Therapist, type: 'text', required: false },
      { label: Treatment Duration, type: 'radio', required: true, options: [
        { label: 60 minutes, value: '60' },
        { label: 90 minutes, value: '90' },
        { label: 120 minutes, value: '120' }
      ]},
      { label: Full Name, type: 'text', required: true },
      { label: Phone Number, type: 'text', required: true },
      { label: Email Address, type: 'text', required: true },
      { label: Date of Birth, type: 'date', required: true },
      { label: Date of Treatment, type: 'date', required: true },
      {
        label: Medical History (Check all that apply),
        type: 'checkbox',
        required: false,
        options: [
          { label: High blood pressure or heart conditions, value: 'heart_conditions' },
          { label: Diabetes or circulation problems, value: 'diabetes' },
          { label: Pregnancy (first trimester or high-risk), value: 'pregnancy' },
          { label: Recent surgery or acute injury, value: 'surgery_injury' },
          { label: Fever, infection, or inflammatory conditions, value: 'infection' },
          { label: Cancer or undergoing chemotherapy, value: 'cancer' },
          { label: Varicose veins or thrombosis, value: 'varicose_veins' },
          { label: Pacemaker or metal implants, value: 'pacemaker' },
          { label: Acute skin conditions or open wounds, value: 'skin_conditions' },
          { label: Allergies to oils, lotions, or heat, value: 'allergies' }
        ]
      },
      { label: If any checked, please describe, type: 'textarea', required: false },
      {
        label: Current Medications,
        type: 'checkbox',
        required: false,
        options: [
          { label: Blood thinners (aspirin, warfarin), value: 'blood_thinners' },
          { label: Pain medications, value: 'pain_meds' },
          { label: Anti-inflammatory drugs, value: 'anti_inflammatory' },
          { label: Other medications, value: 'other_meds' }
        ]
      },
      { label: Please list medications, type: 'textarea', required: false },
      {
        label: Treatment Goals,
        type: 'checkbox',
        required: false,
        options: [
          { label: Muscle relaxation and tension release, value: 'relaxation' },
          { label: Pain relief, value: 'pain_relief' },
          { label: Improved circulation, value: 'circulation' },
          { label: Stress reduction, value: 'stress_reduction' },
          { label: General wellness, value: 'wellness' }
        ]
      },
      {
        label: Comfort Level with Heat,
        type: 'radio',
        required: true,
        options: [
          { label: Very comfortable with heat, value: 'very_comfortable' },
          { label: Somewhat comfortable, value: 'somewhat_comfortable' },
          { label: Prefer minimal heat, value: 'minimal_heat' },
          { label: No heat preference, value: 'no_preference' }
        ]
      },
      {
        label: Potential Side Effects Acknowledged,
        type: 'checkbox',
        required: true,
        options: [
          { label: Temporary redness or warmth at stone sites, value: 'redness' },
          { label: Mild discomfort during initial stone placement, value: 'discomfort' },
          { label: Bruising or sensitivity (rare), value: 'bruising' },
          { label: Burns or skin irritation (extremely rare), value: 'burns' },
          { label: Allergic reaction to oils or products, value: 'allergic_reaction' }
        ]
      },
      {
        label: Aftercare Instructions Acknowledged,
        type: 'checkbox',
        required: true,
        options: [
          { label: Drink plenty of water to flush toxins, value: 'hydrate' },
          { label: Avoid alcohol and heavy meals for 2 hours, value: 'avoid_alcohol' },
          { label: Rest and avoid strenuous activity, value: 'rest' },
          { label: Apply cool compress if experiencing discomfort, value: 'cool_compress' },
          { label: Contact spa for any unusual reactions, value: 'contact_spa' }
        ]
      },
      {
        label: Photo/Media Consent,
        type: 'radio',
        required: true,
        options: [
            { label: Internal documentation only, value: 'internal' },
            { label: Marketing and educational purposes, value: 'marketing' },
            { label: I do NOT consent, value: 'no_consent' }
        ]
      },
      { label: Client Signature, type: 'text', required: true },
      { label: Date, type: 'date', required: true }
    ]
  },

  // 8. IPL LASER TREATMENT
  {
    title: IPL Laser Treatment Consent Form,
    description: {
        en: createLexicalContent('Client Intake & Consent Form for Intense Pulsed Light (IPL) laser treatments including hair removal, skin rejuvenation, and pigmentation correction.'),
        vi: createLexicalContent('Phiáº¿u thÃ´ng tin khÃ¡ch hÃ ng vÃ  cam káº¿t cho cÃ¡c phÆ°Æ¡ng phÃ¡p Ä‘iá»u trá»‹ laser Ã¡nh sÃ¡ng xung máº¡nh (IPL) bao gá»“m triá»‡t lÃ´ng, tÃ¡i táº¡o da vÃ  Ä‘iá»u chá»‰nh sáº¯c tá»‘.')
    },
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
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
### MÃ” Táº¢ ÄIá»€U TRá»Š
TÃ´i hiá»ƒu ráº±ng tÃ´i Ä‘ang tráº£i qua phÆ°Æ¡ng phÃ¡p Ä‘iá»u trá»‹ laser Ã¡nh sÃ¡ng xung máº¡nh (IPL) sá»­ dá»¥ng nÄƒng lÆ°á»£ng Ã¡nh sÃ¡ng phá»• rá»™ng Ä‘á»ƒ nháº¯m vÃ o cÃ¡c váº¥n Ä‘á» da cá»¥ thá»ƒ. IPL sá»­ dá»¥ng nhiá»u bÆ°á»›c sÃ³ng Ã¡nh sÃ¡ng Ä‘á»ƒ Ä‘iá»u trá»‹ cÃ¡c tÃ¬nh tráº¡ng da vÃ  nang tÃ³c khÃ¡c nhau.

### LOáº I ÄIá»€U TRá»Š
* Triá»‡t lÃ´ng: Nháº¯m vÃ o melanin trong nang tÃ³c
* TÃ¡i táº¡o da: Cáº£i thiá»‡n káº¿t cáº¥u vÃ  tÃ´ng mÃ u da
* Äiá»u chá»‰nh sáº¯c tá»‘: Giáº£m Ä‘á»‘m náº¯ng, tÃ n nhang, melasma
* Tá»•n thÆ°Æ¡ng máº¡ch mÃ¡u: Äiá»u trá»‹ mao máº¡ch vá»¡ vÃ  Ä‘á» da
* Äiá»u trá»‹ má»¥n: Giáº£m má»¥n hoáº¡t Ä‘á»™ng vÃ  ngÄƒn ngá»«a sáº¹o

### Rá»¦I RO & TÃC Dá»¤NG PHá»¤
TÃ´i hiá»ƒu ráº±ng cÃ¡c phÆ°Æ¡ng phÃ¡p Ä‘iá»u trá»‹ IPL cÃ³ thá»ƒ bao gá»“m cÃ¡c tÃ¡c dá»¥ng phá»¥ táº¡m thá»i nhÆ°:
* Äá», sÆ°ng hoáº·c khÃ³ chá»‹u nháº¹
* Tá»‘i hoáº·c sÃ¡ng da táº¡m thá»i
* Vá», phá»ng hoáº·c Ä‘Ã³ng váº£y (hiáº¿m)
* Báº§m tÃ­m hoáº·c xuáº¥t huyáº¿t dÆ°á»›i da (hiáº¿m)
* Nhiá»…m trÃ¹ng hoáº·c sáº¹o (cá»±c ká»³ hiáº¿m)
* Cháº¥n thÆ°Æ¡ng máº¯t náº¿u khÃ´ng sá»­ dá»¥ng kÃ­nh báº£o vá»‡
* Thay Ä‘á»•i sáº¯c tá»‘ da

### CHá»NG CHá»ˆ Äá»ŠNH
Äiá»u trá»‹ IPL KHÃ”NG Ä‘Æ°á»£c khuyáº¿n nghá»‹ náº¿u báº¡n cÃ³:
* Nhiá»…m trÃ¹ng da hoáº¡t Ä‘á»™ng hoáº·c má»¥n rá»™p láº¡nh
* Tiáº¿p xÃºc náº¯ng gáº§n Ä‘Ã¢y hoáº·c nhuá»™m da (7-14 ngÃ y)
* DÃ¹ng Accutane trong 6 thÃ¡ng qua
* Mang thai hoáº·c cho con bÃº
* MÃ¡y táº¡o nhá»‹p tim hoáº·c tÃ¬nh tráº¡ng y táº¿ nháº¡y cáº£m vá»›i Ã¡nh sÃ¡ng
* Tiá»n sá»­ sáº¹o lá»“i
* Thuá»‘c nháº¥t Ä‘á»‹nh (thuá»‘c nháº¡y sÃ¡ng)
* Cáº¥y ghÃ©p kim loáº¡i á»Ÿ vÃ¹ng Ä‘iá»u trá»‹

### YÃŠU Cáº¦U TRÆ¯á»šC ÄIá»€U TRá»Š
* TrÃ¡nh tiáº¿p xÃºc náº¯ng, nhuá»™m da vÃ  sáº£n pháº©m tá»± nhuá»™m da trong 2-4 tuáº§n
* Cáº¡o vÃ¹ng Ä‘iá»u trá»‹ 24 giá» trÆ°á»›c (triá»‡t lÃ´ng)
* KhÃ´ng waxing, nhá»• hoáº·c kem táº©y lÃ´ng trong 2-4 tuáº§n
* Ngá»«ng retinoids, glycolic acids vÃ  táº©y táº¿ bÃ o 1 tuáº§n trÆ°á»›c
* Da sáº¡ch, khÃ´ khÃ´ng cÃ³ trang Ä‘iá»ƒm, lotion vÃ  deodorant
* Äáº¿n sá»›m 15 phÃºt Ä‘á»ƒ chuáº©n bá»‹ da

### HÆ¯á»šNG DáºªN CHÄ‚M SÃ“C SAU ÄIá»€U TRá»Š
* TrÃ¡nh tiáº¿p xÃºc náº¯ng vÃ  dÃ¹ng SPF 30+ hÃ ng ngÃ y trong 4-6 tuáº§n
* KhÃ´ng cáº¡y, gÃ£i hoáº·c táº©y táº¿ bÃ o vÃ¹ng Ä‘iá»u trá»‹
* TrÃ¡nh táº¯m nÆ°á»›c nÃ³ng, sauna vÃ  táº­p thá»ƒ dá»¥c máº¡nh trong 24-48 giá»
* BÃ´i kem lÃ m dá»‹u hoáº·c nha Ä‘am theo chá»‰ Ä‘á»‹nh
* Sá»­ dá»¥ng sáº£n pháº©m chÄƒm sÃ³c da nháº¹, khÃ´ng mÃ¹i
* LiÃªn há»‡ spa ngay láº­p tá»©c náº¿u cÃ³ pháº£n á»©ng nghiÃªm trá»ng

### Káº¾T QUáº¢ Dá»° KIáº¾N & Báº¢O TRÃŒ
* Káº¿t quáº£ thay Ä‘á»•i theo tá»«ng cÃ¡ nhÃ¢n vÃ  tÃ¬nh tráº¡ng Ä‘Æ°á»£c Ä‘iá»u trá»‹
* ThÆ°á»ng cáº§n nhiá»u buá»•i (4-6) Ä‘á»ƒ Ä‘áº¡t káº¿t quáº£ tá»‘i Æ°u
* CÃ³ thá»ƒ cáº§n Ä‘iá»u trá»‹ báº£o trÃ¬ má»—i 6-12 thÃ¡ng
* Káº¿t quáº£ Ä‘áº§y Ä‘á»§ hiá»ƒn thá»‹ sau 4-6 tuáº§n ká»ƒ tá»« buá»•i cuá»‘i

### CAM Káº¾T & MIá»„N TRá»ª TRÃCH NHIá»†M
* TÃ´i xÃ¡c nháº­n má»i thÃ´ng tin cung cáº¥p lÃ  chÃ­nh xÃ¡c vÃ  Ä‘áº§y Ä‘á»§.
* TÃ´i hiá»ƒu thá»§ thuáº­t, rá»§i ro vÃ  yÃªu cáº§u chÄƒm sÃ³c sau.
* TÃ´i Ä‘Ã£ tiáº¿t lá»™ táº¥t cáº£ thuá»‘c, tÃ¬nh tráº¡ng y táº¿ vÃ  tiá»n sá»­ da.
* TÃ´i miá»…n trá»« IVY Beauty & Spa khá»i trÃ¡ch nhiá»‡m Ä‘á»‘i vá»›i tÃ¬nh tráº¡ng khÃ´ng tiáº¿t lá»™.
* TÃ´i hiá»ƒu Ä‘Ã¢y lÃ  Ä‘iá»u trá»‹ tháº©m má»¹, khÃ´ng pháº£i thá»§ thuáº­t y táº¿.
* TÃ´i hiá»ƒu khÃ´ng hoÃ n tiá»n cho cÃ¡c Ä‘iá»u trá»‹ Ä‘Ã£ hoÃ n thÃ nh.
    `)
    `), [
      { label: Staff Notes, type: 'textarea', required: false },
      { label: Record Date, type: 'date', required: true },
      {
        label: Treatment Type,
        type: 'checkbox',
        required: true,
        options: [
          { label: Hair Removal, value: 'hair_removal' },
          { label: Skin Rejuvenation, value: 'skin_rejuvenation' },
          { label: Pigmentation Correction, value: 'pigmentation' },
          { label: Vascular Lesions, value: 'vascular' },
          { label: Acne Treatment, value: 'acne' }
        ]
      },
      { label: Technician, type: 'text', required: false },
      { label: Treatment Area(s), type: 'text', required: true },
      {
        label: Skin Type (Fitzpatrick Scale),
        type: 'radio',
        required: true,
        options: [
          { label: I (Very fair), value: 'I' },
          { label: II (Fair), value: 'II' },
          { label: III (Medium), value: 'III' },
          { label: IV (Olive), value: 'IV' },
          { label: V (Brown), value: 'V' },
          { label: VI (Dark), value: 'VI' }
        ]
      },
      { label: Full Name, type: 'text', required: true },
      { label: Phone Number, type: 'text', required: true },
      { label: Email Address, type: 'text', required: true },
      { label: Date of Birth, type: 'date', required: true },
      { label: Date of Treatment, type: 'date', required: true },
      {
        label: Medical History (Check all that apply),
        type: 'checkbox',
        required: false,
        options: [
          { label: Pregnancy or breastfeeding, value: 'pregnancy' },
          { label: Active skin infections or cold sores, value: 'skin_infections' },
          { label: Recent sun exposure or tanning, value: 'sun_exposure' },
          { label: Use of Accutane in the last 6 months, value: 'accutane' },
          { label: Pacemaker or light-sensitive conditions, value: 'pacemaker' },
          { label: History of keloid scarring, value: 'keloids' },
          { label: Photosensitizing medications, value: 'photosensitizing' },
          { label: Metal implants in treatment area, value: 'implants' },
          { label: Autoimmune disorders, value: 'autoimmune' },
          { label: Diabetes, value: 'diabetes' }
        ]
      },
      { label: If any checked, please describe, type: 'textarea', required: false },
      {
        label: Current Medications & Skincare,
        type: 'checkbox',
        required: false,
        options: [
          { label: Retinoids (Retin-A, Tretinoin), value: 'retinoids' },
          { label: Antibiotics, value: 'antibiotics' },
          { label: Hormonal medications, value: 'hormonal' },
          { label: Blood thinners, value: 'blood_thinners' },
          { label: Exfoliating products (glycolic acid, salicylic acid), value: 'exfoliants' },
          { label: Other photosensitizing medications, value: 'other_photosensitizing' }
        ]
      },
      { label: Please list medications/products, type: 'textarea', required: false },
      {
        label: Treatment Goals,
        type: 'checkbox',
        required: false,
        options: [
          { label: Reduce unwanted hair, value: 'hair_reduction' },
          { label: Improve skin texture and tone, value: 'skin_texture' },
          { label: Reduce pigmentation spots, value: 'pigmentation' },
          { label: Treat vascular redness, value: 'vascular_redness' },
          { label: Control acne breakouts, value: 'acne_control' }
        ]
      },
      {
        label: Previous Laser/IPL Treatments,
        type: 'radio',
        required: true,
        options: [
          { label: None, value: 'none' },
          { label: 1-3 sessions, value: 'few' },
          { label: 4+ sessions, value: 'many' }
        ]
      },
      {
        label: Potential Side Effects Acknowledged,
        type: 'checkbox',
        required: true,
        options: [
          { label: Redness, swelling, or mild discomfort, value: 'redness' },
          { label: Temporary darkening/lightening of skin, value: 'pigmentation_change' },
          { label: Crusting, blistering, or scabbing (rare), value: 'crusting' },
          { label: Bruising or purpura (rare), value: 'bruising' },
          { label: Infection or scarring (extremely rare), value: 'infection' },
          { label: Eye injury if protective eyewear not used, value: 'eye_injury' }
        ]
      },
      {
        label: Before Treatment Requirements,
        type: 'checkbox',
        required: true,
        options: [
          { label: Avoid sun exposure/tanning for 2-4 weeks, value: 'no_sun' },
          { label: Shave area 24 hours before (hair removal), value: 'shave' },
          { label: No waxing/plucking/depilatory creams for 2-4 weeks, value: 'no_wax' },
          { label: Discontinue retinoids/exfoliants 1 week prior, value: 'no_retinoids' },
          { label: Clean, dry skin free of products, value: 'clean_skin' }
        ]
      },
      {
        label: Aftercare Instructions Acknowledged,
        type: 'checkbox',
        required: true,
        options: [
          { label: Avoid sun exposure, use SPF 30+ daily for 4-6 weeks, value: 'spf' },
          { label: Do not pick/scratch/exfoliate treated area, value: 'no_picking' },
          { label: Avoid hot showers/saunas/exercise for 24-48 hours, value: 'avoid_heat' },
          { label: Apply prescribed soothing creams, value: 'soothing_cream' },
          { label: Use gentle, fragrance-free skincare, value: 'gentle_products' },
          { label: Contact spa immediately for severe reactions, value: 'contact_spa' }
        ]
      },
      {
        label: Photo/Media Consent,
        type: 'radio',
        required: true,
        options: [
            { label: Internal documentation only, value: 'internal' },
            { label: Marketing and educational purposes, value: 'marketing' },
            { label: I do NOT consent, value: 'no_consent' }
        ]
      },
      { label: Client Signature, type: 'text', required: true },
      { label: Date, type: 'date', required: true }
    ]
  },
  {
    slug: 'mesotherapy-treatment',
    title: Mesotherapy Treatment,
    description: Non-surgical cosmetic treatment with microinjections,
    mediaConsentScope: 'internal',
    category: 'injectables',
    intakeFields: [
      {
        label: Staff Notes,
        type: 'textarea',
        required: false
      },
      {
        label: Client Information,
        type: 'section'
      },
      { label: Full Name, type: 'text', required: true },
      { label: Phone Number, type: 'text', required: true },
      { label: Email, type: 'email', required: false },
      { label: Date of Birth, type: 'date', required: true },
      {
        label: Treatment Selection,
        type: 'checkbox',
        required: true,
        options: [
          { label: HA (Hyaluronic Acid) â€“ Hydration and improved skin elasticity, value: 'ha' },
          { label: HA + DNA â€“ Collagen stimulation, brightening, and skin repair, value: 'ha_dna' },
          { label: Brightening Injection â€“ Reduces pigmentation and evens skin tone, value: 'brightening' },
          { label: Acne Injection â€“ Reduces inflammation and accelerates healing, value: 'acne' },
          { label: Eye Contour â€“ Hydrates and smooths the eye area, value: 'eye_contour' },
          { label: B.A.P Injection (Bio Aesthetic Points) â€“ Lifting, firming, and brightening, value: 'bap' }
        ]
      },
      {
        label: Medical History,
        type: 'checkbox',
        required: true,
        options: [
          { label: Allergies to medications or injectables, value: 'allergies' },
          { label: Autoimmune disorders, value: 'autoimmune' },
          { label: Diabetes, value: 'diabetes' },
          { label: Blood clotting disorders, value: 'blood_clotting' },
          { label: Heart or liver disease, value: 'heart_liver' },
          { label: Pregnant or breastfeeding, value: 'pregnancy' },
          { label: Use of blood thinners, value: 'blood_thinners' },
          { label: Active skin infections, value: 'skin_infections' }
        ]
      },
      { label: Please describe if yes, type: 'textarea', required: false },
      {
        label: Treatment Goals,
        type: 'checkbox',
        required: false,
        options: [
          { label: Hydration and improved skin elasticity, value: 'hydration' },
          { label: Collagen stimulation and skin repair, value: 'collagen' },
          { label: Brightening and evening skin tone, value: 'brightening' },
          { label: Reduce inflammation and acne, value: 'acne_reduction' },
          { label: Hydrate and smooth eye area, value: 'eye_hydration' },
          { label: Lifting, firming, and brightening, value: 'lifting' }
        ]
      },
      {
        label: Potential Side Effects Acknowledged,
        type: 'checkbox',
        required: true,
        options: [
          { label: Temporary swelling, redness, or bruising, value: 'swelling' },
          { label: Mild itching or tenderness, value: 'itching' },
          { label: Infection or allergic reaction (rare), value: 'infection' },
          { label: Temporary skin sensitivity or discoloration, value: 'sensitivity' }
        ]
      },
      {
        label: Aftercare Instructions Acknowledged,
        type: 'checkbox',
        required: true,
        options: [
          { label: Avoid touching treated areas for 24 hours, value: 'no_touching' },
          { label: Avoid exercise, alcohol, and saunas for 24-48 hours, value: 'no_exercise' },
          { label: Apply cold compresses if needed, value: 'cold_compress' },
          { label: Follow all technician instructions, value: 'follow_instructions' }
        ]
      },
      {
        label: Photo/Media Consent,
        type: 'radio',
        required: true,
        options: [
          { label: Internal medical records only, value: 'internal' },
          { label: Marketing and educational purposes, value: 'marketing' },
          { label: I do NOT consent, value: 'no_consent' }
        ]
      },
      { label: Client Signature, type: 'text', required: true },
      { label: Date, type: 'date', required: true }
    ]
  },];

export { forms };


