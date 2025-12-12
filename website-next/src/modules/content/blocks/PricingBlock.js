"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PricingBlock = void 0;
exports.PricingBlock = {
    slug: 'pricing',
    labels: {
        singular: 'Pricing Table',
        plural: 'Pricing Tables',
    },
    fields: [
        {
            name: 'title',
            type: 'text',
            localized: true,
            defaultValue: 'Service Menu',
        },
        {
            name: 'description',
            type: 'textarea',
            localized: true,
        },
        {
            name: 'categories',
            type: 'relationship',
            relationTo: 'categories',
            hasMany: true,
            label: 'Categories to Display (Leave empty for all)',
        }
    ],
};
