"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FAQBlock = void 0;
exports.FAQBlock = {
    slug: 'faq',
    labels: {
        singular: 'FAQ Section',
        plural: 'FAQ Sections',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            defaultValue: 'Câu Hỏi Thường Gặp',
        },
        {
            name: 'subheading',
            type: 'text',
            localized: true,
            defaultValue: 'Giải đáp thắc mắc về dịch vụ tại IVY Beauty & Spa',
        },
        {
            name: 'questions',
            type: 'array',
            fields: [
                {
                    name: 'question',
                    type: 'text',
                    localized: true,
                    required: true,
                },
                {
                    name: 'answer',
                    type: 'textarea',
                    localized: true,
                    required: true,
                },
            ],
        },
    ],
};
