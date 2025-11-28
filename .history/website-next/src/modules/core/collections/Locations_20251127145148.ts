import { CollectionConfig } from 'payload';
import { isAdmin } from '@/lib/access';

const Locations: CollectionConfig = {
  slug: 'locations',
  labels: {
    singular: 'Location',
    plural: 'Locations',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Operations',
    defaultColumns: ['name', 'isPrimary', 'phone', 'email'],
  },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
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
      name: 'isPrimary',
      type: 'checkbox',
    },
    {
      name: 'address',
      type: 'group',
      fields: [
        { name: 'street', type: 'text' },
        { name: 'city', type: 'text' },
        { name: 'province', type: 'text' },
        { name: 'postalCode', type: 'text' },
        { name: 'country', type: 'text' },
        { name: 'full', type: 'text', localized: true },
      ],
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'mapUrl',
      type: 'text',
    },
    {
      name: 'embedMapUrl',
      type: 'text',
    },
    {
      name: 'coordinates',
      type: 'group',
      fields: [
        {
          name: 'lat',
          type: 'number',
        },
        {
          name: 'lng',
          type: 'number',
        },
      ],
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'hours',
      type: 'group',
      fields: [
        {
          name: 'monday',
          type: 'group',
          fields: [
            { name: 'open', type: 'text' },
            { name: 'close', type: 'text' },
            { name: 'display', type: 'text', localized: true },
          ],
        },
        {
          name: 'tuesday',
          type: 'group',
          fields: [
            { name: 'open', type: 'text' },
            { name: 'close', type: 'text' },
            { name: 'display', type: 'text', localized: true },
          ],
        },
        {
          name: 'wednesday',
          type: 'group',
          fields: [
            { name: 'open', type: 'text' },
            { name: 'close', type: 'text' },
            { name: 'display', type: 'text', localized: true },
          ],
        },
        {
          name: 'thursday',
          type: 'group',
          fields: [
            { name: 'open', type: 'text' },
            { name: 'close', type: 'text' },
            { name: 'display', type: 'text', localized: true },
          ],
        },
        {
          name: 'friday',
          type: 'group',
          fields: [
            { name: 'open', type: 'text' },
            { name: 'close', type: 'text' },
            { name: 'display', type: 'text', localized: true },
          ],
        },
        {
          name: 'saturday',
          type: 'group',
          fields: [
            { name: 'open', type: 'text' },
            { name: 'close', type: 'text' },
            { name: 'display', type: 'text', localized: true },
          ],
        },
        {
          name: 'sunday',
          type: 'group',
          fields: [
            { name: 'open', type: 'text' },
            { name: 'close', type: 'text' },
            { name: 'display', type: 'text', localized: true },
          ],
        },
      ],
    },
    {
      name: 'closingDates',
      type: 'array',
      label: 'Closing Dates (Holidays/Maintenance)',
      fields: [
        {
          name: 'date',
          type: 'date',
          required: true,
        },
        {
          name: 'reason',
          type: 'text',
        },
      ],
    },
  ],
};

export default Locations;
