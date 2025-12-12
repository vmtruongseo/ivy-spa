"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhyChooseUsBlock = void 0;
exports.WhyChooseUsBlock = {
    slug: 'whyChooseUs',
    labels: {
        singular: 'Why Choose Us Section',
        plural: 'Why Choose Us Sections',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            defaultValue: 'Tại Sao Chọn IVY Beauty & Spa?',
        },
        {
            name: 'features',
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
                        { label: 'Award', value: 'award' },
                        { label: 'Users', value: 'users' },
                        { label: 'ShieldCheck', value: 'shieldCheck' },
                        { label: 'Sparkles', value: 'sparkles' },
                    ],
                },
            ],
        },
    ],
};
