"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AboutIntroBlock = void 0;
exports.AboutIntroBlock = {
    slug: 'aboutIntro',
    labels: {
        singular: 'About Intro Section',
        plural: 'About Intro Sections',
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
            type: 'text',
            localized: true,
        },
        {
            name: 'description',
            type: 'textarea',
            localized: true,
        },
        {
            name: 'pillars',
            type: 'array',
            minRows: 3,
            maxRows: 3,
            fields: [
                { name: 'title', type: 'text', localized: true },
                { name: 'description', type: 'text', localized: true },
                {
                    name: 'icon',
                    type: 'select',
                    options: [
                        { label: 'Brain', value: 'brain' },
                        { label: 'Heart', value: 'heart' },
                        { label: 'HandHeart', value: 'handHeart' }
                    ],
                    defaultValue: 'heart'
                }
            ]
        }
    ],
};
