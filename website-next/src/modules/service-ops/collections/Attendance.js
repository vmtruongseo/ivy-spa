"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Attendance = {
    slug: 'attendance',
    admin: {
        group: 'Service Ops',
        useAsTitle: 'date',
        defaultColumns: ['staff', 'date', 'checkInTime', 'checkOutTime', 'status'],
    },
    access: {
        read: access_1.isSelfOrAdmin,
        create: access_1.isSelfOrAdmin,
        update: access_1.isSelfOrAdmin,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'staff',
            type: 'relationship',
            relationTo: 'users',
            required: true,
            defaultValue: function (_a) {
                var user = _a.user;
                return user === null || user === void 0 ? void 0 : user.id;
            },
        },
        {
            name: 'date',
            type: 'date',
            required: true,
            defaultValue: function () { return new Date().toISOString().split('T')[0]; },
        },
        {
            name: 'checkInTime',
            type: 'date',
            required: true,
        },
        {
            name: 'checkOutTime',
            type: 'date',
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'Present', value: 'present' },
                { label: 'Late', value: 'late' },
                { label: 'Absent', value: 'absent' },
                { label: 'Leave', value: 'leave' },
            ],
            defaultValue: 'present',
        },
        {
            name: 'notes',
            type: 'textarea',
        },
        {
            name: 'location',
            type: 'relationship',
            relationTo: 'locations',
        }
    ],
};
exports.default = Attendance;
