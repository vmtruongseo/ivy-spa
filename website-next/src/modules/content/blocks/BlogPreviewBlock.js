"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlogPreviewBlock = void 0;
exports.BlogPreviewBlock = {
    slug: 'blogPreview',
    labels: {
        singular: 'Blog Preview Section',
        plural: 'Blog Preview Sections',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            defaultValue: 'Kiến Thức Làm Đẹp',
        },
        {
            name: 'subheading',
            type: 'text',
            localized: true,
            defaultValue: 'Cập nhật xu hướng và bí quyết chăm sóc sắc đẹp mới nhất',
        },
        {
            name: 'limit',
            type: 'number',
            defaultValue: 3,
        },
    ],
};
