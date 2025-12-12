"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceSearchBlock = void 0;
exports.ServiceSearchBlock = {
    slug: 'serviceSearch',
    labels: {
        singular: 'Service Search Section',
        plural: 'Service Search Sections',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            defaultValue: 'Tìm Kiếm Dịch Vụ',
        },
        {
            name: 'subheading',
            type: 'text',
            localized: true,
            defaultValue: 'Khám phá các liệu trình chăm sóc sắc đẹp chuyên sâu tại IVY Spa',
        },
        {
            name: 'defaultViewMode',
            type: 'select',
            options: [
                { label: 'Grid', value: 'grid' },
                { label: 'List', value: 'list' },
                { label: 'Card', value: 'card' },
            ],
            defaultValue: 'card',
        },
    ],
};
