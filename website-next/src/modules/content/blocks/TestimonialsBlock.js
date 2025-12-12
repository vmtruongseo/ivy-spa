"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestimonialsBlock = void 0;
exports.TestimonialsBlock = {
    slug: 'testimonials',
    labels: {
        singular: 'Testimonials Section',
        plural: 'Testimonials Sections',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            defaultValue: 'Khách Hàng Nói Gì Về Chúng Tôi',
        },
        {
            name: 'subheading',
            type: 'text',
            localized: true,
            defaultValue: 'Hơn 5000+ khách hàng hài lòng',
        },
        {
            name: 'limit',
            type: 'number',
            defaultValue: 10,
        },
    ],
};
