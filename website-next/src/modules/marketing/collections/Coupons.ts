import { CollectionConfig } from 'payload';

const Coupons: CollectionConfig = {
  slug: 'coupons',
  admin: {
    group: 'Marketing',
    useAsTitle: 'code',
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
    }
  ],
};

export default Coupons;
