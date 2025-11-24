import { CollectionConfig } from 'payload';

const SignedConsents: CollectionConfig = {
  slug: 'signed-consents',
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
    update: () => false, // IMMUTABLE: Cannot change after signing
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
      name: 'contentSnapshot', 
      type: 'richText',
      required: true,
      // CRITICAL: Copy 'content' from ConsentForms here upon creation.
      // This ensures we have the exact text the user agreed to, even if the template changes later.
    },
    {
      name: 'medicalHistoryAnswers',
      type: 'json',
      // Stores Yes/No answers to specific health questions if embedded in the form
    },
    {
      name: 'signature',
      type: 'upload',
      relationTo: 'media',
      required: true, // The visual signature (PNG/SVG)
    },
    {
      name: 'signedAt',
      type: 'date',
      required: true,
    }
  ]
}

export default SignedConsents;
