import { Block } from 'payload';

export const FacilitiesBlock: Block = {
    slug: 'facilities',
    labels: {
        singular: 'Facilities Section',
        plural: 'Facilities Sections',
    },
    fields: [
        {
            name: 'title',
            type: 'text',
            localized: true,
            defaultValue: 'Luxury Facilities',
        },
        {
            name: 'description',
            type: 'textarea',
            localized: true,
        },
        {
            name: 'selectedLocations',
            type: 'relationship',
            relationTo: 'locations',
            hasMany: true,
            label: 'Selected Locations',
            admin: {
                description: 'Select locations to display. If empty, potentially all active locations will be shown.',
            },
        }
    ],
};
