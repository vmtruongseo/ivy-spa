"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var CashDrawers = {
    slug: 'cash-drawers',
    labels: {
        singular: {
            en: 'Cash Drawer',
            vi: 'Két tiền',
        },
        plural: {
            en: 'Cash Drawers',
            vi: 'Két tiền',
        },
    },
    admin: {
        useAsTitle: 'id',
        group: 'Sales',
        defaultColumns: ['location', 'openedAt', 'closedAt', 'status', 'openingBalance', 'closingBalance'],
    },
    access: {
        read: access_1.isAdminOrManager,
        create: access_1.isAdminOrManager,
        update: access_1.isAdminOrManager,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'location',
            type: 'relationship',
            relationTo: 'locations',
            required: true,
            label: {
                en: 'Location',
                vi: 'Chi nhánh',
            },
        },
        {
            name: 'openedBy',
            type: 'relationship',
            relationTo: 'users',
            required: true,
            label: {
                en: 'Opened By',
                vi: 'Người mở',
            },
        },
        {
            name: 'closedBy',
            type: 'relationship',
            relationTo: 'users',
            label: {
                en: 'Closed By',
                vi: 'Người đóng',
            },
        },
        {
            name: 'openedAt',
            type: 'date',
            required: true,
            defaultValue: function () { return new Date().toISOString(); },
            label: {
                en: 'Opened At',
                vi: 'Thời gian mở',
            },
        },
        {
            name: 'closedAt',
            type: 'date',
            label: {
                en: 'Closed At',
                vi: 'Thời gian đóng',
            },
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: { en: 'Open', vi: 'Đang mở' }, value: 'open' },
                { label: { en: 'Closed', vi: 'Đã đóng' }, value: 'closed' },
            ],
            defaultValue: 'open',
            label: {
                en: 'Status',
                vi: 'Trạng thái',
            },
        },
        {
            name: 'openingBalance',
            type: 'number',
            required: true,
            min: 0,
            label: {
                en: 'Opening Balance',
                vi: 'Số dư đầu ca',
            },
        },
        {
            name: 'closingBalance',
            type: 'number',
            min: 0,
            label: {
                en: 'Closing Balance',
                vi: 'Số dư cuối ca',
            },
        },
        {
            name: 'expectedBalance',
            type: 'number',
            admin: {
                description: 'Calculated from Opening + Sales - Expenses',
                readOnly: true,
            },
            label: {
                en: 'Expected Balance',
                vi: 'Số dư dự kiến',
            },
        },
        {
            name: 'discrepancy',
            type: 'number',
            admin: {
                description: 'Closing - Expected',
                readOnly: true,
            },
            label: {
                en: 'Discrepancy',
                vi: 'Chênh lệch',
            },
        },
        {
            name: 'notes',
            type: 'textarea',
            label: {
                en: 'Notes',
                vi: 'Ghi chú',
            },
        },
        {
            name: 'transactions',
            type: 'array',
            admin: {
                readOnly: true,
            },
            label: {
                en: 'Transactions',
                vi: 'Giao dịch',
            },
            fields: [
                {
                    name: 'type',
                    type: 'select',
                    options: [
                        { label: { en: 'Sale', vi: 'Bán hàng' }, value: 'sale' },
                        { label: { en: 'Expense', vi: 'Chi phí' }, value: 'expense' },
                        { label: { en: 'Refund', vi: 'Hoàn tiền' }, value: 'refund' },
                    ],
                    label: {
                        en: 'Type',
                        vi: 'Loại',
                    },
                },
                {
                    name: 'amount',
                    type: 'number',
                    label: {
                        en: 'Amount',
                        vi: 'Số tiền',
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
            ],
        },
    ],
};
exports.default = CashDrawers;
