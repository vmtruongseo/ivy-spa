import { CollectionConfig } from 'payload';
import { isSelfOrHasLocationAccess, isAdmin } from '@/lib/access';
import { syncProductStock } from '../hooks/syncProductStock';

const StockLevels: CollectionConfig = {
  slug: 'stock-levels',
  admin: {
    useAsTitle: 'id',
    group: 'Sales', // Changed to Sales
    defaultColumns: ['item', 'location', 'quantity', 'status'],
  },
  access: {
    read: isSelfOrHasLocationAccess,
    create: isAdmin,
    update: isSelfOrHasLocationAccess,
    delete: isAdmin,
  },
  indexes: [
    {
      fields: ['location', 'item'],
      unique: true,
    },
    {
      fields: ['quantity'],
    },
  ],
  fields: [
    {
      name: 'item',
      type: 'relationship',
      relationTo: 'products', // Changed to products
      required: true,
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
      required: true,
    },
    {
      name: 'quantity',
      type: 'number',
      required: true,
      defaultValue: 0,
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'In Stock', value: 'in-stock' },
        { label: 'Low Stock', value: 'low-stock' },
        { label: 'Out of Stock', value: 'out-of-stock' },
      ],
      defaultValue: 'in-stock',
      admin: {
        readOnly: true,
      },
      hooks: {
        beforeChange: [
          ({ siblingData }) => {
            if (siblingData.quantity <= 0) return 'out-of-stock';
            if (siblingData.quantity < 10) return 'low-stock'; // Hardcoded threshold for now
            return 'in-stock';
          },
        ],
      },
    },
  ],
  hooks: {
    afterChange: [syncProductStock],
  },
};

export default StockLevels;
