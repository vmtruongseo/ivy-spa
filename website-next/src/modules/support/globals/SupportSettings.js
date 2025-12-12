"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var SupportSettings = {
    slug: 'support-settings',
    admin: {
        group: 'Support Center',
    },
    fields: [
        { name: 'routingMode', type: 'select', options: ['manual_pickup', 'round_robin', 'least_busy'], defaultValue: 'manual_pickup' },
        { name: 'maxActiveChatsPerAgent', type: 'number', defaultValue: 3 },
        { name: 'operatingHours', type: 'group', fields: [
                { name: 'enabled', type: 'checkbox' },
                { name: 'schedule', type: 'json' }, // { mon: { start: '08:00', end: '20:00' }, ... }
                { name: 'offlineMessage', type: 'textarea' }
            ] },
        { name: 'slaThresholds', type: 'group', fields: [
                { name: 'firstResponseTime', type: 'number', label: 'Minutes (Warning)' },
                { name: 'resolutionTime', type: 'number', label: 'Hours (Critical)' }
            ] }
    ]
};
exports.default = SupportSettings;
