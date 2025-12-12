"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Transactions = {
    slug: 'transactions',
    labels: {
        singular: {
            en: 'Transaction',
            vi: 'Giao dịch',
        },
        plural: {
            en: 'Transactions',
            vi: 'Giao dịch',
        },
    },
    admin: {
        useAsTitle: 'reference',
        group: 'Finance',
        defaultColumns: ['type', 'amount', 'source', 'date'],
    },
    access: {
        read: access_1.isAdminOrManager,
        create: access_1.isAdminOrManager,
        update: access_1.isAdmin,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'type',
            type: 'select',
            options: [
                { label: { en: 'Income', vi: 'Thu' }, value: 'income' },
                { label: { en: 'Expense', vi: 'Chi' }, value: 'expense' },
            ],
            required: true,
            label: {
                en: 'Type',
                vi: 'Loại',
            },
        },
        {
            name: 'category',
            type: 'text', // Could be a relationship to a Categories collection
            label: {
                en: 'Category',
                vi: 'Danh mục',
            },
        },
        {
            name: 'amount',
            type: 'number',
            required: true,
            label: {
                en: 'Amount',
                vi: 'Số tiền',
            },
        },
        {
            name: 'source',
            type: 'select',
            options: [
                { label: { en: 'Sales', vi: 'Bán hàng' }, value: 'sales' },
                { label: { en: 'Inventory', vi: 'Kho' }, value: 'inventory' },
                { label: { en: 'Payroll', vi: 'Lương' }, value: 'payroll' },
                { label: { en: 'Other', vi: 'Khác' }, value: 'other' },
            ],
            required: true,
            label: {
                en: 'Source',
                vi: 'Nguồn',
            },
        },
        {
            name: 'reference',
            type: 'text',
            label: {
                en: 'Reference',
                vi: 'Tham chiếu',
            },
        },
        {
            name: 'payment',
            type: 'relationship',
            relationTo: 'payments',
            label: {
                en: 'Related Payment',
                vi: 'Thanh toán liên quan',
            },
        },
        {
            name: 'date',
            type: 'date',
            required: true,
            defaultValue: function () { return new Date().toISOString(); },
            label: {
                en: 'Date',
                vi: 'Ngày',
            },
        },
        {
            name: 'description',
            type: 'textarea',
            label: {
                en: 'Description',
                vi: 'Mô tả',
            },
        },
    ],
};
exports.default = Transactions;
