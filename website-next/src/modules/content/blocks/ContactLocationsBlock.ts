import { Block } from 'payload';

export const ContactLocationsBlock: Block = {
  slug: 'contactLocations',
  labels: {
    singular: 'Contact Locations',
    plural: 'Contact Locations',
  },
  fields: [
      {
          name: 'title',
          type: 'text',
          localized: true,
          defaultValue: '{count} Chi Nhánh Tại Canada'
      },
      {
          name: 'description',
          type: 'textarea',
          localized: true,
          defaultValue: 'Tất cả chi nhánh đều được trang bị cơ sở vật chất hiện đại và đội ngũ chuyên gia giàu kinh nghiệm.'
      }
  ],
};
