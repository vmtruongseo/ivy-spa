"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var receiveStockOnPO_1 = require("../hooks/receiveStockOnPO");
var PurchaseOrders = {
    slug: 'purchase-orders',
    hooks: {
        afterChange: [receiveStockOnPO_1.receiveStockOnPO],
    },
    admin: {
        group: 'Sales',
        useAsTitle: 'poNumber',
        defaultColumns: ['poNumber', 'supplier', 'status', 'totalAmount', 'expectedDate'],
    },
    fields: [
        {
            name: 'poNumber',
            type: 'text',
            required: true,
            unique: true,
        },
        {
            name: 'supplier',
            type: 'relationship',
            relationTo: 'suppliers',
            required: true,
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'Draft', value: 'draft' },
                { label: 'Ordered', value: 'ordered' },
                { label: 'Received', value: 'received' },
                { label: 'Cancelled', value: 'cancelled' },
            ],
            defaultValue: 'draft',
            required: true,
        },
        {
            name: 'items',
            type: 'array',
            required: true,
            fields: [
                {
                    name: 'item',
                    type: 'relationship',
                    relationTo: 'products',
                    required: true,
                },
                {
                    name: 'quantity',
                    type: 'number',
                    required: true,
                    min: 1,
                },
                {
                    name: 'unitCost',
                    type: 'number',
                    required: true,
                    min: 0,
                },
                {
                    name: 'total',
                    type: 'number',
                    admin: {
                        readOnly: true,
                    },
                    hooks: {
                        beforeValidate: [
                            function (_a) {
                                var siblingData = _a.siblingData;
                                return (siblingData.quantity || 0) * (siblingData.unitCost || 0);
                            },
                        ],
                    },
                },
            ],
        },
        {
            name: 'totalAmount',
            type: 'number',
            admin: {
                readOnly: true,
            },
            hooks: {
                beforeChange: [
                    function (_a) {
                        var data = _a.data;
                        return ((data === null || data === void 0 ? void 0 : data.items) || []).reduce(function (sum, item) { return sum + (item.total || 0); }, 0);
                    },
                ],
            },
        },
        {
            name: 'expectedDate',
            type: 'date',
        },
        {
            name: 'receivedDate',
            type: 'date',
        },
        {
            name: 'notes',
            type: 'textarea',
        },
        {
            name: 'createdBy',
            type: 'relationship',
            relationTo: 'users',
            admin: {
                readOnly: true,
            },
        },
    ],
};
exports.default = PurchaseOrders;
