"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Rooms = {
    slug: 'rooms',
    labels: {
        singular: {
            en: 'Room',
            vi: 'Phòng',
        },
        plural: {
            en: 'Rooms',
            vi: 'Danh sách Phòng',
        },
    },
    admin: {
        useAsTitle: 'name',
        group: 'Service Ops',
        defaultColumns: ['name', 'location', 'capacity', 'status'],
    },
    access: {
        read: function () { return true; },
        create: access_1.isAdminOrManager,
        update: access_1.isAdminOrManager,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
            label: {
                en: 'Room Name',
                vi: 'Tên Phòng',
            },
        },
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
            name: 'capacity',
            type: 'number',
            defaultValue: 1,
            label: {
                en: 'Capacity (Beds)',
                vi: 'Sức chứa (Giường)',
            },
        },
        {
            name: 'status',
            type: 'select',
            defaultValue: 'available',
            options: [
                { label: { en: 'Available', vi: 'Trống' }, value: 'available' },
                { label: { en: 'Occupied', vi: 'Đang sử dụng' }, value: 'occupied' },
                { label: { en: 'Maintenance', vi: 'Bảo trì' }, value: 'maintenance' },
            ],
            label: {
                en: 'Status',
                vi: 'Trạng thái',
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
exports.default = Rooms;
