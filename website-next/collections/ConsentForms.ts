import { CollectionConfig } from 'payload';

const ConsentForms: CollectionConfig = {
  slug: 'consent-forms',
  labels: {
    singular: 'Consent Form',
    plural: 'Consent Forms',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Operations',
    defaultColumns: ['title', 'version', 'updatedAt'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'description',
      type: 'richText',
      localized: true,
    },
    {
      name: 'mediaConsentScope',
      type: 'select',
      label: 'Media Consent Scope (Default)',
      options: [
        { label: 'No Consent (Medical Only)', value: 'none' },
        { label: 'Internal Use Only (Training/Records)', value: 'internal' },
        { label: 'Marketing & Public Use', value: 'marketing' },
      ],
      defaultValue: 'none',
      required: true,
      admin: {
        description: 'Defines the level of media usage consent this form is requesting.',
      },
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      localized: true,
    },
    {
      name: 'intakeFields',
      type: 'array',
      label: 'Intake Fields (Structured Data)',
      admin: {
        description: 'Define fields that the customer must fill out. These can be mapped to their profile.',
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'type',
          type: 'select',
          required: true,
          options: [
            { label: 'Text (Short)', value: 'text' },
            { label: 'Text (Long)', value: 'textarea' },
            { label: 'Date', value: 'date' },
            { label: 'Yes/No', value: 'boolean' },
            { label: 'Checkbox', value: 'checkbox' },
            { label: 'Dropdown (Select)', value: 'select' },
          ],
        },
        {
          name: 'options',
          type: 'array',
          label: 'Options (for Dropdown)',
          admin: {
            condition: (data, siblingData) => siblingData.type === 'select',
          },
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
            },
            {
              name: 'value',
              type: 'text',
              required: true,
            },
          ],
        },
        {
          name: 'suggestions',
          type: 'array',
          label: 'Quick Suggestions (Chips)',
          admin: {
            description: 'Pre-defined answers users can click to fill text fields (e.g., "None", "Penicillin" for Allergies)',
            condition: (data, siblingData) => ['text', 'textarea'].includes(siblingData.type),
          },
          fields: [
            {
              name: 'text',
              type: 'text',
              required: true,
              localized: true,
            },
          ],
        },
        {
          name: 'required',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'mapToProfile',
          type: 'select',
          label: 'Map to Customer Profile',
          admin: {
            description: 'If selected, the answer will update this field in the customer\'s profile.',
          },
          options: [
            { label: 'None', value: 'none' },
            { label: 'Medical - Allergies', value: 'medicalHistory.allergies' },
            { label: 'Medical - Medications', value: 'medicalHistory.medications' },
            { label: 'Medical - Conditions', value: 'medicalHistory.conditions' },
            { label: 'Medical - Surgeries', value: 'medicalHistory.surgeries' },
            { label: 'Medical - Skincare Routine', value: 'medicalHistory.skincareRoutine' },
            { label: 'Medical - Lifestyle', value: 'medicalHistory.lifestyle' },
            { label: 'Medical - Contraindications', value: 'medicalHistory.contraindications' },
            { label: 'Medical - Skin Type', value: 'medicalHistory.skinType' },
            { label: 'Medical - Notes', value: 'medicalHistory.notes' },
            { label: 'Customer - Address', value: 'address' },
            { label: 'Customer - DOB', value: 'dob' },
            { label: 'Customer - Gender', value: 'gender' },
          ],
        },
      ],
    },
    {
      name: 'version',
      type: 'text',
      required: true,
      defaultValue: '1.0',
    },
    {
      name: 'requiredSignatures',
      type: 'select',
      options: [
        { label: 'Client Only', value: 'client' },
        { label: 'Client & Staff', value: 'both' },
      ],
      defaultValue: 'client',
    },
    {
      name: 'isRequiredForAllServices',
      type: 'checkbox',
      label: 'Required for ALL Services',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'If checked, this form will be required for every booking regardless of service.',
      },
    },
    {
      name: 'requiredServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Select services that require this consent form (ignored if "Required for ALL" is checked)',
        condition: (data) => !data.isRequiredForAllServices,
      },
    },
    {
      name: 'requiredCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Select categories that require this consent form (e.g. All Facials)',
        condition: (data) => !data.isRequiredForAllServices,
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'validityPeriod',
      type: 'number',
      admin: {
        description: 'Number of days this form is valid for (e.g., 365)',
      },
    },
    {
      name: 'relatedServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
    },
  ],
};

export default ConsentForms;
