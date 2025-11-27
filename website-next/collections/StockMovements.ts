import { CollectionConfig } from 'payload';
import { canReadStockMovements, isBranchManager, isAdmin } from '@/lib/access';

const StockMovements: CollectionConfig = {
  slug: 'stock-movements',
  admin: {
    useAsTitle: 'id',
    group: 'Inventory',
    defaultColumns: ['type', 'date', 'fromLocation', 'toLocation', 'status'],
  },
  access: {
    read: canReadStockMovements,
    create: (args) => isAdmin(args) || isBranchManager(args),
    update: (args) => isAdmin(args) || isBranchManager(args),
    delete: isAdmin,
  },
  indexes: [
    {
      fields: ['fromLocation', 'date'],
    },
    {
      fields: ['toLocation', 'date'],
    },
    {
      fields: ['items.item', 'date'],
    },
  ],
  fields: [
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Inbound (Purchase)', value: 'inbound' },
        { label: 'Outbound (Sale/Usage)', value: 'outbound' },
        { label: 'Transfer', value: 'transfer' },
        { label: 'Adjustment (Stock Take)', value: 'adjustment' },
      ],
      required: true,
    },
    {
      name: 'date',
      type: 'date',
      defaultValue: () => new Date().toISOString(),
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      defaultValue: 'pending',
    },
    {
      name: 'fromLocation',
      type: 'relationship',
      relationTo: 'locations',
      admin: {
        condition: (data) => ['transfer', 'outbound'].includes(data.type),
      },
    },
    {
      name: 'toLocation',
      type: 'relationship',
      relationTo: 'locations',
      admin: {
        condition: (data) => ['transfer', 'inbound'].includes(data.type),
      },
    },
    {
      name: 'items',
      type: 'array',
      fields: [
        {
          name: 'item',
          type: 'relationship',
          relationTo: 'inventory-items',
          required: true,
        },
        {
          name: 'quantity',
          type: 'number',
          required: true,
          min: 1,
        },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'approvedBy',
      type: 'relationship',
      relationTo: 'users',
    },
  ],
};

export default StockMovements;
