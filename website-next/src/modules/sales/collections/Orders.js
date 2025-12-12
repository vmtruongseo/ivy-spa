"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var deductStockOnOrder_1 = require("../hooks/deductStockOnOrder");
var awardPointsOnOrder_1 = require("../../marketing/hooks/awardPointsOnOrder");
var sendOrderConfirmation_1 = require("../hooks/sendOrderConfirmation");
var syncCustomerFromOrder_1 = require("../hooks/syncCustomerFromOrder");
var calculateCommissionOnOrder_1 = require("../../service-ops/hooks/calculateCommissionOnOrder");
var voidCommissionOnCancel_1 = require("../../service-ops/hooks/voidCommissionOnCancel");
var extractTipOnOrder_1 = require("../hooks/extractTipOnOrder");
var createPackageOnOrder_1 = require("@/modules/sales/hooks/createPackageOnOrder");
var createVoucherOnOrder_1 = require("@/modules/sales/hooks/createVoucherOnOrder");
var deductPackageOnOrder_1 = require("@/modules/sales/hooks/deductPackageOnOrder");
var populateAuthors_1 = require("../../core/hooks/populateAuthors");
var access_1 = require("@/lib/access");
var Orders = {
    slug: 'orders',
    hooks: {
        beforeChange: [populateAuthors_1.populateAuthors],
        afterChange: [deductStockOnOrder_1.deductStockOnOrder, awardPointsOnOrder_1.awardPointsOnOrder, sendOrderConfirmation_1.sendOrderConfirmation, syncCustomerFromOrder_1.syncCustomerFromOrder, calculateCommissionOnOrder_1.calculateCommissionOnOrder, voidCommissionOnCancel_1.voidCommissionOnCancel, extractTipOnOrder_1.extractTipOnOrder, createPackageOnOrder_1.createPackageOnOrder, createVoucherOnOrder_1.createVoucherOnOrder, deductPackageOnOrder_1.deductPackageOnOrder],
    },
    indexes: [
        {
            fields: ['location', 'createdAt'],
        },
        {
            fields: ['customer', 'createdAt'],
        },
        {
            fields: ['status'],
        },
    ],
    labels: {
        singular: 'Order',
        plural: 'Orders',
    },
    admin: {
        useAsTitle: 'id',
        group: 'Sales',
        defaultColumns: ['createdAt', 'status', 'total', 'location', 'customerInfo'],
    },
    access: {
        read: access_1.canReadOrders,
        create: function () { return true; }, // Public creation allowed (e.g. checkout)
        update: access_1.isAdmin, // Only admin can update orders manually for now (or staff via POS)
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'status',
            type: 'select',
            defaultValue: 'pending',
            options: [
                { label: 'Pending', value: 'pending' },
                { label: 'Processing', value: 'processing' },
                { label: 'Completed', value: 'completed' },
                { label: 'Cancelled', value: 'cancelled' },
            ],
            required: true,
        },
        {
            name: 'source',
            type: 'select',
            defaultValue: 'customer',
            options: [
                { label: 'Customer (Online)', value: 'customer' },
                { label: 'POS (Staff)', value: 'pos' },
                { label: 'WebApp (Dashboard)', value: 'webapp' },
                { label: 'Import', value: 'import' },
            ],
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'items',
            type: 'array',
            required: true,
            fields: [
                {
                    name: 'type',
                    type: 'select',
                    options: [
                        { label: 'Service', value: 'service' },
                        { label: 'Product', value: 'product' },
                        { label: 'Package', value: 'package' },
                    ],
                    required: true,
                },
                {
                    name: 'product',
                    type: 'relationship',
                    relationTo: 'products',
                    admin: {
                        condition: function (data, siblingData) { return (siblingData === null || siblingData === void 0 ? void 0 : siblingData.type) === 'product'; },
                    },
                },
                {
                    name: 'service',
                    type: 'relationship',
                    relationTo: 'services',
                    admin: {
                        condition: function (data, siblingData) { return (siblingData === null || siblingData === void 0 ? void 0 : siblingData.type) === 'service'; },
                    },
                },
                {
                    name: 'package',
                    type: 'relationship',
                    relationTo: 'packages',
                    admin: {
                        condition: function (data, siblingData) { return (siblingData === null || siblingData === void 0 ? void 0 : siblingData.type) === 'package'; },
                    },
                },
                {
                    name: 'quantity',
                    type: 'number',
                    required: true,
                    min: 1,
                    defaultValue: 1,
                },
                {
                    name: 'price',
                    type: 'number',
                    required: true,
                },
                {
                    name: 'staff',
                    type: 'relationship',
                    relationTo: 'staff',
                    required: false,
                },
                {
                    name: 'isRedemption',
                    type: 'checkbox',
                    defaultValue: false,
                    admin: {
                        description: 'Is this item redeemed from a package?',
                    }
                },
                {
                    name: 'sourcePackage',
                    type: 'relationship',
                    relationTo: 'treatment-courses',
                    admin: {
                        condition: function (data, siblingData) { return siblingData === null || siblingData === void 0 ? void 0 : siblingData.isRedemption; },
                        description: 'The customer wallet/package this was redeemed from',
                    }
                },
            ],
        },
        {
            name: 'total',
            type: 'number',
            required: true,
        },
        {
            name: 'coupon',
            type: 'relationship',
            relationTo: 'coupons',
            required: false,
        },
        {
            name: 'discount',
            type: 'number',
            defaultValue: 0,
        },
        {
            name: 'booking',
            type: 'relationship',
            relationTo: 'bookings',
            required: false,
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'tips',
            type: 'array',
            fields: [
                {
                    name: 'staff',
                    type: 'relationship',
                    relationTo: 'staff',
                    required: true,
                },
                {
                    name: 'amount',
                    type: 'number',
                    required: true,
                    min: 0,
                },
                {
                    name: 'method',
                    type: 'select',
                    options: [
                        { label: 'Cash', value: 'cash' },
                        { label: 'Digital', value: 'digital' },
                    ],
                    defaultValue: 'cash',
                },
            ],
        },
        {
            name: 'totalTip',
            type: 'number',
            defaultValue: 0,
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'customer',
            type: 'relationship',
            relationTo: 'customers',
            index: true,
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'customerInfo',
            type: 'group',
            fields: [
                { name: 'fullName', type: 'text', required: true },
                { name: 'email', type: 'email' },
                { name: 'phone', type: 'text', required: true },
                { name: 'address', type: 'textarea' },
                {
                    name: 'user',
                    type: 'relationship',
                    relationTo: 'users',
                    required: false,
                }
            ],
        },
        {
            name: 'notes',
            type: 'textarea',
            label: 'Order Notes',
        },
        {
            name: 'paymentMethod',
            type: 'relationship',
            relationTo: 'payment-methods',
            required: true,
        },
        {
            name: 'shippingMethod',
            type: 'relationship',
            relationTo: 'shipping-methods',
        },
        {
            name: 'shippingFee',
            type: 'number',
            defaultValue: 0,
        },
        {
            name: 'location',
            type: 'relationship',
            relationTo: 'locations',
            required: true,
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'affiliateCode',
            type: 'text',
            admin: {
                description: 'Code of the partner/affiliate who referred this order',
            },
        },
        {
            name: 'referralSource',
            type: 'select',
            options: [
                { label: 'Facebook', value: 'facebook' },
                { label: 'Instagram', value: 'instagram' },
                { label: 'Google', value: 'google' },
                { label: 'Friend', value: 'friend' },
                { label: 'Walk-in', value: 'walk-in' },
                { label: 'Other', value: 'other' },
            ],
        },
        {
            name: 'utm',
            type: 'group',
            label: 'Marketing Tracking (UTM)',
            admin: {
                position: 'sidebar',
            },
            fields: [
                { name: 'source', type: 'text', label: 'UTM Source' },
                { name: 'medium', type: 'text', label: 'UTM Medium' },
                { name: 'campaign', type: 'text', label: 'UTM Campaign' },
                { name: 'term', type: 'text', label: 'UTM Term' },
                { name: 'content', type: 'text', label: 'UTM Content' },
            ],
        },
        {
            name: 'createdBy',
            type: 'relationship',
            relationTo: 'users',
            admin: {
                readOnly: true,
                position: 'sidebar',
            },
        },
        {
            name: 'updatedBy',
            type: 'relationship',
            relationTo: 'users',
            admin: {
                readOnly: true,
                position: 'sidebar',
            },
        },
    ],
};
exports.default = Orders;
