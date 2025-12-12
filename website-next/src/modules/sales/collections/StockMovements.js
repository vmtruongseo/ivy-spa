"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var StockMovements = {
    slug: 'stock-movements',
    admin: {
        useAsTitle: 'id',
        group: 'Sales', // Changed to Sales
        defaultColumns: ['type', 'date', 'fromLocation', 'toLocation', 'status'],
    },
    access: {
        read: access_1.canReadStockMovements,
        create: function (args) { return (0, access_1.isAdmin)(args) || (0, access_1.isBranchManager)(args); },
        update: function (args) { return (0, access_1.isAdmin)(args) || (0, access_1.isBranchManager)(args); },
        delete: access_1.isAdmin,
    },
    indexes: [
        {
            fields: ['fromLocation', 'date'],
        },
        {
            fields: ['toLocation', 'date'],
        },
        {
            fields: ['items.item', 'date'],
        },
    ],
    fields: [
        {
            name: 'type',
            type: 'select',
            options: [
                { label: 'Inbound (Purchase)', value: 'inbound' },
                { label: 'Outbound (Sale/Usage)', value: 'outbound' },
                { label: 'Transfer', value: 'transfer' },
                { label: 'Adjustment (Stock Take)', value: 'adjustment' },
            ],
            required: true,
        },
        {
            name: 'date',
            type: 'date',
            defaultValue: function () { return new Date().toISOString(); },
            required: true,
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'Pending', value: 'pending' },
                { label: 'Completed', value: 'completed' },
                { label: 'Cancelled', value: 'cancelled' },
            ],
            defaultValue: 'pending',
        },
        {
            name: 'fromLocation',
            type: 'relationship',
            relationTo: 'locations',
            admin: {
                condition: function (data, siblingData) { return ['transfer', 'outbound'].includes(siblingData === null || siblingData === void 0 ? void 0 : siblingData.type); },
            },
        },
        {
            name: 'toLocation',
            type: 'relationship',
            relationTo: 'locations',
            admin: {
                condition: function (data, siblingData) { return ['transfer', 'inbound'].includes(siblingData === null || siblingData === void 0 ? void 0 : siblingData.type); },
            },
        },
        {
            name: 'items',
            type: 'array',
            required: true,
            fields: [
                {
                    name: 'item',
                    type: 'relationship',
                    relationTo: 'products', // Changed to products
                    required: true,
                },
                {
                    name: 'quantity',
                    type: 'number',
                    required: true,
                    min: 1,
                },
            ],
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
exports.default = StockMovements;
