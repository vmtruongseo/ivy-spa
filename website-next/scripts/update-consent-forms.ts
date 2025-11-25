
import { getPayloadClient } from '../lib/payload';

const createLexicalContent = (text: string) => ({
  root: {
    children: [
      {
        children: [
          {
            detail: 0,
            format: 0,
            mode: 'normal' as 'normal',
            style: '',
            text: text,
            type: 'text',
            version: 1,
          },
        ],
        direction: 'ltr' as 'ltr',
        format: '' as '',
        indent: 0,
        type: 'paragraph',
        version: 1,
      },
    ],
    direction: 'ltr' as 'ltr',
    format: '' as '',
    indent: 0,
    type: 'root',
    version: 1,
  },
});

const forms = [
  // 1. GENERAL INTAKE (MANDATORY FOR ALL)
  {
    title: 'General Client Intake & Medical History',
    description: createLexicalContent('Mandatory intake form for all new clients. Includes medical history, photo consent, and liability waiver.'),
    content: createLexicalContent(`
IVY BEAUTY & SPA - GENERAL CONSENT & LIABILITY WAIVER

I hereby authorize IVY Beauty & Spa and its designated staff to perform aesthetic and medical spa treatments. I understand that the practice of aesthetics is not an exact science, and no guarantees have been made to me as to the results of treatments.

MEDICAL HISTORY ACCURACY
I certify that the medical history information I have provided is complete and accurate. I understand that withholding information about my health history (including allergies, medications, and medical conditions) may increase the risk of complications.

PHOTOGRAPHY & VIDEO RELEASE
1. Medical Records (Mandatory): I consent to the taking of photographs/videos for my medical records to monitor treatment progress. These will remain confidential.
2. Marketing (Optional): I grant IVY Beauty & Spa permission to use my before/after photos for marketing purposes (website, social media) provided my identity is kept confidential (eyes blocked or face cropped where possible).

CANCELLATION POLICY
I understand that a 24-hour notice is required for cancellations. Missed appointments may be subject to a cancellation fee.

PRIVACY POLICY (PIPEDA/GDPR)
Your personal and medical information is confidential and will be used solely for your treatment and safety. We do not share your data with third parties without your consent, except as required by law.

By signing below, I acknowledge that I have read and understood this agreement.
    `),
    requiredSignatures: 'client',
    isRequiredForAllServices: true,
    intakeFields: [
      { label: 'Full Name', type: 'text', required: true, mapToProfile: 'none' },
      { label: 'Date of Birth', type: 'text', required: true, mapToProfile: 'dob' },
      { label: 'Current Address', type: 'textarea', required: true, mapToProfile: 'address' },
      { label: 'Emergency Contact Name', type: 'text', required: true, mapToProfile: 'none' },
      { label: 'Emergency Contact Phone', type: 'text', required: true, mapToProfile: 'none' },
      { 
        label: 'Do you have any known allergies? (Foods, Latex, Lidocaine, etc.)', 
        type: 'textarea', 
        required: true, 
        mapToProfile: 'medicalHistory.allergies',
        suggestions: [
          { text: 'None' }, { text: 'Latex' }, { text: 'Lidocaine' }, { text: 'Penicillin' }, 
          { text: 'Sulfa' }, { text: 'Aspirin' }, { text: 'Seafood' }, { text: 'Nuts' }
        ]
      },
      { 
        label: 'Are you currently taking any medications (Accutane, Blood Thinners)?', 
        type: 'textarea', 
        required: true, 
        mapToProfile: 'medicalHistory.medications',
        suggestions: [
          { text: 'None' }, { text: 'Accutane' }, { text: 'Retin-A' }, { text: 'Antibiotics' }, 
          { text: 'Blood Thinners' }, { text: 'Aspirin' }, { text: 'Vitamins' }
        ]
      },
      { 
        label: 'Do you have any chronic medical conditions? (Diabetes, Autoimmune, Keloids)', 
        type: 'textarea', 
        required: true, 
        mapToProfile: 'medicalHistory.conditions',
        suggestions: [
          { text: 'None' }, { text: 'Diabetes' }, { text: 'High Blood Pressure' }, 
          { text: 'Keloids' }, { text: 'Herpes Simplex' }, { text: 'Eczema/Psoriasis' }, { text: 'Autoimmune' }
        ]
      },
      { label: 'Are you pregnant, breastfeeding, or planning to become pregnant?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.contraindications' },
      { label: 'I consent to the use of my photos for MARKETING purposes (Social Media/Website)', type: 'boolean', required: true, mapToProfile: 'none' }
    ]
  },

  // 2. ADVANCED SKIN TREATMENTS (Facials, Peels, Microneedling)
  {
    title: 'Advanced Skin Treatment Consent',
    description: createLexicalContent('Consent for Facials, Chemical Peels, Microneedling, and Advanced Skin Therapies.'),
    content: createLexicalContent(`
INFORMED CONSENT FOR ADVANCED SKIN TREATMENTS

NATURE OF PROCEDURE
Treatments may include chemical peels, microdermabrasion, microneedling, or extractions designed to exfoliate, cleanse, and rejuvenate the skin.

RISKS AND SIDE EFFECTS
- Redness, swelling, and sensitivity (common).
- Peeling or flaking of the skin (expected with peels).
- Temporary hyperpigmentation or hypopigmentation (rare).
- Minor breakouts or "purging" (common after deep cleansing).
- Risk of infection or scarring (rare, if aftercare is not followed).

CONTRAINDICATIONS
I confirm I am NOT currently using Accutane (Isotretinoin) or have used it in the past 6 months. I am not using Retin-A/Retinol within the last 3-5 days.

POST-CARE
I agree to follow post-care instructions, including avoiding direct sun exposure and wearing SPF 30+ daily.

I understand the risks and consent to the treatment.
    `),
    requiredSignatures: 'client',
    isRequiredForAllServices: false,
    requiredCategories: ['facial', 'medical-treatment', 'advanced-treatment', 'anti-aging'],
    intakeFields: [
      { label: 'Have you used Accutane in the last 6 months?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.medications' },
      { label: 'Are you currently using Retinol, Glycolic Acid, or Salicylic Acid?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.skincareRoutine' },
      { label: 'Do you have a history of cold sores (Herpes Simplex)?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.conditions' }
    ]
  },

  // 3. PERMANENT MAKEUP (PMU)
  {
    title: 'Permanent Makeup (PMU) Consent',
    description: createLexicalContent('Consent for Microblading, Lip Blush, and Eyeliner Tattoo.'),
    content: createLexicalContent(`
INFORMED CONSENT FOR PERMANENT MAKEUP (PMU)

NATURE OF PROCEDURE
PMU involves the implantation of pigment into the dermis using needles. It is a semi-permanent procedure.

RISKS AND COMPLICATIONS
- Swelling, redness, and tenderness (normal).
- Asymmetry (faces are naturally asymmetrical; perfect symmetry is not guaranteed).
- Pigment fading or color change over time.
- Infection or allergic reaction to pigment (rare).
- MRI interference (rare, inform technician).

PRE-PROCEDURE
- No alcohol, caffeine, or blood thinners 24 hours prior.
- No Botox/Fillers in the area 2 weeks prior.

POST-PROCEDURE
- Keep the area clean and dry (or follow specific healing method provided).
- Do not pick scabs.
- Avoid sun exposure and swimming for 2 weeks.

I understand that a touch-up session is often required and is not included in the initial price unless specified.
    `),
    requiredSignatures: 'both',
    isRequiredForAllServices: false,
    requiredCategories: ['pmu'],
    intakeFields: [
      { label: 'Do you have previous PMU/Tattoo in the area?', type: 'boolean', required: true, mapToProfile: 'none' },
      { label: 'Do you tend to form Keloid scars?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.conditions' },
      { label: 'Do you have any blood-borne diseases (HIV, Hepatitis)?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.conditions' }
    ]
  },

  // 4. EYELASH EXTENSIONS
  {
    title: 'Eyelash Extension Consent',
    description: createLexicalContent('Consent for Eyelash Extensions application and removal.'),
    content: createLexicalContent(`
INFORMED CONSENT FOR EYELASH EXTENSIONS

RISKS
- Allergic reaction to the adhesive (swelling, itching, redness).
- Eye irritation or infection if not kept clean.
- Loss of natural lashes if extensions are pulled or picked.

MAINTENANCE
- Do not get lashes wet for 24 hours.
- Do not use oil-based products around the eyes.
- Fills are recommended every 2-3 weeks.

I understand that if I experience an allergic reaction, the extensions must be removed, but no refund will be issued for the service time.
    `),
    requiredSignatures: 'client',
    isRequiredForAllServices: false,
    requiredCategories: ['lashes'],
    intakeFields: [
      { label: 'Have you had eyelash extensions before?', type: 'boolean', required: true, mapToProfile: 'none' },
      { label: 'Do you have a history of eye infections or sensitivity?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.conditions' },
      { label: 'Are you able to lie still on your back for 1-2 hours?', type: 'boolean', required: true, mapToProfile: 'none' }
    ]
  },

  // 5. WAXING CONSENT
  {
    title: 'Waxing & Hair Removal Consent',
    description: createLexicalContent('Consent for Waxing services.'),
    content: createLexicalContent(`
INFORMED CONSENT FOR WAXING

RISKS
- Skin lifting (removal of top skin layer), redness, or bruising.
- Ingrown hairs.
- Allergic reaction to wax.

CONTRAINDICATIONS
Waxing cannot be performed if you are using:
- Accutane (last 6 months).
- Retin-A / Retinol (last 3-5 days).
- Antibiotics (some increase skin sensitivity).

I certify that I am not currently using any medications that thin the skin.
    `),
    requiredSignatures: 'client',
    isRequiredForAllServices: false,
    requiredCategories: ['waxing'],
    intakeFields: [
      { label: 'Are you using Retin-A, Retinol, or Accutane?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.medications' },
      { label: 'When was your last sun exposure / tanning?', type: 'text', required: true, mapToProfile: 'none' }
    ]
  },

  // 6. LASER HAIR REMOVAL
  {
    title: 'Laser Hair Removal Consent',
    description: createLexicalContent('Consent for Laser/IPL Hair Removal treatments.'),
    content: createLexicalContent(`
INFORMED CONSENT FOR LASER HAIR REMOVAL

HOW IT WORKS
The laser targets the melanin (pigment) in the hair follicle to inhibit growth. Multiple sessions are required.

RISKS
- Redness and swelling (perifollicular edema) is normal.
- Burns, blistering, or scabbing (rare).
- Hypopigmentation (white spots) or Hyperpigmentation (dark spots).

PRE-TREATMENT REQUIREMENTS
- No sun exposure or tanning beds for 4 weeks prior.
- No self-tanner for 2 weeks prior.
- Area must be shaved 24 hours prior.
- No waxing or plucking for 4 weeks prior.

I certify that I have not had sun exposure in the treated area recently.
    `),
    requiredSignatures: 'client',
    isRequiredForAllServices: false,
    requiredCategories: ['laser', 'laser-hair-removal'],
    intakeFields: [
      { label: 'Have you had sun exposure or used tanning beds in the last 4 weeks?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.lifestyle' },
      { label: 'Are you currently using Retin-A, Retinol, or photosensitizing medications?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.medications' },
      { 
        label: 'What is your natural skin type (Fitzpatrick)?', 
        type: 'select', 
        required: true, 
        mapToProfile: 'medicalHistory.skinType',
        options: [
          { label: 'Type I (Pale white)', value: 'I' },
          { label: 'Type II (White)', value: 'II' },
          { label: 'Type III (White to Olive)', value: 'III' },
          { label: 'Type IV (Moderate Brown)', value: 'IV' },
          { label: 'Type V (Dark Brown)', value: 'V' },
          { label: 'Type VI (Deeply Pigmented)', value: 'VI' },
        ]
      }
    ]
  },

  // 7. BODY & MASSAGE
  {
    title: 'Body Treatment & Massage Consent',
    description: createLexicalContent('Consent for Massage, Body Contouring, and Head Spa.'),
    content: createLexicalContent(`
INFORMED CONSENT FOR BODY TREATMENTS & MASSAGE

NATURE OF SERVICE
Massage and body treatments are for relaxation and therapeutic purposes. They are not a substitute for medical examination or diagnosis.

HEALTH STATUS
I agree to inform the therapist of any pain, discomfort, or medical conditions (e.g., pregnancy, blood clots, recent injuries).

DRAPING POLICY
Professional draping will be used at all times to ensure privacy and comfort. Only the area being worked on will be exposed.

I understand that any illicit or sexually suggestive remarks or advances will result in immediate termination of the session.
    `),
    requiredSignatures: 'client',
    isRequiredForAllServices: false,
    requiredCategories: ['body', 'massage', 'head-spa', 'body-treatment'],
    intakeFields: [
      { label: 'Are you pregnant?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.contraindications' },
      { 
        label: 'Do you have any recent injuries or surgeries?', 
        type: 'textarea', 
        required: true, 
        mapToProfile: 'medicalHistory.surgeries',
        suggestions: [
          { text: 'None' }, { text: 'Back Pain' }, { text: 'Neck Pain' }, 
          { text: 'Shoulder Pain' }, { text: 'Recent Surgery' }, { text: 'C-Section' }
        ]
      },
      { label: 'Pressure Preference (Light, Medium, Firm)', type: 'select', required: true, mapToProfile: 'none', options: [{label: 'Light', value: 'light'}, {label: 'Medium', value: 'medium'}, {label: 'Firm', value: 'firm'}] }
    ]
  },

  // 8. INJECTABLES (Botox/Filler) - Optional/Future Use
  {
    title: 'Botulinum Toxin (Botox/Dysport) Consent',
    description: createLexicalContent('Consent form for Neurotoxin injections.'),
    content: createLexicalContent(`
INFORMED CONSENT FOR BOTULINUM TOXIN TREATMENT

NATURE OF PROCEDURE
Botulinum toxin (Botox/Dysport) is injected into muscles to reduce the appearance of wrinkles caused by muscle movement.

RISKS AND SIDE EFFECTS
- Bruising, swelling, or redness at injection sites.
- Temporary headache.
- Rare: Eyelid drooping (ptosis) or brow drooping (usually temporary).
- Rare: Asymmetry.

POST-TREATMENT INSTRUCTIONS
- Do not lie down for 4 hours after treatment.
- Do not massage the treated area for 24 hours.
- Avoid strenuous exercise for 24 hours.

I understand the risks and benefits of this treatment and consent to the procedure.
    `),
    requiredSignatures: 'both',
    isRequiredForAllServices: false,
    // No category linked yet as 'injectables' category doesn't exist in services.json
    intakeFields: [
      { label: 'Have you had Botox/Dysport before?', type: 'boolean', required: true, mapToProfile: 'none' },
      { label: 'Do you have any neuromuscular disorders (e.g., ALS, Myasthenia Gravis)?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.conditions' },
      { label: 'Are you taking blood thinners (Aspirin, Ibuprofen, Fish Oil)?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.medications' }
    ]
  },
  {
    title: 'Dermal Filler Consent',
    description: createLexicalContent('Consent form for Hyaluronic Acid Dermal Fillers.'),
    content: createLexicalContent(`
INFORMED CONSENT FOR DERMAL FILLER INJECTION

NATURE OF PROCEDURE
Dermal fillers (e.g., Juvederm, Restylane) are injected under the skin to restore volume and smooth wrinkles.

RISKS AND COMPLICATIONS
- Common: Bruising, swelling, redness, tenderness.
- Rare: Lumps or nodules.
- Very Rare but Serious: Vascular occlusion (blockage of blood vessel) which can lead to tissue necrosis or blindness.
- Infection.

REVERSIBILITY
Hyaluronic acid fillers can be dissolved with Hyaluronidase if necessary.

I confirm I do not have an active infection at the injection site. I understand the risks and consent to treatment.
    `),
    requiredSignatures: 'both',
    isRequiredForAllServices: false,
    intakeFields: [
      { label: 'Have you had Dermal Fillers before?', type: 'boolean', required: true, mapToProfile: 'none' },
      { label: 'Do you have a history of cold sores (Herpes Simplex)?', type: 'boolean', required: true, mapToProfile: 'medicalHistory.conditions' },
      { label: 'Have you had dental work in the last 2 weeks or planned in the next 2 weeks?', type: 'boolean', required: true, mapToProfile: 'none' }
    ]
  }
];

async function updateConsentForms() {
  const payload = await getPayloadClient();
  console.log('Starting Consent Forms Update...');

  // 1. Fetch all categories to map slugs to IDs
  const categories = await payload.find({
    collection: 'categories',
    limit: 100,
  });
  
  if (categories.docs.length > 0) {
    console.log('Sample Category:', JSON.stringify(categories.docs[0], null, 2));
  }

  const categoryMap = new Map(categories.docs.map((cat: any) => [cat.slug, cat.id]));
  console.log('Loaded Categories:', Array.from(categoryMap.keys()));

  for (const form of forms) {
    console.log(`Processing: ${form.title}`);
    
    // Resolve category slugs to IDs
    let categoryIds: string[] = [];
    if (form.requiredCategories && Array.isArray(form.requiredCategories)) {
      categoryIds = form.requiredCategories
        .map((slug: string) => categoryMap.get(slug))
        .filter((id: string | undefined) => id !== undefined) as string[];
      
      if (categoryIds.length !== form.requiredCategories.length) {
        console.warn(`Warning: Some categories not found for form "${form.title}". Provided: ${form.requiredCategories}, Found: ${categoryIds.length}`);
      }
    }

    const formData = {
      ...form,
      requiredCategories: categoryIds.length > 0 ? categoryIds : undefined,
    };

    // Check if form exists
    const existing = await payload.find({
      collection: 'consent-forms',
      where: {
        title: {
          equals: form.title,
        },
      },
    });

    if (existing.docs.length > 0) {
      // Update existing
      const id = existing.docs[0].id;
      await payload.update({
        collection: 'consent-forms',
        id,
        data: formData as any,
      });
      console.log(`Updated: ${form.title}`);
    } else {
      // Create new
      await payload.create({
        collection: 'consent-forms',
        data: formData as any,
      });
      console.log(`Created: ${form.title}`);
    }
  }

  console.log('All forms updated successfully.');
  process.exit(0);
}

updateConsentForms();
