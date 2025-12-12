"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CTABlock = void 0;
exports.CTABlock = {
    slug: 'cta',
    labels: {
        singular: 'Call to Action',
        plural: 'Calls to Action',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            required: true,
        },
        {
            name: 'subheading',
            type: 'textarea',
            localized: true,
        },
        {
            name: 'buttonText',
            type: 'text',
            localized: true,
            required: true,
        },
        {
            name: 'buttonLink',
            type: 'text',
            required: true,
        },
        {
            name: 'backgroundImage',
            type: 'upload',
            relationTo: 'media',
        },
    ],
};
