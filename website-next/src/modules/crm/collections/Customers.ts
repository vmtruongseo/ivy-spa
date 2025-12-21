import { CollectionConfig } from 'payload';
import { isAdmin, isSelfCustomer } from '@/lib/access';
import CustomerProfile360Field from '../../../components/admin/CustomerProfile360/CustomerProfile360FieldProxy';
import { mergeCustomersHandler } from '../endpoints/merge-customers';
import { findDuplicatesHandler } from '../endpoints/find-duplicates';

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
    read: isSelfCustomer,
    create: () => true, // Allow public creation for booking flow
    update: ({ req: { user } }) => {
      if (!user) return false;
      const roles = (user.roles as string[]) || [];
      return roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse', 'receptionist'].includes(r));
    },
    delete: isAdmin,
  },
  endpoints: [
    {
      path: '/merge',
      method: 'post',
      handler: mergeCustomersHandler,
    },
    {
      path: '/duplicates',
      method: 'get',
      handler: findDuplicatesHandler,
    },
  ],
  indexes: [
    {
      fields: ['email'],
    },
    {
      fields: ['fullName', 'phone'],
    },
  ],
  fields: [
    {
      name: 'profile360',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: {
          Field: CustomerProfile360Field as any,
        },
      },
    },
    {
      name: 'source',
      type: 'select',
      defaultValue: 'customer',
      options: [
        { label: 'Customer (Online)', value: 'customer' },
        { label: 'POS (Staff)', value: 'pos' },
        { label: 'WebApp (Dashboard)', value: 'webapp' },
        { label: 'Import', value: 'import' },
        { label: 'Kiosk', value: 'kiosk' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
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
      name: 'preferredCommunication',
      type: 'relationship',
      relationTo: 'communication-channels',
      label: 'Preferred Communication Channel',
      admin: {
        description: 'Select the customer\'s preferred method of contact',
      },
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
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'address',
      type: 'textarea',
    },
    {
      name: 'city',
      type: 'text',
    },
    {
      name: 'language',
      type: 'select',
      options: [
        { label: 'Vietnamese', value: 'vi' },
        { label: 'English', value: 'en' },
      ],
      defaultValue: 'vi',
    },
    {
      name: 'geo',
      type: 'point',
      label: 'Geolocation',
    },
    {
      name: 'tracking',
      type: 'group',
      label: 'Tracking Codes',
      fields: [
        {
          name: 'gaId',
          type: 'text',
          label: 'Google Analytics ID',
        },
        {
          name: 'fbPixelId',
          type: 'text',
          label: 'Facebook Pixel ID',
        },
        {
          name: 'tiktokPixelId',
          type: 'text',
          label: 'TikTok Pixel ID',
        },
      ],
    },
    {
      name: 'socialMedia',
      type: 'array',
      label: 'Social Media Accounts',
      fields: [
        {
          name: 'platform',
          type: 'select',
          options: [
            { label: 'Facebook', value: 'facebook' },
            { label: 'Instagram', value: 'instagram' },
            { label: 'Zalo', value: 'zalo' },
            { label: 'TikTok', value: 'tiktok' },
            { label: 'Other', value: 'other' },
          ],
        },
        {
          name: 'handle',
          type: 'text',
          label: 'Username/Handle/Phone',
        },
        {
          name: 'url',
          type: 'text',
          label: 'Profile URL',
        },
      ],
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
      name: 'walletBalance',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Prepaid balance available for payments',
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
        read: async ({ req }) => {
          try {
            const config = await req.payload.findGlobal({ slug: 'module-config' });
            if (!config.enableEmr) return false;
          } catch (e) {
            return false;
          }

          const user = req.user;
          if (!user) return false;
          // Added doctor/nurse to allowed roles
          if (user.roles?.some((r: any) => {
            const slug = typeof r === 'string' ? r : r.slug;
            return ['super-admin', 'admin', 'manager', 'branch-manager', 'staff', 'doctor', 'nurse'].includes(slug);
          })) return true;
          return false;
        },
        update: async ({ req }) => {
          try {
            const config = await req.payload.findGlobal({ slug: 'module-config' });
            if (!config.enableEmr) return false;
          } catch (e) {
            return false;
          }

          const user = req.user;
          if (!user) return false;
          // Added doctor/nurse to allowed roles
          if (user.roles?.some((r: any) => {
            const slug = typeof r === 'string' ? r : r.slug;
            return ['super-admin', 'admin', 'manager', 'branch-manager', 'staff', 'doctor', 'nurse'].includes(slug);
          })) return true;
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
