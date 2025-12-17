import { CollectionConfig } from 'payload';
import { isAdmin, isBranchManager } from '@/lib/access';

const Staff: CollectionConfig = {
  slug: 'staff',
  labels: {
    singular: 'Staff',
    plural: 'Staff',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Operations',
    defaultColumns: ['name', 'roles', 'email'],
  },
  access: {
    read: () => true,
    create: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
    update: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
        { label: 'Temporarily Off', value: 'off' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'availabilityStatus',
      type: 'select',
      defaultValue: 'available',
      options: [
        { label: 'Available', value: 'available' },
        { label: 'Busy', value: 'busy' },
        { label: 'Away', value: 'away' },
        { label: 'Day Off', value: 'day-off' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'lastStatusUpdate',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        position: 'sidebar',
        description: 'Link to User account for Leave Requests & Login',
      },
    },
    {
      name: 'title',
      type: 'text',
      localized: true,
      admin: {
        description: 'Public job title (e.g. Founder & CEO, Senior Therapist)',
      },
    },
    {
      name: 'workingSchedule',
      type: 'text',
      localized: true,
      admin: {
        description: 'Fixed working schedule (e.g. Mon, Tue, Wed)',
      },
    },
    {
      name: 'roles',
      type: 'relationship',
      relationTo: 'roles',
      hasMany: true,
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'department',
      type: 'select',
      options: [
        { label: 'General', value: 'general' },
        { label: 'Sales', value: 'sales' },
        { label: 'Support', value: 'support' },
        { label: 'Technical', value: 'technical' },
        { label: 'Management', value: 'management' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Department this staff member belongs to',
      },
    },
    {
      name: 'group',
      type: 'select',
      options: [
        { label: 'Founder', value: 'founder' },
        { label: 'Board of Directors (BOD)', value: 'bod' },
        { label: 'Staff', value: 'staff' },
      ],
      defaultValue: 'staff',
      admin: {
        position: 'sidebar',
        description: 'Group for website display (Team Block)',
      },
    },
    {
      name: 'isHighlight',
      type: 'checkbox',
      label: 'Highlight Staff Member',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Highlight this member in lists',
      },
    },
    {
      name: 'bio',
      type: 'richText',
      localized: true,
    },
    {
      name: 'experience',
      type: 'text',
      localized: true,
    },
    {
      name: 'education',
      type: 'text',
      localized: true,
    },
    {
      name: 'languages',
      type: 'array',
      fields: [
        {
          name: 'language',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'certifications',
      type: 'array',
      fields: [
        {
          name: 'certification',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'achievements',
      type: 'array',
      fields: [
        {
          name: 'achievement',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'imageUrl',
      type: 'text',
    },
    // Support Center Fields
    {
      name: 'chatStatus',
      type: 'select',
      options: [
        { label: 'Online', value: 'online' },
        { label: 'Away', value: 'away' },
        { label: 'Offline', value: 'offline' }
      ],
      defaultValue: 'offline',
      admin: {
        position: 'sidebar',
        description: 'Current availability for chat support'
      }
    },
    {
      name: 'activeChats',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Number of currently assigned active chats'
      }
    },
    {
      name: 'commissionConfig',
      type: 'group',
      label: 'Commission Configuration',
      admin: {
        description: 'Configure commission rates for this staff member',
      },
      fields: [
        {
          name: 'grade',
          type: 'select',
          options: [
            { label: 'Junior', value: 'junior' },
            { label: 'Senior', value: 'senior' },
            { label: 'Master', value: 'master' },
            { label: 'Director', value: 'director' },
          ],
          label: 'Staff Grade',
          admin: {
            description: 'Used for calculating grade-based commissions',
          }
        },
        { 
          name: 'serviceRate', 
          type: 'number', 
          min: 0, 
          max: 100,
          label: 'Service Commission Rate (%)',
          defaultValue: 10,
        },
        { 
          name: 'productRate', 
          type: 'number', 
          min: 0, 
          max: 100,
          label: 'Product Commission Rate (%)',
          defaultValue: 5,
        },
        { 
          name: 'useGradeRate', 
          type: 'checkbox', 
          label: 'Use Grade-based Rate',
          defaultValue: false,
          admin: {
            description: 'If checked, system will use rates defined by staff grade instead of custom rates above',
          }
        },
      ]
    },
    {
      name: 'payrollConfig',
      type: 'group',
      label: 'Payroll Configuration',
      admin: {
        description: 'Salary and banking information',
      },
      fields: [
        {
          name: 'baseSalary',
          type: 'number',
          label: 'Base Monthly Salary',
          min: 0,
        },
        {
          name: 'hourlyRate',
          type: 'number',
          label: 'Hourly Rate (for Part-time)',
          min: 0,
        },
        {
          name: 'bankInfo',
          type: 'group',
          label: 'Bank Details',
          fields: [
            { name: 'bankName', type: 'text', label: 'Bank Name' },
            { name: 'accountNumber', type: 'text', label: 'Account Number' },
            { name: 'accountHolder', type: 'text', label: 'Account Holder Name' },
          ]
        }
      ]
    },
    {
      name: 'specialties',
      type: 'array',
      fields: [
        {
          name: 'specialty',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      name: 'allowedCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      label: 'Allowed Categories',
      admin: {
        description: 'Categories this staff member is qualified to perform',
      },
    },
    {
      name: 'allowedServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      label: 'Allowed Services',
      admin: {
        description: 'Specific services this staff member is qualified to perform',
      },
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
      hasMany: false,
      admin: {
        position: 'sidebar',
        description: 'Primary location where this staff member works',
      },
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'phone',
      type: 'text',
      label: 'Phone Number',
    },
    {
      name: 'bankInfo',
      type: 'group',
      label: 'Bank Details (Private)',
      admin: {
        position: 'sidebar',
        description: 'Banking information for payroll',
      },
      fields: [
        { name: 'bankName', type: 'text', label: 'Bank Name' },
        { name: 'accountName', type: 'text', label: 'Account Name' },
        { name: 'accountNumber', type: 'text', label: 'Account Number' },
        { name: 'branchCode', type: 'text', label: 'Branch/Swift Code' },
      ]
    },
    {
      name: 'socialLinks',
      type: 'group',
      fields: [
        { name: 'instagram', type: 'text' },
        { name: 'facebook', type: 'text' },
        { name: 'linkedin', type: 'text' },
      ],
    },
    {
      name: 'order',
      type: 'number',
      admin: {
        description: 'Order of appearance on the Team page',
      },
    },
  ],
};

export default Staff;
