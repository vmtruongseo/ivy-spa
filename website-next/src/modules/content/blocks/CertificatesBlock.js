"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CertificatesBlock = void 0;
exports.CertificatesBlock = {
    slug: 'certificates',
    labels: {
        singular: 'Certificates Section',
        plural: 'Certificates Sections',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            defaultValue: 'Chứng Nhận & Giải Thưởng',
        },
        {
            name: 'images',
            type: 'array',
            fields: [
                {
                    name: 'image',
                    type: 'upload',
                    relationTo: 'media',
                    required: true,
                },
                {
                    name: 'caption',
                    type: 'text',
                    localized: true,
                },
            ],
        },
    ],
};
