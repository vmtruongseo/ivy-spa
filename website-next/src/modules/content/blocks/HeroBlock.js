"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeroBlock = void 0;
exports.HeroBlock = {
    slug: 'hero',
    labels: {
        singular: 'Hero Section',
        plural: 'Hero Sections',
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
            name: 'backgroundImage',
            type: 'upload',
            relationTo: 'media',
            required: true,
        },
    ],
};
