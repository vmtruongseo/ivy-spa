"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Vouchers = {
    slug: 'vouchers',
    admin: {
        group: 'Marketing',
        useAsTitle: 'code',
    },
    access: {
        read: access_1.isStaff,
        create: access_1.isStaff,
        update: access_1.isStaff,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'code',
            type: 'text',
            required: true,
            unique: true,
        },
        {
            name: 'value',
            type: 'number',
            required: true,
        },
        {
            name: 'balance',
            type: 'number',
            required: true,
        },
        {
            name: 'customerName',
            type: 'text',
            required: true,
        },
        {
            name: 'expiryDate',
            type: 'date',
            required: true,
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'Active', value: 'active' },
                { label: 'Redeemed', value: 'redeemed' },
                { label: 'Expired', value: 'expired' },
            ],
            defaultValue: 'active',
        },
        {
            name: 'issuedBy',
            type: 'relationship',
            relationTo: 'users',
        }
    ],
};
exports.default = Vouchers;
