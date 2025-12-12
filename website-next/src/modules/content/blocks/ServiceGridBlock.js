"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceGridBlock = void 0;
exports.ServiceGridBlock = {
    slug: 'serviceGrid',
    labels: {
        singular: 'Service Grid',
        plural: 'Service Grids',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
        },
        {
            name: 'description',
            type: 'textarea',
            localized: true,
        },
        {
            name: 'services',
            type: 'relationship',
            relationTo: 'services',
            hasMany: true,
            required: true,
        },
    ],
};
