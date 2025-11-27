import { CollectionConfig } from 'payload';
import { isSelfOrHasLocationAccess, isAdmin } from '@/lib/access';
import { syncProductStock } from '@/modules/sales/hooks/syncProductStock';

const StockLevels: CollectionConfig = {
  slug: 'stock-levels',
  admin: {
    useAsTitle: 'id', // Will customize list view
    group: 'Inventory',
    defaultColumns: ['item', 'location', 'quantity', 'status'],
  },
  access: {
    read: isSelfOrHasLocationAccess,
    create: isAdmin, // Only admins create stock records initially? Or auto-created.
    update: isSelfOrHasLocationAccess, // Managers update counts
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
      relationTo: 'inventory-items',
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
      admin: {
        readOnly: true, // Calculated by hooks
      },
    },
    {
      name: 'lastUpdated',
      type: 'date',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'minThreshold',
      type: 'number',
      defaultValue: 10,
      admin: {
        description: 'Quantity to trigger low stock alert',
      },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, req }) => {
        // Auto update status based on quantity
        // Note: Need to fetch item threshold to be accurate, simple logic for now
        if (data.quantity <= 0) data.status = 'out-of-stock';
        else if (data.quantity < 10) data.status = 'low-stock'; // Placeholder threshold
        else data.status = 'in-stock';
        
        data.lastUpdated = new Date().toISOString();
        return data;
      }
    ],
    afterChange: [
      syncProductStock,
    ],
  }
};

export default StockLevels;
