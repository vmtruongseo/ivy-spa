"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var access_1 = require("@/lib/access");
var ChannelConfigs = {
    slug: 'channel-configs',
    admin: {
        group: 'Support Center',
    },
    access: { read: access_1.isAdmin }, // Strict security
    fields: [
        { name: 'platform', type: 'select', options: ['zalo', 'facebook', 'whatsapp', 'sms', 'telegram', 'email', 'other'] },
        { name: 'providerId', type: 'text', required: true }, // e.g., "zalo_oa_main"
        { name: 'credentials', type: 'json' }, // { appId, secretKey, accessToken }
        { name: 'settings', type: 'json' }, // { welcomeMessage, autoReply: true }
        { name: 'isActive', type: 'checkbox' },
        { name: 'webhookUrl', type: 'text', admin: { readOnly: true } } // Generated URL: /api/webhooks/:providerId
    ]
};
exports.default = ChannelConfigs;
