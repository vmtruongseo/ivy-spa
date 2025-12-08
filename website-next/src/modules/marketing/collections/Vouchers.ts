import { CollectionConfig } from 'payload';
import { isAdmin, isStaff } from '@/lib/access';

const Vouchers: CollectionConfig = {
  slug: 'vouchers',
  admin: {
    group: 'Marketing',
    useAsTitle: 'code',
  },
  access: {
    read: isStaff,
    create: isStaff,
    update: isStaff,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'code',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'value',
      type: 'number',
      required: true,
    },
    {
      name: 'balance',
      type: 'number',
      required: true,
    },
    {
      name: 'customerName',
      type: 'text',
      required: true,
    },
    {
      name: 'expiryDate',
      type: 'date',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Redeemed', value: 'redeemed' },
        { label: 'Expired', value: 'expired' },
      ],
      defaultValue: 'active',
    },
    {
      name: 'issuedBy',
      type: 'relationship',
      relationTo: 'users',
    }
  ],
};

export default Vouchers;
