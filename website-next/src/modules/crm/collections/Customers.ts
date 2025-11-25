import { CollectionConfig } from 'payload';

const Customers: CollectionConfig = {
  slug: 'customers',
  labels: {
    singular: 'Customer',
    plural: 'Customers',
  },
  admin: {
    useAsTitle: 'fullName',
    group: 'CRM',
    defaultColumns: ['fullName', 'phone', 'email', 'loyaltyPoints'],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  fields: [
    {
      name: 'fullName',
      type: 'text',
      required: true,
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'dob',
      type: 'date',
      label: 'Date of Birth',
    },
    {
      name: 'gender',
      type: 'select',
      options: [
        { label: 'Female', value: 'female' },
        { label: 'Male', value: 'male' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'address',
      type: 'textarea',
    },
    {
      name: 'loyaltyPoints',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      label: 'Linked User Account',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
    },
    {
      name: 'medicalHistory',
      type: 'group',
      label: 'Medical History (Sensitive)',
      access: {
        read: ({ req: { user } }) => {
          if (!user) return false;
          if (user.roles?.some(r => ['super-admin', 'admin', 'manager', 'branch-manager', 'staff'].includes(r))) return true;
          return false;
        },
        update: ({ req: { user } }) => {
          if (!user) return false;
          if (user.roles?.some(r => ['super-admin', 'admin', 'manager', 'branch-manager', 'staff'].includes(r))) return true;
          return false;
        },
      },
      fields: [
        {
          name: 'allergies',
          type: 'textarea',
          label: 'Allergies',
        },
        {
          name: 'medications',
          type: 'textarea',
          label: 'Current Medications',
        },
        {
          name: 'conditions',
          type: 'textarea',
          label: 'Chronic Conditions / Medical Issues',
        },
        {
          name: 'surgeries',
          type: 'textarea',
          label: 'Past Surgeries / Procedures',
        },
        {
          name: 'skincareRoutine',
          type: 'textarea',
          label: 'Current Skincare Routine',
        },
        {
          name: 'lifestyle',
          type: 'textarea',
          label: 'Lifestyle (Diet, Water, Sleep, Stress)',
        },
        {
          name: 'contraindications',
          type: 'select',
          hasMany: true,
          options: [
            { label: 'Pregnancy', value: 'pregnancy' },
            { label: 'Breastfeeding', value: 'breastfeeding' },
            { label: 'Pacemaker', value: 'pacemaker' },
            { label: 'Metal Implants', value: 'metal_implants' },
            { label: 'Keloid Scarring', value: 'keloid_scarring' },
            { label: 'Accutane (Last 6 months)', value: 'accutane' },
            { label: 'Retin-A/Retinol (Last 7 days)', value: 'retin_a' },
            { label: 'Recent Surgery', value: 'recent_surgery' },
          ]
        },
        {
          name: 'skinType',
          type: 'select',
          label: 'Fitzpatrick Skin Type',
          options: [
            { label: 'Type I (Pale white; always burns, never tans)', value: 'I' },
            { label: 'Type II (White; usually burns, tans with difficulty)', value: 'II' },
            { label: 'Type III (White; sometimes mild burn, tans average)', value: 'III' },
            { label: 'Type IV (Moderate brown; rarely burns, tans with ease)', value: 'IV' },
            { label: 'Type V (Dark brown; very rarely burns, tans very easily)', value: 'V' },
            { label: 'Type VI (Deeply pigmented dark brown to black; never burns, tans very easily)', value: 'VI' },
          ]
        },
        {
          name: 'notes',
          type: 'textarea',
          label: 'Additional Medical Notes',
        }
      ]
    }
  ],
};

export default Customers;
