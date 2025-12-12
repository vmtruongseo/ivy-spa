"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProcessBlock = void 0;
exports.ProcessBlock = {
    slug: 'process',
    labels: {
        singular: 'Process Section',
        plural: 'Process Sections',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            defaultValue: 'Quy Trình Dịch Vụ',
        },
        {
            name: 'steps',
            type: 'array',
            fields: [
                {
                    name: 'title',
                    type: 'text',
                    localized: true,
                    required: true,
                },
                {
                    name: 'description',
                    type: 'textarea',
                    localized: true,
                    required: true,
                },
                {
                    name: 'icon',
                    type: 'select',
                    options: [
                        { label: 'Calendar', value: 'calendar' },
                        { label: 'Search', value: 'search' },
                        { label: 'Sparkles', value: 'sparkles' },
                        { label: 'Heart', value: 'heart' },
                    ],
                },
            ],
        },
    ],
};
