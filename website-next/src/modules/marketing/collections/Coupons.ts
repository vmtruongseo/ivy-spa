import { CollectionConfig } from 'payload';
import { isAdmin, isBranchManager } from '@/lib/access';

const Coupons: CollectionConfig = {
  slug: 'coupons',
  admin: {
    group: 'Marketing',
    useAsTitle: 'code',
  },
  access: {
    read: ({ req: { user } }) => {
      if (user) return true; // Staff/Admin can see all
      return {
        isPublic: {
          equals: true,
        },
      };
    },
    create: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
    update: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
    delete: isAdmin,
  },
  indexes: [
    {
      fields: ['endDate'],
    },
  ],
  fields: [
    {
      name: 'code',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'The code users enter to apply the coupon (e.g., SAVE10)',
      },
    },
    {
      name: 'title',
      type: 'text',
      localized: true,
      admin: {
        description: 'Public title for the coupon (e.g., New Member Offer)',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      admin: {
        description: 'Public description for the coupon',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Image for marketing purposes (e.g. Home Slider)',
      },
    },
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Percentage', value: 'percentage' },
        { label: 'Fixed Amount', value: 'fixed' },
      ],
      required: true,
      defaultValue: 'percentage',
    },
    {
      name: 'value',
      type: 'number',
      required: true,
      admin: {
        description: 'Percentage (0-100) or Fixed Amount',
      },
    },
    {
      name: 'minOrderValue',
      type: 'number',
      admin: {
        description: 'Minimum order total required to use this coupon',
      },
    },
    {
      name: 'startDate',
      type: 'date',
    },
    {
      name: 'endDate',
      type: 'date',
    },
    {
      name: 'usageLimit',
      type: 'number',
      admin: {
        description: 'Total number of times this coupon can be used',
      },
    },
    {
      name: 'usedCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'isPublic',
      type: 'checkbox',
      label: 'Public Coupon',
      defaultValue: true,
      admin: {
        description: 'If checked, this coupon will be listed on the public Promotions page.',
      },
    },
    {
      name: 'presentation',
      type: 'group',
      fields: [
        {
          name: 'template',
          type: 'relationship',
          relationTo: 'marketing-templates',
        },
        {
          name: 'displayLocations',
          type: 'select',
          hasMany: true,
          options: [
            { label: 'POS', value: 'pos' },
            { label: 'Website Home', value: 'web_home' },
            { label: 'Website Checkout', value: 'web_checkout' },
          ],
        },
        {
          name: 'isFeatured',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Show in Hero/Carousel sections',
          },
        },
        {
          name: 'notificationTrigger',
          type: 'select',
          options: [
            { label: 'None', value: 'none' },
            { label: 'On Login', value: 'on_login' },
            { label: 'Near Expiry', value: 'near_expiry' },
          ],
          defaultValue: 'none',
        },
      ],
    },
  ],
};

export default Coupons;
