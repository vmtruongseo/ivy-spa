"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AboutBlock = void 0;
exports.AboutBlock = {
    slug: 'about',
    labels: {
        singular: 'About Section',
        plural: 'About Sections',
    },
    fields: [
        {
            name: 'badge',
            type: 'text',
            localized: true,
        },
        {
            name: 'title',
            type: 'text',
            localized: true,
        },
        {
            name: 'subtitle',
            type: 'text',
            localized: true,
        },
        {
            name: 'description1',
            type: 'textarea',
            localized: true,
        },
        {
            name: 'description2',
            type: 'textarea',
            localized: true,
        },
        {
            name: 'stats',
            type: 'array',
            fields: [
                {
                    name: 'value',
                    type: 'text',
                    required: true,
                },
                {
                    name: 'label',
                    type: 'text',
                    localized: true,
                    required: true,
                },
            ],
        },
        {
            name: 'image',
            type: 'upload',
            relationTo: 'media',
        },
    ],
};
