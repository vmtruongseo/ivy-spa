"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var Locations = {
    slug: 'locations',
    labels: {
        singular: 'Location',
        plural: 'Locations',
    },
    admin: {
        useAsTitle: 'name',
        group: 'Operations',
        defaultColumns: ['name', 'isPrimary', 'phone', 'email'],
    },
    access: {
        read: function () { return true; },
        create: access_1.isAdmin,
        update: access_1.isAdmin,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
            localized: true,
        },
        {
            name: 'type',
            type: 'select',
            options: [
                { label: 'Physical Branch', value: 'physical' },
                { label: 'Virtual / Online', value: 'virtual' },
            ],
            defaultValue: 'physical',
            required: true,
        },
        {
            name: 'isPrimary',
            type: 'checkbox',
        },
        {
            name: 'address',
            type: 'group',
            fields: [
                { name: 'street', type: 'text' },
                { name: 'city', type: 'text' },
                { name: 'province', type: 'text' },
                { name: 'postalCode', type: 'text' },
                { name: 'country', type: 'text' },
                { name: 'full', type: 'text', localized: true },
            ],
        },
        {
            name: 'phone',
            type: 'text',
        },
        {
            name: 'email',
            type: 'email',
        },
        {
            name: 'openingHours',
            type: 'text',
            localized: true,
            label: 'Opening Hours (Summary)',
        },
        {
            name: 'mapUrl',
            type: 'text',
        },
        {
            name: 'embedMapUrl',
            type: 'text',
        },
        {
            name: 'coordinates',
            type: 'group',
            fields: [
                {
                    name: 'lat',
                    type: 'number',
                },
                {
                    name: 'lng',
                    type: 'number',
                },
            ],
        },
        {
            name: 'image',
            type: 'upload',
            relationTo: 'media',
        },
        {
            name: 'mainImageCaption',
            type: 'text',
            localized: true,
            label: 'Main Image Caption',
        },
        {
            name: 'badge',
            type: 'text',
            localized: true,
            label: 'Badge (e.g. Flagship Store)',
        },
        {
            name: 'amenities',
            type: 'array',
            label: 'Amenities',
            fields: [
                {
                    name: 'icon',
                    type: 'select',
                    options: [
                        { label: 'Parking', value: 'car' },
                        { label: 'WiFi', value: 'wifi' },
                        { label: 'Coffee', value: 'coffee' },
                        { label: 'Accessibility', value: 'accessibility' },
                        { label: 'Utensils', value: 'utensils' },
                        { label: 'Info', value: 'info' },
                    ],
                    required: true,
                },
                {
                    name: 'label',
                    type: 'text',
                    localized: true,
                    required: true,
                },
            ],
        },
        {
            name: 'gallery',
            type: 'array',
            label: 'Gallery',
            fields: [
                {
                    name: 'image',
                    type: 'upload',
                    relationTo: 'media',
                    required: true,
                },
                {
                    name: 'caption',
                    type: 'text',
                    localized: true,
                },
            ],
        },
        {
            name: 'hours',
            type: 'group',
            fields: [
                {
                    name: 'monday',
                    type: 'group',
                    fields: [
                        { name: 'open', type: 'text' },
                        { name: 'close', type: 'text' },
                        { name: 'display', type: 'text', localized: true },
                    ],
                },
                {
                    name: 'tuesday',
                    type: 'group',
                    fields: [
                        { name: 'open', type: 'text' },
                        { name: 'close', type: 'text' },
                        { name: 'display', type: 'text', localized: true },
                    ],
                },
                {
                    name: 'wednesday',
                    type: 'group',
                    fields: [
                        { name: 'open', type: 'text' },
                        { name: 'close', type: 'text' },
                        { name: 'display', type: 'text', localized: true },
                    ],
                },
                {
                    name: 'thursday',
                    type: 'group',
                    fields: [
                        { name: 'open', type: 'text' },
                        { name: 'close', type: 'text' },
                        { name: 'display', type: 'text', localized: true },
                    ],
                },
                {
                    name: 'friday',
                    type: 'group',
                    fields: [
                        { name: 'open', type: 'text' },
                        { name: 'close', type: 'text' },
                        { name: 'display', type: 'text', localized: true },
                    ],
                },
                {
                    name: 'saturday',
                    type: 'group',
                    fields: [
                        { name: 'open', type: 'text' },
                        { name: 'close', type: 'text' },
                        { name: 'display', type: 'text', localized: true },
                    ],
                },
                {
                    name: 'sunday',
                    type: 'group',
                    fields: [
                        { name: 'open', type: 'text' },
                        { name: 'close', type: 'text' },
                        { name: 'display', type: 'text', localized: true },
                    ],
                },
            ],
        },
        {
            name: 'closingDates',
            type: 'array',
            label: 'Closing Dates (Holidays/Maintenance)',
            fields: [
                {
                    name: 'date',
                    type: 'date',
                    required: true,
                },
                {
                    name: 'reason',
                    type: 'text',
                },
            ],
        },
    ],
};
exports.default = Locations;
