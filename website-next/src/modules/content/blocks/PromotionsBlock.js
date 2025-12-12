"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromotionsBlock = void 0;
exports.PromotionsBlock = {
    slug: 'promotions',
    labels: {
        singular: 'Promotions Carousel',
        plural: 'Promotions Carousels',
    },
    fields: [
        {
            name: 'title',
            type: 'text',
            localized: true,
            defaultValue: 'Special Offers',
        },
        {
            name: 'items',
            type: 'relationship',
            relationTo: ['coupons', 'promotions'],
            hasMany: true,
        }
    ],
};
