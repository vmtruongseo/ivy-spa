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
        label: 'Photo/Media Consent', 
        type: 'checkbox',
        required: true,
        options: [
            { label: 'Internal records only',  value: 'internal' },
            { label: 'Marketing and educational purposes',  value: 'marketing' },
            { label: 'I do NOT consent',  value: 'no_consent' }
        ]
      },
      { label: 'Date',  type: 'date', required: true }
    ]
  },

  // 2. BOTOX & FILLER
  {
    title: 'Botox & Dermal Filler Consent Form',
    description: createLexicalContent('Client Intake & Consent Form for Botox and Dermal Filler procedures.'),
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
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
    intakeFields: [
      { label: 'Staff Notes',  type: 'textarea', required: false },
      { label: 'Record Date',  type: 'date', required: true },
      { label: 'Practitioner',  type: 'text', required: false },
      {
        label: 'Treatment Performed', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Botox / Dysport (Botulinum Toxin)',  value: 'botox' },
          { label: 'Hyaluronic Acid Filler',  value: 'filler' }
        ]
      },
      { label: 'Treatment Area(s)',  type: 'text', required: false },
      { label: 'Batch / Lot Number',  type: 'text', required: false },
      { label: 'Full Name',  type: 'text', required: true },
      { label: 'Phone Number',  type: 'text', required: true },
      { label: 'Email Address',  type: 'text', required: true },
      { label: 'Date of Birth',  type: 'date', required: true },
      { label: 'Date of Treatment',  type: 'date', required: true },
      {
        label: 'Medical History (Check all that apply)', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Pregnant or breastfeeding',  value: 'pregnancy' },
          { label: 'History of severe allergies or anaphylaxis',  value: 'allergies' },
          { label: 'Allergies to lidocaine, botulinum toxin, or dermal fillers', value: 'drug_allergies' },
          { label: 'Neuromuscular disorders (myasthenia gravis, ALS)', value: 'neuromuscular' },
          { label: 'Autoimmune diseases or immunosuppressive therapy',  value: 'autoimmune' },
          { label: 'Blood-thinning medications or bleeding disorders',  value: 'blood_thinners' },
          { label: 'History of cold sores (herpes simplex)',  value: 'herpes' },
          { label: 'Facial surgery, trauma, or implants', value: 'facial_surgery' },
          { label: 'Dental procedures within 2 weeks',  value: 'dental' },
          { label: 'Skin infections, rashes, or acne in treatment area', value: 'skin_infections' },
          { label: 'Previous Botox/Filler complications',  value: 'previous_complications' }
        ]
      },
      { label: 'If any checked, please explain', type: 'textarea', required: false },
      {
        label: 'Photo/Media Consent', 
        type: 'checkbox',
        required: true,
        options: [
            { label: 'Internal medical records only',  value: 'internal' },
            { label: 'Marketing and educational purposes',  value: 'marketing' },
            { label: 'I do NOT consent',  value: 'no_consent' }
        ]
      },
      { label: 'Date',  type: 'date', required: true }
    ]
  },

  // 3. CO2 FRACTIONAL LASER
  {
    title: 'CO2 Fractional Laser Consent Form', 
    description: createLexicalContent('Client Intake & Consent Form for CO2 Fractional Laser treatment.'),
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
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
    intakeFields: [
      { label: 'Staff Notes',  type: 'textarea', required: false },
      { label: 'Record Date',  type: 'date', required: true },
      { label: 'Technician',  type: 'text', required: false },
      { label: 'Full Name',  type: 'text', required: true },
      { label: 'Phone Number',  type: 'text', required: true },
      { label: 'Email Address',  type: 'text', required: true },
      { label: 'Date of Birth',  type: 'date', required: true },
      { label: 'Date of Treatment',  type: 'date', required: true },
      {
        label: 'Medical History (Check all that apply)', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Cold sores/herpes',  value: 'herpes' },
          { label: 'Diabetes',  value: 'diabetes' },
          { label: 'Accutane/Retinol (last 6 months)',  value: 'accutane_retinol' },
          { label: 'Blood thinners',  value: 'blood_thinners' },
          { label: 'Keloid scarring',  value: 'keloids' },
          { label: 'Pregnant/Breastfeeding',  value: 'pregnancy' },
          { label: 'Recent tanning/sunburn',  value: 'tanning' },
          { label: 'History of skin cancer or abnormal pigmentation',  value: 'skin_cancer' }
        ]
      },
      { label: 'If any are checked, please describe', type: 'textarea', required: false },
      {
        label: 'Photo/Media Consent', 
        type: 'checkbox',
        required: true,
        options: [
            { label: 'Internal records only',  value: 'internal' },
            { label: 'Marketing and educational purposes',  value: 'marketing' },
            { label: 'I do NOT consent',  value: 'no_consent' }
        ]
      },
      { label: 'Date',  type: 'date', required: true }
    ]
  },

  // 4. FACIAL TREATMENT
  {
    title: 'Facial Treatment Consent Form', 
    description: createLexicalContent('Client Intake & Consent Form for Facial Treatment procedures.'),
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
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
    intakeFields: [
      { label: 'Staff Notes',  type: 'textarea', required: false },
      { label: 'Record Date',  type: 'date', required: true },
      { label: 'Technician',  type: 'text', required: false },
      { label: 'Full Name',  type: 'text', required: true },
      { label: 'Phone Number',  type: 'text', required: true },
      { label: 'Email Address',  type: 'text', required: true },
      { label: 'Date of Birth',  type: 'date', required: true },
      { label: 'Date of Treatment',  type: 'date', required: true },
      {
        label: 'Treatment Goals (Check all that apply)', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Acne / Acne Scars',  value: 'acne_scars' },
          { label: 'Pigmentation / Melasma',  value: 'pigmentation' },
          { label: 'Rosacea / Redness',  value: 'rosacea' },
          { label: 'Wrinkles / Fine Lines',  value: 'wrinkles' },
          { label: 'Anti-Aging / Skin Lifting',  value: 'anti_aging' },
          { label: 'Oily Skin / Large Pores',  value: 'oily_skin' },
          { label: 'Scalp / Hair Loss',  value: 'scalp' }
        ]
      },
      { label: 'Other treatment goals',  type: 'textarea', required: false },
      { label: 'Do you have allergies?',  type: 'select', required: true, options: [
        { label: 'No',  value: 'no' },
        { label: 'Yes',  value: 'yes' }
      ]},
      { label: 'If yes, specify allergies', type: 'textarea', required: false },
      {
        label: 'Previous reactions to', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Food',  value: 'food' },
          { label: 'Latex',  value: 'latex' },
          { label: 'Aloe Vera',  value: 'aloe' },
          { label: 'Aspirin',  value: 'aspirin' },
          { label: 'Hydrocortisone',  value: 'hydrocortisone' }
        ]
      },
      { label: 'Other reactions',  type: 'textarea', required: false },
      { label: 'Do you have sensitive skin?',  type: 'select', required: true, options: [
        { label: 'Yes',  value: 'yes' },
        { label: 'No',  value: 'no' }
      ]},
      { label: 'Current skin conditions (e.g. acne, eczema)', type: 'textarea', required: false },
      {
        label: 'Currently using skincare with', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Retinol',  value: 'retinol' },
          { label: 'Tretinoin',  value: 'tretinoin' },
          { label: 'AHA/BHA',  value: 'aha_bha' },
          { label: 'Benzoyl Peroxide',  value: 'benzoyl' },
          { label: 'None',  value: 'none' }
        ]
      },
      {
        label: 'Recent treatments in last 4 weeks', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Microneedling',  value: 'microneedling' },
          { label: 'Laser',  value: 'laser' },
          { label: 'IPL',  value: 'ipl' },
          { label: 'Chemical Peel',  value: 'chemical_peel' },
          { label: 'None',  value: 'none' }
        ]
      },
      {
        label: 'Medications currently taking', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Accutane',  value: 'accutane' },
          { label: 'Antibiotics',  value: 'antibiotics' },
          { label: 'Hormonal/Birth Control',  value: 'hormonal' },
          { label: 'Blood Thinners/Aspirin',  value: 'blood_thinners' },
          { label: 'Antidepressants/Mood Regulators',  value: 'antidepressants' }
        ]
      },
      { label: 'Other medications',  type: 'textarea', required: false },
      { label: 'Ever used Accutane?',  type: 'select', required: true, options: [
        { label: 'Yes',  value: 'yes' },
        { label: 'No',  value: 'no' }
      ]},
      { label: 'Cosmetic procedures (Botox, filler, surgery)?', type: 'select', required: true, options: [
        { label: 'Yes',  value: 'yes' },
        { label: 'No',  value: 'no' }
      ]},
      { label: 'If yes, date of last procedure', type: 'date', required: false },
      { label: 'Recent tanning or sun exposure?',  type: 'select', required: true, options: [
        { label: 'Yes',  value: 'yes' },
        { label: 'No',  value: 'no' }
      ]},
      { label: 'Used self-tanner recently?',  type: 'select', required: true, options: [
        { label: 'Yes',  value: 'yes' },
        { label: 'No',  value: 'no' }
      ]},
      { label: 'Other health conditions to disclose',  type: 'textarea', required: false },
      { label: 'Are you pregnant, breastfeeding, or trying to conceive?', type: 'select', required: true, options: [
        { label: 'Pregnant',  value: 'pregnant' },
        { label: 'Breastfeeding',  value: 'breastfeeding' },
        { label: 'Trying to conceive',  value: 'trying' },
        { label: 'None',  value: 'none' }
      ]},
      { label: 'What skincare products are you using?',  type: 'textarea', required: false },
      { label: 'Do you use sunscreen daily?',  type: 'select', required: true, options: [
        { label: 'Yes',  value: 'yes' },
        { label: 'No',  value: 'no' }
      ]},
      { label: 'Ever had a reaction to skincare products?',  type: 'select', required: true, options: [
        { label: 'Yes',  value: 'yes' },
        { label: 'No',  value: 'no' }
      ]},
      { label: 'Interested in skincare recommendations?',  type: 'select', required: true, options: [
        { label: 'Yes',  value: 'yes' },
        { label: 'No',  value: 'no' }
      ]},
      { label: 'Would you prefer your aesthetician wear a mask during treatment?',  type: 'select', required: true, options: [
        { label: 'Yes',  value: 'yes' },
        { label: 'No',  value: 'no' }
      ]},
      {
        label: 'How did you hear about us?', 
        type: 'select',
        required: true,
        options: [
          { label: 'Social Media (Instagram, TikTok, Facebook)', value: 'social_media' },
          { label: 'Google/Search Engine',  value: 'google' },
          { label: 'Online Ads',  value: 'ads' },
          { label: 'Referral from friend/client',  value: 'referral' },
          { label: 'Walk-in/Other',  value: 'walk_in' }
        ]
      },
      { label: 'If referral, friend/client name', type: 'text', required: false },
      {
        label: 'Photo/Media Consent', 
        type: 'select',
        required: true,
        options: [
            { label: 'Yes â€“ I allow IVY Beauty & Spa to use my before & after images for marketing/education',  value: 'yes' },
            { label: 'No â€“ I do not consent to any image usage',  value: 'no' },
            { label: 'I trust IVY Beauty & Spa to use my images appropriately and respectfully',  value: 'trust' }
        ]
      },
      { label: 'Date',  type: 'date', required: true }
    ]
  },

  // 5. BODY MASSAGE & HEAD SPA
  {
    title: 'Body Massage & Head Spa Consent Form', 
    description: createLexicalContent('Client Intake & Consent Form for Body Massage and Traditional Head Spa procedures.'),
    mediaConsentScope: 'none',
    content: createLexicalContent(`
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
    intakeFields: [
      { label: 'Staff Notes',  type: 'textarea', required: false },
      { label: 'Record Date',  type: 'date', required: true },
      { label: 'Technician',  type: 'text', required: false },
      {
        label: 'Treatment Type', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Body Massage',  value: 'body_massage' },
          { label: 'Head Spa',  value: 'head_spa' },
          { label: 'Both',  value: 'both' }
        ]
      },
      { label: 'Full Name',  type: 'text', required: true },
      { label: 'Date of Birth',  type: 'date', required: true },
      { label: 'Phone Number',  type: 'text', required: true },
      { label: 'Email Address',  type: 'text', required: true },
      { label: 'Emergency Contact Name',  type: 'text', required: true },
      { label: 'Emergency Contact Phone',  type: 'text', required: true },
      { label: 'Date of Treatment',  type: 'date', required: true },
      {
        label: 'How did you hear about us?', 
        type: 'select',
        required: true,
        options: [
          { label: 'Referral from family/friends',  value: 'referral' },
          { label: 'Google/Search Engine',  value: 'google' },
          { label: 'Social Media (Facebook, Instagram, TikTok)', value: 'social_media' },
          { label: 'Online Ads',  value: 'ads' },
          { label: 'Walk-in/Passed by',  value: 'walk_in' },
          { label: 'Previous visit',  value: 'previous' },
          { label: 'Other',  value: 'other' }
        ]
      },
      { label: 'If other, please specify', type: 'text', required: false },
      { label: 'Have you received massage therapy or head spa before?',  type: 'select', required: true, options: [
        { label: 'Yes',  value: 'yes' },
        { label: 'No',  value: 'no' }
      ]},
      { label: 'Are you currently taking any medication?',  type: 'select', required: true, options: [
        { label: 'Yes',  value: 'yes' },
        { label: 'No',  value: 'no' }
      ]},
      { label: 'If yes, what medications?',  type: 'textarea', required: false },
      { label: 'Do you exercise regularly?',  type: 'select', required: true, options: [
        { label: 'Yes',  value: 'yes' },
        { label: 'No',  value: 'no' }
      ]},
      { label: 'If yes, what type of exercise?',  type: 'textarea', required: false },
      {
        label: 'Health Conditions (Check all that apply)', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Neck injury',  value: 'neck_injury' },
          { label: 'Varicose veins',  value: 'varicose_veins' },
          { label: 'Pregnancy',  value: 'pregnancy' },
          { label: 'Sinus congestion',  value: 'sinus' },
          { label: 'Headaches',  value: 'headaches' },
          { label: 'Emotional stress/grief',  value: 'stress' },
          { label: 'Diabetes',  value: 'diabetes' },
          { label: 'Blood clots/Phlebitis',  value: 'blood_clots' },
          { label: 'Recent surgery',  value: 'surgery' },
          { label: 'High/Low blood pressure',  value: 'blood_pressure' },
          { label: 'Skin allergies/Sensitivities',  value: 'skin_allergies' },
          { label: 'Cold/Flu within 24hrs',  value: 'cold_flu' },
          { label: 'Alcohol within 24hrs',  value: 'alcohol' },
          { label: 'Infection/Fever',  value: 'infection' },
          { label: 'Osteoporosis',  value: 'osteoporosis' },
          { label: 'Chronic pain/Sports injury',  value: 'chronic_pain' },
          { label: 'Open wounds/Bruising',  value: 'wounds' },
          { label: 'Ear/Nose/Eye issues (past 2 years)',  value: 'ear_nose_eye' }
        ]
      },
      { label: 'Other health conditions',  type: 'textarea', required: false },
      { label: 'Date',  type: 'date', required: true }
    ]
  },

  // 6. HAIR REMOVAL
  {
    title: 'Hair Removal Consent Form', 
    description: createLexicalContent('Client Intake & Consent Form for Hair Removal treatments including Laser, Waxing, Sugaring, and Threading.'),
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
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
    intakeFields: [
      { label: 'Staff Notes',  type: 'textarea', required: false },
      { label: 'Record Date',  type: 'date', required: true },
      {
        label: 'Treatment Method', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Laser (IPL/Diode)',  value: 'laser' },
          { label: 'Waxing',  value: 'waxing' },
          { label: 'Sugaring',  value: 'sugaring' },
          { label: 'Threading',  value: 'threading' }
        ]
      },
      { label: 'Technician',  type: 'text', required: false },
      { label: 'Treatment Area(s)',  type: 'text', required: true },
      {
        label: 'Skin Type (Fitzpatrick Scale)', 
        type: 'select',
        required: true,
        options: [
          { label: 'I (Very fair)',  value: 'I' },
          { label: 'II (Fair)',  value: 'II' },
          { label: 'III (Medium)',  value: 'III' },
          { label: 'IV (Olive)',  value: 'IV' },
          { label: 'V (Brown)',  value: 'V' },
          { label: 'VI (Dark)',  value: 'VI' }
        ]
      },
      { label: 'Full Name',  type: 'text', required: true },
      { label: 'Phone Number',  type: 'text', required: true },
      { label: 'Email Address',  type: 'text', required: true },
      { label: 'Date of Birth',  type: 'date', required: true },
      { label: 'Date of Treatment',  type: 'date', required: true },
      {
        label: 'Medical History (Check all that apply)', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Pregnant or breastfeeding',  value: 'pregnancy' },
          { label: 'Currently taking antibiotics or hormonal medications',  value: 'antibiotics_hormonal' },
          { label: 'History of keloid or hypertrophic scarring',  value: 'keloids' },
          { label: 'Use of Accutane in the last 6 months',  value: 'accutane' },
          { label: 'Skin conditions (eczema, psoriasis, active acne, herpes)', value: 'skin_conditions' },
          { label: 'Photosensitivity or light-sensitive medications (Retinol, Tretinoin)', value: 'photosensitivity' },
          { label: 'Recent sunburn, tanning, or waxing in treatment area', value: 'sunburn_tanning' },
          { label: 'Bleeding disorders or blood thinners (aspirin, warfarin)', value: 'bleeding_disorders' },
          { label: 'Tattoos or permanent makeup in treatment area',  value: 'tattoos' },
          { label: 'History of seizures (if laser treatment)',  value: 'seizures' }
        ]
      },
      { label: 'If any checked, please describe', type: 'textarea', required: false },
      {
        label: 'Potential Side Effects Acknowledged', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Temporary redness, sensitivity, or mild swelling', value: 'redness' },
          { label: 'Itching, tingling, or irritation', value: 'itching' },
          { label: 'Darkening/lightening of skin (hyper/hypopigmentation)',  value: 'pigmentation' },
          { label: 'Folliculitis (inflammation of hair follicles)',  value: 'folliculitis' },
          { label: 'Burns, blistering, or scarring (rare)', value: 'burns' },
          { label: 'Ingrown hairs or delayed hair regrowth',  value: 'ingrown_hairs' }
        ]
      },
      {
        label: 'Before Treatment Requirements', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Shave area 24 hours before (laser only)',  value: 'shave' },
          { label: 'Do not wax/tweeze/epilate for 2-4 weeks before laser',  value: 'no_wax' },
          { label: 'Avoid sun exposure/tanning/peels at least 7 days prior',  value: 'no_sun' },
          { label: 'Ensure skin is clean, dry, and free from lotions/deodorants', value: 'clean_skin' }
        ]
      },
      {
        label: 'Aftercare Instructions Acknowledged', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Avoid heat (sauna, hot showers, intense exercise) for 24-48 hours', value: 'avoid_heat' },
          { label: 'Apply SPF 30+ to exposed areas daily',  value: 'spf' },
          { label: 'Do not pick/scrub/exfoliate treated area',  value: 'no_picking' },
          { label: 'Avoid waxing/tweezing/threading between laser sessions',  value: 'no_wax_after' },
          { label: 'Contact spa for any prolonged or unusual reactions',  value: 'contact_spa' }
        ]
      },
      {
        label: 'Photo/Media Consent', 
        type: 'select',
        required: true,
        options: [
            { label: 'Internal documentation only',  value: 'internal' },
            { label: 'Marketing and educational purposes',  value: 'marketing' },
            { label: 'I do NOT consent',  value: 'no_consent' }
        ]
      },
      { label: 'Date',  type: 'date', required: true }
    ]
  },

  // 7. HOT STONE MASSAGE
  {
    title: 'Hot Stone Massage Consent Form', 
    description: createLexicalContent('Client Intake & Consent Form for Hot Stone Massage therapy including basalt stone placement and therapeutic massage techniques.'),
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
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
    intakeFields: [
      { label: 'Staff Notes',  type: 'textarea', required: false },
      { label: 'Record Date',  type: 'date', required: true },
      { label: 'Therapist',  type: 'text', required: false },
      { label: 'Treatment Duration',  type: 'select', required: true, options: [
        { label: '60 minutes',  value: '60' },
        { label: '90 minutes',  value: '90' },
        { label: '120 minutes',  value: '120' }
      ]},
      { label: 'Full Name',  type: 'text', required: true },
      { label: 'Phone Number',  type: 'text', required: true },
      { label: 'Email Address',  type: 'text', required: true },
      { label: 'Date of Birth',  type: 'date', required: true },
      { label: 'Date of Treatment',  type: 'date', required: true },
      {
        label: 'Medical History (Check all that apply)', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'High blood pressure or heart conditions',  value: 'heart_conditions' },
          { label: 'Diabetes or circulation problems',  value: 'diabetes' },
          { label: 'Pregnancy (first trimester or high-risk)',  value: 'pregnancy' },
          { label: 'Recent surgery or acute injury',  value: 'surgery_injury' },
          { label: 'Fever, infection, or inflammatory conditions', value: 'infection' },
          { label: 'Cancer or undergoing chemotherapy',  value: 'cancer' },
          { label: 'Varicose veins or thrombosis',  value: 'varicose_veins' },
          { label: 'Pacemaker or metal implants',  value: 'pacemaker' },
          { label: 'Acute skin conditions or open wounds',  value: 'skin_conditions' },
          { label: 'Allergies to oils, lotions, or heat', value: 'allergies' }
        ]
      },
      { label: 'If any checked, please describe', type: 'textarea', required: false },
      {
        label: 'Current Medications', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Blood thinners (aspirin, warfarin)', value: 'blood_thinners' },
          { label: 'Pain medications',  value: 'pain_meds' },
          { label: 'Anti-inflammatory drugs',  value: 'anti_inflammatory' },
          { label: 'Other medications',  value: 'other_meds' }
        ]
      },
      { label: 'Please list medications',  type: 'textarea', required: false },
      {
        label: 'Treatment Goals', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Muscle relaxation and tension release',  value: 'relaxation' },
          { label: 'Pain relief',  value: 'pain_relief' },
          { label: 'Improved circulation',  value: 'circulation' },
          { label: 'Stress reduction',  value: 'stress_reduction' },
          { label: 'General wellness',  value: 'wellness' }
        ]
      },
      {
        label: 'Comfort Level with Heat', 
        type: 'select',
        required: true,
        options: [
          { label: 'Very comfortable with heat',  value: 'very_comfortable' },
          { label: 'Somewhat comfortable',  value: 'somewhat_comfortable' },
          { label: 'Prefer minimal heat',  value: 'minimal_heat' },
          { label: 'No heat preference',  value: 'no_preference' }
        ]
      },
      {
        label: 'Potential Side Effects Acknowledged', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Temporary redness or warmth at stone sites',  value: 'redness' },
          { label: 'Mild discomfort during initial stone placement',  value: 'discomfort' },
          { label: 'Bruising or sensitivity (rare)',  value: 'bruising' },
          { label: 'Burns or skin irritation (extremely rare)',  value: 'burns' },
          { label: 'Allergic reaction to oils or products',  value: 'allergic_reaction' }
        ]
      },
      {
        label: 'Aftercare Instructions Acknowledged', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Drink plenty of water to flush toxins',  value: 'hydrate' },
          { label: 'Avoid alcohol and heavy meals for 2 hours',  value: 'avoid_alcohol' },
          { label: 'Rest and avoid strenuous activity',  value: 'rest' },
          { label: 'Apply cool compress if experiencing discomfort',  value: 'cool_compress' },
          { label: 'Contact spa for any unusual reactions',  value: 'contact_spa' }
        ]
      },
      {
        label: 'Photo/Media Consent', 
        type: 'select',
        required: true,
        options: [
            { label: 'Internal documentation only',  value: 'internal' },
            { label: 'Marketing and educational purposes',  value: 'marketing' },
            { label: 'I do NOT consent',  value: 'no_consent' }
        ]
      },
      { label: 'Date',  type: 'date', required: true }
    ]
  },

  // 8. IPL LASER TREATMENT
  {
    title: 'IPL Laser Treatment Consent Form', 
    description: createLexicalContent('Client Intake & Consent Form for Intense Pulsed Light (IPL) laser treatments including hair removal, skin rejuvenation, and pigmentation correction.'),
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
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
    intakeFields: [
      { label: 'Staff Notes',  type: 'textarea', required: false },
      { label: 'Record Date',  type: 'date', required: true },
      {
        label: 'Treatment Type', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Hair Removal',  value: 'hair_removal' },
          { label: 'Skin Rejuvenation',  value: 'skin_rejuvenation' },
          { label: 'Pigmentation Correction',  value: 'pigmentation' },
          { label: 'Vascular Lesions',  value: 'vascular' },
          { label: 'Acne Treatment',  value: 'acne' }
        ]
      },
      { label: 'Technician',  type: 'text', required: false },
      { label: 'Treatment Area(s)',  type: 'text', required: true },
      {
        label: 'Skin Type (Fitzpatrick Scale)', 
        type: 'select',
        required: true,
        options: [
          { label: 'I (Very fair)',  value: 'I' },
          { label: 'II (Fair)',  value: 'II' },
          { label: 'III (Medium)',  value: 'III' },
          { label: 'IV (Olive)',  value: 'IV' },
          { label: 'V (Brown)',  value: 'V' },
          { label: 'VI (Dark)',  value: 'VI' }
        ]
      },
      { label: 'Full Name',  type: 'text', required: true },
      { label: 'Phone Number',  type: 'text', required: true },
      { label: 'Email Address',  type: 'text', required: true },
      { label: 'Date of Birth',  type: 'date', required: true },
      { label: 'Date of Treatment',  type: 'date', required: true },
      {
        label: 'Medical History (Check all that apply)', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Pregnancy or breastfeeding',  value: 'pregnancy' },
          { label: 'Active skin infections or cold sores',  value: 'skin_infections' },
          { label: 'Recent sun exposure or tanning',  value: 'sun_exposure' },
          { label: 'Use of Accutane in the last 6 months',  value: 'accutane' },
          { label: 'Pacemaker or light-sensitive conditions',  value: 'pacemaker' },
          { label: 'History of keloid scarring',  value: 'keloids' },
          { label: 'Photosensitizing medications',  value: 'photosensitizing' },
          { label: 'Metal implants in treatment area',  value: 'implants' },
          { label: 'Autoimmune disorders',  value: 'autoimmune' },
          { label: 'Diabetes',  value: 'diabetes' }
        ]
      },
      { label: 'If any checked, please describe', type: 'textarea', required: false },
      {
        label: 'Current Medications & Skincare', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Retinoids (Retin-A, Tretinoin)', value: 'retinoids' },
          { label: 'Antibiotics',  value: 'antibiotics' },
          { label: 'Hormonal medications',  value: 'hormonal' },
          { label: 'Blood thinners',  value: 'blood_thinners' },
          { label: 'Exfoliating products (glycolic acid, salicylic acid)', value: 'exfoliants' },
          { label: 'Other photosensitizing medications',  value: 'other_photosensitizing' }
        ]
      },
      { label: 'Please list medications/products',  type: 'textarea', required: false },
      {
        label: 'Treatment Goals', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Reduce unwanted hair',  value: 'hair_reduction' },
          { label: 'Improve skin texture and tone',  value: 'skin_texture' },
          { label: 'Reduce pigmentation spots',  value: 'pigmentation' },
          { label: 'Treat vascular redness',  value: 'vascular_redness' },
          { label: 'Control acne breakouts',  value: 'acne_control' }
        ]
      },
      {
        label: 'Previous Laser/IPL Treatments', 
        type: 'select',
        required: true,
        options: [
          { label: 'None',  value: 'none' },
          { label: '1-3 sessions',  value: 'few' },
          { label: '4+ sessions',  value: 'many' }
        ]
      },
      {
        label: 'Potential Side Effects Acknowledged', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Redness, swelling, or mild discomfort', value: 'redness' },
          { label: 'Temporary darkening/lightening of skin',  value: 'pigmentation_change' },
          { label: 'Crusting, blistering, or scabbing (rare)', value: 'crusting' },
          { label: 'Bruising or purpura (rare)',  value: 'bruising' },
          { label: 'Infection or scarring (extremely rare)',  value: 'infection' },
          { label: 'Eye injury if protective eyewear not used',  value: 'eye_injury' }
        ]
      },
      {
        label: 'Before Treatment Requirements', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Avoid sun exposure/tanning for 2-4 weeks',  value: 'no_sun' },
          { label: 'Shave area 24 hours before (hair removal)',  value: 'shave' },
          { label: 'No waxing/plucking/depilatory creams for 2-4 weeks',  value: 'no_wax' },
          { label: 'Discontinue retinoids/exfoliants 1 week prior',  value: 'no_retinoids' },
          { label: 'Clean, dry skin free of products', value: 'clean_skin' }
        ]
      },
      {
        label: 'Aftercare Instructions Acknowledged', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Avoid sun exposure, use SPF 30+ daily for 4-6 weeks', value: 'spf' },
          { label: 'Do not pick/scratch/exfoliate treated area',  value: 'no_picking' },
          { label: 'Avoid hot showers/saunas/exercise for 24-48 hours',  value: 'avoid_heat' },
          { label: 'Apply prescribed soothing creams',  value: 'soothing_cream' },
          { label: 'Use gentle, fragrance-free skincare', value: 'gentle_products' },
          { label: 'Contact spa immediately for severe reactions',  value: 'contact_spa' }
        ]
      },
      {
        label: 'Photo/Media Consent', 
        type: 'select',
        required: true,
        options: [
            { label: 'Internal documentation only',  value: 'internal' },
            { label: 'Marketing and educational purposes',  value: 'marketing' },
            { label: 'I do NOT consent',  value: 'no_consent' }
        ]
      },
      { label: 'Date',  type: 'date', required: true }
    ]
  },
  // 9. MESOTHERAPY TREATMENT
  {
    title: 'Mesotherapy Treatment', 
    description: createLexicalContent('Client Intake & Consent Form for Mesotherapy treatments including microinjections for skin rejuvenation, hydration, and targeted concerns.'),
    mediaConsentScope: 'internal',
    content: createLexicalContent(`
### TREATMENT DESCRIPTION
I understand that I am undergoing mesotherapy treatment, which involves microinjections of vitamins, minerals, amino acids, and hyaluronic acid into the skin to address various cosmetic concerns.

### TREATMENT BENEFITS
Mesotherapy can help with:
* Skin hydration and improved elasticity
* Collagen stimulation and skin repair
* Brightening and evening skin tone
* Reducing inflammation and acne
* Hydrating and smoothing the eye area
* Lifting, firming, and brightening effects

### RISKS & SIDE EFFECTS
I understand that mesotherapy is generally safe but may include:
* Temporary swelling, redness, or bruising at injection sites
* Mild itching or tenderness
* Rare infection or allergic reaction
* Temporary skin sensitivity or discoloration

### CONTRAINDICATIONS
Mesotherapy is NOT recommended if you have:
* Allergies to medications or injectables
* Autoimmune disorders
* Diabetes
* Blood clotting disorders
* Heart or liver disease
* Pregnancy or breastfeeding
* Use of blood thinners
* Active skin infections

### AFTERCARE INSTRUCTIONS
* Avoid touching treated areas for 24 hours
* Avoid exercise, alcohol, and saunas for 24-48 hours
* Apply cold compresses if needed
* Follow all technician instructions
* Contact spa for any unusual reactions

### CONSENT & RELEASE
* I confirm all information provided is accurate and complete.
* I understand the nature, risks, and benefits of mesotherapy.
* I have disclosed all relevant medical history and conditions.
* I release IVY Beauty & Spa from liability for undisclosed conditions.
* I understand results vary and multiple sessions may be required.
* I understand no refunds for completed treatments.
    `),
    intakeFields: [
      {
        label: 'Staff Notes', 
        type: 'textarea',
        required: false
      },
      { label: 'Full Name',  type: 'text', required: true },
      { label: 'Phone Number',  type: 'text', required: true },
      { label: 'Email',  type: 'text', required: false },
      { label: 'Date of Birth',  type: 'date', required: true },
      {
        label: 'Treatment Selection', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'HA (Hyaluronic Acid) â€“ Hydration and improved skin elasticity',  value: 'ha' },
          { label: 'HA + DNA – Collagen stimulation, brightening, and skin repair', value: 'ha_dna' },
          { label: 'Brightening Injection â€“ Reduces pigmentation and evens skin tone',  value: 'brightening' },
          { label: 'Acne Injection â€“ Reduces inflammation and accelerates healing',  value: 'acne' },
          { label: 'Eye Contour â€“ Hydrates and smooths the eye area',  value: 'eye_contour' },
          { label: 'B.A.P Injection (Bio Aesthetic Points) – Lifting, firming, and brightening', value: 'bap' }
        ]
      },
      {
        label: 'Medical History', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Allergies to medications or injectables',  value: 'allergies' },
          { label: 'Autoimmune disorders',  value: 'autoimmune' },
          { label: 'Diabetes',  value: 'diabetes' },
          { label: 'Blood clotting disorders',  value: 'blood_clotting' },
          { label: 'Heart or liver disease',  value: 'heart_liver' },
          { label: 'Pregnant or breastfeeding',  value: 'pregnancy' },
          { label: 'Use of blood thinners',  value: 'blood_thinners' },
          { label: 'Active skin infections',  value: 'skin_infections' }
        ]
      },
      { label: 'Please describe if yes',  type: 'textarea', required: false },
      {
        label: 'Treatment Goals', 
        type: 'checkbox',
        required: false,
        options: [
          { label: 'Hydration and improved skin elasticity',  value: 'hydration' },
          { label: 'Collagen stimulation and skin repair',  value: 'collagen' },
          { label: 'Brightening and evening skin tone',  value: 'brightening' },
          { label: 'Reduce inflammation and acne',  value: 'acne_reduction' },
          { label: 'Hydrate and smooth eye area',  value: 'eye_hydration' },
          { label: 'Lifting, firming, and brightening', value: 'lifting' }
        ]
      },
      {
        label: 'Potential Side Effects Acknowledged', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Temporary swelling, redness, or bruising', value: 'swelling' },
          { label: 'Mild itching or tenderness',  value: 'itching' },
          { label: 'Infection or allergic reaction (rare)',  value: 'infection' },
          { label: 'Temporary skin sensitivity or discoloration',  value: 'sensitivity' }
        ]
      },
      {
        label: 'Aftercare Instructions Acknowledged', 
        type: 'checkbox',
        required: true,
        options: [
          { label: 'Avoid touching treated areas for 24 hours',  value: 'no_touching' },
          { label: 'Avoid exercise, alcohol, and saunas for 24-48 hours', value: 'no_exercise' },
          { label: 'Apply cold compresses if needed',  value: 'cold_compress' },
          { label: 'Follow all technician instructions',  value: 'follow_instructions' }
        ]
      },
      {
        label: 'Photo/Media Consent', 
        type: 'select',
        required: true,
        options: [
          { label: 'Internal medical records only',  value: 'internal' },
          { label: 'Marketing and educational purposes',  value: 'marketing' },
          { label: 'I do NOT consent',  value: 'no_consent' }
        ]
      },
      { label: 'Date',  type: 'date', required: true }
    ]
  },

  // 10. XERF TREATMENT
  {
    title: 'XERF Treatment Consent Form',
    description: createLexicalContent('Comprehensive consent form for XERF (Exosome RF) treatments, including medical history, pre/post-care instructions, and informed consent.'),
    mediaConsentScope: 'none',
    content: createLexicalContent(`
### XERF™ RF Patient Pre-Treatment Care Instructions
* Avoid exposure to the sun and tanning (including tanning bed and self-tanners) for at least 2-4 weeks prior to treatment.
* Use a broad-spectrum SPF 30+ daily on areas to be treated.
* Discontinue use of retinoids (Retin-A, tretinoin), glycolic/salicylic acids, and other exfoliants at least 5-7 days before treatment.
* Avoid chemical peels, microdermabrasion, or waxing in the treatment area for 1-2 weeks before the session.
* To maximize the effectiveness of your treatment, make sure to drink plenty of water in the 24–48 hours leading up to your appointment.
* Inform your provider of any metal implants, pacemakers, or defibrillators.
* Antiviral medication may be prescribed if you have a history of cold sores.
* It is recommended that hair-bearing areas within the treatment area are shaved about 1-2 days prior to treatment.
* No makeup, lotions, deodorant, or oil is allowed on the area to be treated on the day of treatment.

### XERF™ RF Patient Post Treatment Care Instructions
* Mild erythema (redness) and edema (swelling) may appear immediately following treatment and can persist for up to 1-3 days.
* Do not use a cooling or ice pack in the treatment area post treatment.
* A non-occlusive topical product, such as a gentle moisturizer can be applied to soothe the treated area. Moisturize daily.
* Increased redness may result from any activity that increases blood flow or body temperature.
* Avoid using cosmetics containing alcohol for at least 1 week after treatment.
* To minimize the risk of hyperpigmentation, avoid sun exposure. Apply a broad-spectrum sunscreen with SPF 50 or higher at all times throughout the treatment series.
* Contact your treatment provider with any questions or concerns.

### GENERAL INFORMED CONSENT
I request and authorize the designated, licensed healthcare professional, using the CYNOSURE LUTRONIC XERF, to perform the procedure.

The nature and effects of the procedure, the risks involved, as well as alternative methods of treatment have been fully explained to me by the physician or designated person and I understand them.

I have been thoroughly and completely advised regarding the procedure. I understand that the practice of medicine and surgery is not an exact science and no results have been guaranteed. I certify that no guarantees have been made by anyone regarding the procedure(s) I have requested and authorized. I understand that possible adverse effects may include but are not limited to bleeding, infection, scarring, skin contour irregularities, asymmetry, burns, allergic reaction and topical anesthesia related complications can occur and should be discussed and understood.

I understand the importance of pre-treatment and post-treatment instructions and that my failure to comply with these instructions may increase the possibility of complications.
    `),
    intakeFields: [
      // Client Info
      { label: 'Last Name', type: 'text', required: true },
      { label: 'First Name', type: 'text', required: true },
      { label: 'Address', type: 'text', required: true },
      { label: 'Date of Birth', type: 'date', required: true },
      { label: 'Phone Number', type: 'text', required: true },
      {
        label: 'Gender',
        type: 'select',
        required: true,
        options: [
            { label: 'Female', value: 'female' },
            { label: 'Male', value: 'male' },
            { label: 'Other', value: 'other' }
        ]
      },
      {
        label: 'Fitzpatrick Skin Type',
        type: 'select',
        required: true,
        options: [
            { label: 'Type I (Pale white; always burns)', value: 'type_1' },
            { label: 'Type II (White; usually burns)', value: 'type_2' },
            { label: 'Type III (White; sometimes mild burn)', value: 'type_3' },
            { label: 'Type IV (Moderate brown; rarely burns)', value: 'type_4' },
            { label: 'Type V (Dark brown; very rarely burns)', value: 'type_5' },
            { label: 'Type VI (Deeply pigmented; never burns)', value: 'type_6' }
        ]
      },
      { label: 'Family Doctor', type: 'text', required: false },
      { label: 'Family Doctor Phone', type: 'text', required: false },
      { label: 'Pharmacy', type: 'text', required: false },
      { label: 'Pharmacy Phone', type: 'text', required: false },
      { label: 'Emergency Contact', type: 'text', required: true },
      { label: 'Emergency Contact Phone', type: 'text', required: true },

      // Treatment Goals
      { label: 'Which body area/areas or condition would you like treated?', type: 'textarea', required: true },

      // Medical Questionnaire
      { label: '1. Do you have ANY current or chronic medical illnesses?', type: 'boolean', required: true },
      { label: 'If Yes, please list (history of heat urticaria, diabetes, autoimmune disorders, etc.)', type: 'textarea', required: false },

      { label: '2. Do you have ANY current or chronic skin conditions?', type: 'boolean', required: true },
      { label: 'If Yes, please list (vitiligo, eczema, melasma, psoriasis, etc.)', type: 'textarea', required: false },

      { label: '3. Are you currently under a doctor\'s care?', type: 'boolean', required: true },
      { label: 'If Yes, for what reason?', type: 'text', required: false },

      { label: '4. Do you take/use ANY medications, vitamins, supplements daily?', type: 'boolean', required: true },
      { label: 'If Yes, please list', type: 'textarea', required: false },

      { label: '5. Have you ever had Gold Therapy Treatment?', type: 'boolean', required: true },

      { label: '6. Are there any topical products you use on your skin daily?', type: 'textarea', required: false },

      { label: '7. Do you take/use ANY systemic/oral steroids?', type: 'boolean', required: true },

      { label: '8. Do you have ANY allergies (medications, foods, latex)?', type: 'boolean', required: true },
      { label: 'If Yes, please list', type: 'text', required: false },

      { label: '9. (For women) Are you or could you be pregnant?', type: 'boolean', required: false },

      { label: '10. (For women) Are menstrual periods regular / PCOS?', type: 'boolean', required: false },

      { label: '11. History of herpes I or II in treatment area?', type: 'boolean', required: true },

      { label: '12. History of keloid scarring?', type: 'boolean', required: true },

      { label: '13. History of light induced seizures?', type: 'boolean', required: true },

      { label: '14. Open sores or lesions?', type: 'boolean', required: true },

      { label: '15. History of radiation therapy in treatment area?', type: 'boolean', required: true },

      { label: '16. Used anticoagulants/blood thinners in last 6 months?', type: 'boolean', required: true },
      { label: 'If Yes, please list product and date', type: 'text', required: false },

      { label: '17. Used glycolic/AHA/BHA/exfoliants in last 3 months?', type: 'boolean', required: true },
      { label: 'If Yes, please list product and date', type: 'text', required: false },

      { label: '18. Permanent make-up, tattoos, implants, fillers?', type: 'boolean', required: true },
      { label: 'If Yes, list locations and dates', type: 'text', required: false },

      { label: '19. Botulinum (Botox/Dysport)?', type: 'boolean', required: true },
      { label: 'If Yes, list locations and dates', type: 'text', required: false },

      { label: '20. Accutane (last 12 months)?', type: 'boolean', required: true },

      { label: '21. Tretinoin (Retin-A) (last 6 months)?', type: 'boolean', required: true },

      { label: '22. Unprotected sun exposure/tanning (last 4-6 weeks)?', type: 'boolean', required: true },

      // Consent
      { label: 'I agree to have photographs taken of the area to be treated', type: 'boolean', required: true },

      { label: 'Signature', type: 'text', required: true },
      { label: 'Date', type: 'date', required: true },

      // Staff Section
      { label: 'Fitzpatrick Skin Type', type: 'text', required: false },
      { label: 'Treatment Notes', type: 'textarea', required: false }
    ]
  }
];

export { forms };







