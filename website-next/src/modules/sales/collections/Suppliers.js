"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var Suppliers = {
    slug: 'suppliers',
    admin: {
        useAsTitle: 'name',
        group: 'Sales', // Changed from Inventory to Sales to match module
    },
    access: {
        read: function () { return true; },
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
        },
        {
            name: 'contactPerson',
            type: 'text',
        },
        {
            name: 'email',
            type: 'email',
        },
        {
            name: 'phone',
            type: 'text',
        },
        {
            name: 'address',
            type: 'textarea',
        },
        {
            name: 'productsSupplied',
            type: 'relationship',
            relationTo: 'products',
            hasMany: true,
        },
    ],
};
exports.default = Suppliers;
