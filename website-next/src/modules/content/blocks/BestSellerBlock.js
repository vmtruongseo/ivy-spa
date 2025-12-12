"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BestSellerBlock = void 0;
exports.BestSellerBlock = {
    slug: 'bestSeller',
    labels: {
        singular: 'Best Seller Section',
        plural: 'Best Seller Sections',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            defaultValue: 'Dịch Vụ Nổi Bật',
        },
        {
            name: 'subheading',
            type: 'text',
            localized: true,
            defaultValue: 'Được khách hàng yêu thích nhất tại IVY',
        },
        {
            name: 'limit',
            type: 'number',
            defaultValue: 8,
            min: 4,
            max: 20,
        },
    ],
};
