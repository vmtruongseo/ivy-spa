"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsListBlock = void 0;
exports.ProductsListBlock = {
    slug: 'productsList',
    labels: {
        singular: 'Products List Section',
        plural: 'Products List Sections',
    },
    fields: [
        {
            name: 'heading',
            type: 'text',
            localized: true,
            defaultValue: 'Sản Phẩm Chăm Sóc',
        },
        {
            name: 'subheading',
            type: 'text',
            localized: true,
            defaultValue: 'Các sản phẩm chất lượng cao được sử dụng tại IVY Spa',
        },
    ],
};
