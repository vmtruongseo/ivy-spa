"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocialProofBlock = void 0;
exports.SocialProofBlock = {
    slug: 'socialProof',
    labels: {
        singular: 'Social Proof Section',
        plural: 'Social Proof Sections',
    },
    fields: [
        {
            name: 'stats',
            type: 'array',
            minRows: 1,
            maxRows: 4,
            fields: [
                {
                    name: 'value',
                    type: 'text',
                    required: true,
                    label: 'Value (e.g. 5000+)',
                },
                {
                    name: 'label',
                    type: 'text',
                    localized: true,
                    required: true,
                },
                {
                    name: 'icon',
                    type: 'select',
                    options: [
                        { label: 'Users', value: 'users' },
                        { label: 'Star', value: 'star' },
                        { label: 'Award', value: 'award' },
                        { label: 'Calendar', value: 'calendar' },
                    ],
                    required: true,
                },
            ],
        },
    ],
};
