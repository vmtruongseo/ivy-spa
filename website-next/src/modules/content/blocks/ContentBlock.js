"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContentBlock = void 0;
exports.ContentBlock = {
    slug: 'content',
    labels: {
        singular: 'Content Section',
        plural: 'Content Sections',
    },
    fields: [
        {
            name: 'content',
            type: 'richText',
            localized: true,
            required: true,
        },
    ],
};
