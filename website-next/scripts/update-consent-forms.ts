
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
  {
    title: 'General Client Intake & Medical History',
    description: createLexicalContent('Mandatory intake form for all new clients. Includes medical history and general liability waiver.'),
    content: createLexicalContent(`
IVY BEAUTY & SPA - GENERAL CONSENT & LIABILITY WAIVER

I hereby authorize IVY Beauty & Spa and its designated staff to perform aesthetic and medical spa treatments. I understand that the practice of medicine and aesthetics is not an exact science, and no guarantees have been made to me as to the results of treatments.

MEDICAL HISTORY ACCURACY
I certify that the medical history information I have provided is complete and accurate. I understand that withholding information about my health history (including allergies, medications, and medical conditions) may increase the risk of complications.

CANCELLATION POLICY
I understand that a 24-hour notice is required for cancellations. Missed appointments may be subject to a cancellation fee.

PRIVACY POLICY (GDPR/PIPEDA)
Your personal and medical information is confidential and will be used solely for your treatment and safety. We do not share your data with third parties without your consent, except as required by law.

By signing below, I acknowledge that I have read and understood this agreement.
    `),
    requiredSignatures: 'client',
    isRequiredForAllServices: true,
    intakeFields: [
      {
        label: 'Full Name',
        type: 'text' as 'text',
        required: true,
        mapToProfile: 'none' as 'none'
      },
      {
        label: 'Date of Birth',
        type: 'text' as 'text', // Using text for simplicity in form, mapped to date in profile if format matches
        required: true,
        mapToProfile: 'dob' as 'dob'
      },
      {
        label: 'Current Address',
        type: 'textarea' as 'textarea',
        required: true,
        mapToProfile: 'address' as 'address'
      },
      {
        label: 'Do you have any known allergies? (Foods, Latex, Lidocaine, etc.)',
        type: 'textarea' as 'textarea',
        required: true,
        mapToProfile: 'medicalHistory.allergies' as 'medicalHistory.allergies'
      },
      {
        label: 'Are you currently taking any medications or supplements?',
        type: 'textarea' as 'textarea',
        required: true,
        mapToProfile: 'medicalHistory.medications' as 'medicalHistory.medications'
      },
      {
        label: 'Do you have any chronic medical conditions? (Diabetes, Autoimmune, etc.)',
        type: 'textarea' as 'textarea',
        required: true,
        mapToProfile: 'medicalHistory.conditions' as 'medicalHistory.conditions'
      },
      {
        label: 'Are you pregnant, breastfeeding, or planning to become pregnant?',
        type: 'boolean' as 'boolean',
        required: true,
        mapToProfile: 'medicalHistory.contraindications' as 'medicalHistory.contraindications'
      },
      {
        label: 'Describe your current skincare routine:',
        type: 'textarea' as 'textarea',
        required: false,
        mapToProfile: 'medicalHistory.skincareRoutine' as 'medicalHistory.skincareRoutine'
      }
    ]
  },
  {
    title: 'Botulinum Toxin (Botox/Dysport) Consent',
    description: createLexicalContent('Consent form for Neurotoxin injections.'),
    content: createLexicalContent(`
INFORMED CONSENT FOR BOTULINUM TOXIN TREATMENT

NATURE OF PROCEDURE
Botulinum toxin (Botox/Dysport) is injected into muscles to reduce the appearance of wrinkles caused by muscle movement.

RISKS AND SIDE EFFECTS
Common side effects include:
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
    requiredSignatures: 'both' as 'both', // Staff must also sign to confirm injection
    isRequiredForAllServices: false,
    intakeFields: [
      {
        label: 'Have you had Botox/Dysport before?',
        type: 'boolean' as 'boolean',
        required: true,
        mapToProfile: 'none' as 'none'
      },
      {
        label: 'Do you have any neuromuscular disorders (e.g., ALS, Myasthenia Gravis)?',
        type: 'boolean' as 'boolean',
        required: true,
        mapToProfile: 'medicalHistory.conditions' as 'medicalHistory.conditions'
      },
      {
        label: 'Are you taking blood thinners (Aspirin, Ibuprofen, Fish Oil)?',
        type: 'boolean' as 'boolean',
        required: true,
        mapToProfile: 'medicalHistory.medications' as 'medicalHistory.medications'
      }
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
    requiredSignatures: 'both' as 'both',
    isRequiredForAllServices: false,
    intakeFields: [
      {
        label: 'Have you had Dermal Fillers before?',
        type: 'boolean' as 'boolean',
        required: true,
        mapToProfile: 'none' as 'none'
      },
      {
        label: 'Do you have a history of cold sores (Herpes Simplex)?',
        type: 'boolean' as 'boolean',
        required: true,
        mapToProfile: 'medicalHistory.conditions' as 'medicalHistory.conditions'
      },
      {
        label: 'Have you had dental work in the last 2 weeks or planned in the next 2 weeks?',
        type: 'boolean' as 'boolean',
        required: true,
        mapToProfile: 'none' as 'none'
      }
    ]
  },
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
    requiredSignatures: 'client' as 'client',
    isRequiredForAllServices: false,
    intakeFields: [
      {
        label: 'Have you had sun exposure or used tanning beds in the last 4 weeks?',
        type: 'boolean' as 'boolean',
        required: true,
        mapToProfile: 'medicalHistory.lifestyle' as 'medicalHistory.lifestyle'
      },
      {
        label: 'Are you currently using Retin-A, Retinol, or photosensitizing medications?',
        type: 'boolean' as 'boolean',
        required: true,
        mapToProfile: 'medicalHistory.medications' as 'medicalHistory.medications'
      },
      {
        label: 'What is your natural skin type (Fitzpatrick)?',
        type: 'select' as 'select',
        required: true,
        mapToProfile: 'medicalHistory.skinType' as 'medicalHistory.skinType',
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
  }
];

async function updateConsentForms() {
  const payload = await getPayloadClient();
  console.log('Starting Consent Forms Update...');

  for (const form of forms) {
    console.log(`Processing: ${form.title}`);
    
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
        data: form as any,
      });
      console.log(`Updated: ${form.title}`);
    } else {
      // Create new
      await payload.create({
        collection: 'consent-forms',
        data: form as any,
      });
      console.log(`Created: ${form.title}`);
    }
  }

  console.log('All forms updated successfully.');
  process.exit(0);
}

updateConsentForms();
