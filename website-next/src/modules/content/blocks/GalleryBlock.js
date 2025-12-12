"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GalleryBlock = void 0;
exports.GalleryBlock = {
    slug: 'gallery',
    labels: {
        singular: 'Gallery Section',
        plural: 'Gallery Sections',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
        },
        {
            name: 'images',
            type: 'array',
            minRows: 1,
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
