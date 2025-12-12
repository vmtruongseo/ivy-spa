"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Payments = {
    slug: 'payments',
    labels: {
        singular: {
            en: 'Payment',
            vi: 'Thanh toán',
        },
        plural: {
            en: 'Payments',
            vi: 'Thanh toán',
        },
    },
    admin: {
        useAsTitle: 'id',
        group: 'Sales',
        defaultColumns: ['invoice', 'amount', 'method', 'status', 'date'],
    },
    access: {
        read: access_1.isAdminOrManager,
        create: access_1.isAdminOrManager,
        update: access_1.isAdminOrManager,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'invoice',
            type: 'relationship',
            relationTo: 'invoices',
            label: {
                en: 'Invoice',
                vi: 'Hóa đơn',
            },
        },
        {
            name: 'order',
            type: 'relationship',
            relationTo: 'orders',
            label: {
                en: 'Order',
                vi: 'Đơn hàng',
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
            name: 'method',
            type: 'select',
            options: [
                { label: { en: 'Cash', vi: 'Tiền mặt' }, value: 'cash' },
                { label: { en: 'Credit Card', vi: 'Thẻ tín dụng' }, value: 'card' },
                { label: { en: 'Bank Transfer', vi: 'Chuyển khoản' }, value: 'transfer' },
                { label: { en: 'E-Wallet', vi: 'Ví điện tử' }, value: 'ewallet' },
            ],
            required: true,
            label: {
                en: 'Payment Method',
                vi: 'Phương thức',
            },
        },
        {
            name: 'transactionId',
            type: 'text',
            label: {
                en: 'Transaction ID',
                vi: 'Mã giao dịch',
            },
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: { en: 'Pending', vi: 'Đang xử lý' }, value: 'pending' },
                { label: { en: 'Completed', vi: 'Hoàn thành' }, value: 'completed' },
                { label: { en: 'Failed', vi: 'Thất bại' }, value: 'failed' },
                { label: { en: 'Refunded', vi: 'Hoàn tiền' }, value: 'refunded' },
            ],
            defaultValue: 'completed',
            label: {
                en: 'Status',
                vi: 'Trạng thái',
            },
        },
        {
            name: 'date',
            type: 'date',
            required: true,
            defaultValue: function () { return new Date().toISOString(); },
            label: {
                en: 'Payment Date',
                vi: 'Ngày thanh toán',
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
    ],
};
exports.default = Payments;
