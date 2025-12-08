import { CollectionConfig } from 'payload';

const Suppliers: CollectionConfig = {
  slug: 'suppliers',
  admin: {
    useAsTitle: 'name',
    group: 'Sales', // Changed from Inventory to Sales to match module
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'contactPerson',
      type: 'text',
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'address',
      type: 'textarea',
    },
    {
      name: 'productsSupplied',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
    },
  ],
};

export default Suppliers;
