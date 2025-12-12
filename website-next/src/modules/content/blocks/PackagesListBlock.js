"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PackagesListBlock = void 0;
exports.PackagesListBlock = {
    slug: 'packagesList',
    labels: {
        singular: 'Packages List Section',
        plural: 'Packages List Sections',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            defaultValue: 'Gói Dịch Vụ Đặc Biệt',
        },
        {
            name: 'subheading',
            type: 'text',
            localized: true,
            defaultValue: 'Tiết kiệm hơn với các gói liệu trình kết hợp',
        },
        {
            name: 'packages',
            type: 'relationship',
            relationTo: 'services', // Assuming packages are stored as services with a flag or specific category
            hasMany: true,
            filterOptions: {
                isPackage: {
                    equals: true,
                },
            },
        },
    ],
};
