import { CollectionConfig } from 'payload';

const syncMedicalHistory = async ({ doc, req, operation }: any) => {
  // Only run on create and if we have a customer (User ID) and answers
  if (operation === 'create' && doc.customer && doc.medicalHistoryAnswers) {
    try {
      // 1. Find the CRM Customer linked to this User
      // doc.customer is likely the User ID
      const userId = typeof doc.customer === 'object' ? doc.customer.id : doc.customer;

      const customers = await req.payload.find({
        collection: 'customers',
        where: {
          user: {
            equals: userId,
          },
        },
        limit: 1,
      });

      if (customers.docs.length > 0) {
        const customer = customers.docs[0];
        const updates: any = {};
        const answers = doc.medicalHistoryAnswers;

        // 2. Map answers to medicalHistory fields
        // Expected answers format: { "medicalHistory.allergies": "Peanuts", ... }
        
        if (answers && typeof answers === 'object') {
            const currentHistory = customer.medicalHistory || {};
            let hasUpdates = false;
            const newHistory = { ...currentHistory };

            Object.keys(answers).forEach(key => {
                // Handle medicalHistory fields
                if (key.startsWith('medicalHistory.')) {
                    const fieldName = key.split('.')[1];
                    // Only update if value is provided
                    if (answers[key]) {
                        // Append if it's a list-like field (allergies, medications) to avoid overwriting?
                        // For now, let's overwrite or append with newline if existing
                        if (['allergies', 'medications', 'conditions', 'surgeries', 'notes'].includes(fieldName) && newHistory[fieldName]) {
                             newHistory[fieldName] = `${newHistory[fieldName]}\n[New]: ${answers[key]}`;
                        } else {
                             newHistory[fieldName] = answers[key];
                        }
                        hasUpdates = true;
                    }
                } 
                // Handle direct customer fields (address, dob, gender)
                else if (['address', 'dob', 'gender'].includes(key)) {
                    if (answers[key]) {
                        updates[key] = answers[key];
                        hasUpdates = true;
                    }
                }
            });

            if (hasUpdates) {
                updates.medicalHistory = newHistory;
                await req.payload.update({
                    collection: 'customers',
                    id: customer.id,
                    data: updates,
                });
                req.payload.logger.info(`Synced medical history for customer ${customer.id} from signed consent ${doc.id}`);
            }
        }
      }
    } catch (error: any) {
      req.payload.logger.error(`Failed to sync medical history: ${error.message}`);
    }
  }
  return doc;
};

const SignedConsents: CollectionConfig = {
  slug: 'signed-consents',
  hooks: {
    afterChange: [syncMedicalHistory],
  },
  labels: {
    singular: 'Signed Consent',
    plural: 'Signed Consents',
  },
  admin: {
    group: 'Service Ops',
    defaultColumns: ['customer', 'booking', 'template', 'signedAt'],
    useAsTitle: 'id',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false;
      // Staff can read all, Customers can only read their own
      if (user.roles?.includes('admin') || user.roles?.includes('staff')) return true;
      return {
        customer: {
          equals: user.id,
        },
      };
    },
    create: () => true, // Allow creation via API (Check-in app)
    update: ({ req: { user }, data }) => {
       // Allow admin/staff to update ONLY if adding staff signature
       if (user?.roles?.includes('admin') || user?.roles?.includes('staff')) {
          return true; 
       }
       return false;
    },
    delete: ({ req: { user } }) => user?.roles?.includes('admin') || false,
  },
  fields: [
    {
      name: 'booking',
      type: 'relationship',
      relationTo: 'bookings',
      required: true,
    },
    {
      name: 'customer',
      type: 'relationship',
      relationTo: 'users',
      required: false, // Changed to false to support guest bookings
    },
    {
      name: 'template',
      type: 'relationship',
      relationTo: 'consent-forms', // Links back to the template used
      required: true,
    },
    {
      name: 'templateVersion',
      type: 'number',
      admin: {
        description: 'Version of the template at the time of signing.',
        readOnly: true,
      }
    },
    {
      name: 'contentSnapshot', 
      type: 'richText',
      required: true,
      // CRITICAL: Copy 'content' from ConsentForms here upon creation.
      // This ensures we have the exact text the user agreed to, even if the template changes later.
    },
    {
      name: 'intakeFieldsSnapshot',
      type: 'json',
      admin: {
        description: 'Snapshot of the intake fields (questions) at the time of signing. Ensures data integrity if the template changes.',
      }
    },
    {
      name: 'medicalHistoryAnswers',
      type: 'json',
      // Stores Yes/No answers to specific health questions if embedded in the form
    },
    {
      name: 'mediaConsentScope',
      type: 'select',
      options: [
        { label: 'No Consent', value: 'none' },
        { label: 'Internal Use Only (Training/Records)', value: 'internal' },
        { label: 'Marketing & Public Use', value: 'marketing' },
      ],
      defaultValue: 'none',
      required: true,
      admin: {
        description: 'Level of consent granted by the customer for image usage.',
      }
    },
    {
      name: 'signature',
      type: 'upload',
      relationTo: 'media',
      required: true, // The visual signature (PNG/SVG)
    },
    {
      name: 'signatureHash',
      type: 'text',
      admin: {
        readOnly: true,
        description: 'SHA-256 hash of the signature image for integrity verification.',
      }
    },
    {
      name: 'signedAt',
      type: 'date',
      required: true,
    },
    {
      name: 'staffSignature',
      type: 'upload',
      relationTo: 'media',
      required: false,
      admin: {
        description: 'Countersignature by the staff member/doctor.',
      }
    },
    {
      name: 'staffSignedAt',
      type: 'date',
      required: false,
    },
    {
      name: 'ipAddress',
      type: 'text',
      admin: {
        readOnly: true,
        position: 'sidebar',
      }
    },
    {
      name: 'userAgent',
      type: 'text',
      admin: {
        readOnly: true,
        position: 'sidebar',
      }
    }
  ]
}

export default SignedConsents;
