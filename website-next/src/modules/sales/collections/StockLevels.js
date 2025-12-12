"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var syncProductStock_1 = require("../hooks/syncProductStock");
var StockLevels = {
    slug: 'stock-levels',
    admin: {
        useAsTitle: 'id',
        group: 'Sales', // Changed to Sales
        defaultColumns: ['item', 'location', 'quantity', 'status'],
    },
    access: {
        read: access_1.isSelfOrHasLocationAccess,
        create: access_1.isAdmin,
        update: access_1.isSelfOrHasLocationAccess,
        delete: access_1.isAdmin,
    },
    indexes: [
        {
            fields: ['location', 'item'],
            unique: true,
        },
        {
            fields: ['quantity'],
        },
    ],
    fields: [
        {
            name: 'item',
            type: 'relationship',
            relationTo: 'products', // Changed to products
            required: true,
        },
        {
            name: 'location',
            type: 'relationship',
            relationTo: 'locations',
            required: true,
        },
        {
            name: 'quantity',
            type: 'number',
            required: true,
            defaultValue: 0,
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'In Stock', value: 'in-stock' },
                { label: 'Low Stock', value: 'low-stock' },
                { label: 'Out of Stock', value: 'out-of-stock' },
            ],
            defaultValue: 'in-stock',
            admin: {
                readOnly: true,
            },
            hooks: {
                beforeChange: [
                    function (_a) {
                        var siblingData = _a.siblingData;
                        if (siblingData.quantity <= 0)
                            return 'out-of-stock';
                        if (siblingData.quantity < 10)
                            return 'low-stock'; // Hardcoded threshold for now
                        return 'in-stock';
                    },
                ],
            },
        },
    ],
    hooks: {
        afterChange: [syncProductStock_1.syncProductStock],
    },
};
exports.default = StockLevels;
