"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var IntegrationSettings = {
    slug: 'integration-settings',
    label: 'Integration Settings',
    access: {
        read: function () { return true; },
        update: function (_a) {
            var _b;
            var user = _a.req.user;
            return Boolean((_b = user === null || user === void 0 ? void 0 : user.roles) === null || _b === void 0 ? void 0 : _b.includes('admin'));
        },
    },
    fields: [
        {
            type: 'tabs',
            tabs: [
                {
                    label: 'SMS (Twilio)',
                    fields: [
                        {
                            name: 'twilioAccountSid',
                            type: 'text',
                            label: 'Account SID',
                            admin: {
                                description: 'Found in Twilio Console',
                            },
                        },
                        {
                            name: 'twilioAuthToken',
                            type: 'text',
                            label: 'Auth Token',
                            admin: {
                                description: 'Keep this secret!',
                            },
                        },
                        {
                            name: 'twilioFromNumber',
                            type: 'text',
                            label: 'From Number',
                            admin: {
                                description: 'e.g., +1234567890',
                            },
                        },
                    ],
                },
                {
                    label: 'Online Consultation',
                    fields: [
                        {
                            name: 'enableOnlineConsultation',
                            type: 'checkbox',
                            label: 'Enable Online Consultation',
                            defaultValue: true,
                        },
                        {
                            type: 'row',
                            fields: [
                                {
                                    name: 'consultationEnableGoogleMeet',
                                    type: 'checkbox',
                                    label: 'Enable Google Meet',
                                    defaultValue: true,
                                },
                                {
                                    name: 'consultationEnableZoom',
                                    type: 'checkbox',
                                    label: 'Enable Zoom',
                                    defaultValue: false,
                                },
                                {
                                    name: 'consultationEnableZalo',
                                    type: 'checkbox',
                                    label: 'Enable Zalo',
                                    defaultValue: true,
                                },
                                {
                                    name: 'consultationEnableJitsi',
                                    type: 'checkbox',
                                    label: 'Enable Jitsi Meet',
                                    defaultValue: true,
                                },
                                {
                                    name: 'consultationEnableInternal',
                                    type: 'checkbox',
                                    label: 'Enable Internal WebRTC',
                                    defaultValue: true,
                                },
                            ]
                        },
                        {
                            name: 'consultationDefaultPlatform',
                            type: 'select',
                            label: 'Default Consultation Platform',
                            defaultValue: 'google-meet',
                            options: [
                                { label: 'Google Meet', value: 'google-meet' },
                                { label: 'Zoom', value: 'zoom' },
                                { label: 'Zalo', value: 'zalo' },
                                { label: 'Jitsi Meet', value: 'jitsi' },
                                { label: 'Internal WebRTC', value: 'internal' },
                            ],
                            admin: {
                                description: 'Platform to use for new online bookings.',
                            },
                        },
                        {
                            type: 'collapsible',
                            label: 'Zoom Integration',
                            fields: [
                                {
                                    name: 'zoomApiKey',
                                    type: 'text',
                                    label: 'Zoom API Key',
                                },
                                {
                                    name: 'zoomApiSecret',
                                    type: 'text',
                                    label: 'Zoom API Secret',
                                    admin: {
                                        description: 'Keep this secret!',
                                    },
                                },
                            ],
                        },
                        {
                            type: 'collapsible',
                            label: 'Google Meet Integration',
                            fields: [
                                {
                                    name: 'googleMeetClientId',
                                    type: 'text',
                                    label: 'Client ID',
                                },
                                {
                                    name: 'googleMeetClientSecret',
                                    type: 'text',
                                    label: 'Client Secret',
                                },
                            ],
                        },
                    ],
                },
                {
                    label: 'Live Support (Video/Chat)',
                    fields: [
                        {
                            name: 'enableLiveSupportVideo',
                            type: 'checkbox',
                            label: 'Enable Live Support Video',
                            defaultValue: true,
                        },
                        {
                            type: 'row',
                            fields: [
                                {
                                    name: 'supportEnableGoogleMeet',
                                    type: 'checkbox',
                                    label: 'Enable Google Meet',
                                    defaultValue: false,
                                },
                                {
                                    name: 'supportEnableZoom',
                                    type: 'checkbox',
                                    label: 'Enable Zoom',
                                    defaultValue: false,
                                },
                                {
                                    name: 'supportEnableZalo',
                                    type: 'checkbox',
                                    label: 'Enable Zalo',
                                    defaultValue: true,
                                },
                                {
                                    name: 'supportEnableJitsi',
                                    type: 'checkbox',
                                    label: 'Enable Jitsi Meet',
                                    defaultValue: true,
                                },
                                {
                                    name: 'supportEnableInternal',
                                    type: 'checkbox',
                                    label: 'Enable Internal WebRTC',
                                    defaultValue: true,
                                },
                            ]
                        },
                        {
                            name: 'supportDefaultPlatform',
                            type: 'select',
                            label: 'Default Support Platform',
                            defaultValue: 'internal',
                            options: [
                                { label: 'Internal WebRTC', value: 'internal' },
                                { label: 'Jitsi Meet', value: 'jitsi' },
                                { label: 'Zalo', value: 'zalo' },
                                { label: 'Google Meet', value: 'google-meet' },
                                { label: 'Zoom', value: 'zoom' },
                            ],
                            admin: {
                                description: 'Platform to use for instant support calls.',
                            },
                        },
                    ]
                },
                {
                    label: 'Social Channels (Support)',
                    fields: [
                        {
                            type: 'collapsible',
                            label: 'WhatsApp (Meta Cloud API)',
                            fields: [
                                {
                                    name: 'whatsappApiToken',
                                    type: 'text',
                                    label: 'API Token',
                                    admin: { description: 'Permanent or Temporary Access Token' },
                                },
                                {
                                    name: 'whatsappPhoneNumberId',
                                    type: 'text',
                                    label: 'Phone Number ID',
                                },
                                {
                                    name: 'whatsappVerifyToken',
                                    type: 'text',
                                    label: 'Verify Token',
                                    admin: { description: 'For Webhook Verification' },
                                },
                            ],
                        },
                        {
                            type: 'collapsible',
                            label: 'Zalo OA',
                            fields: [
                                {
                                    name: 'zaloOaSecret',
                                    type: 'text',
                                    label: 'Secret Key',
                                },
                                {
                                    name: 'zaloOaAccessToken',
                                    type: 'text',
                                    label: 'Access Token',
                                },
                            ],
                        },
                    ],
                },
                {
                    label: 'AI (OpenAI/Gemini)',
                    fields: [
                        {
                            name: 'openaiApiKey',
                            type: 'text',
                            label: 'OpenAI API Key',
                        },
                        {
                            name: 'geminiApiKey',
                            type: 'text',
                            label: 'Gemini API Key',
                        },
                        {
                            name: 'primaryAIProvider',
                            type: 'select',
                            label: 'Primary AI Provider',
                            options: [
                                { label: 'OpenAI', value: 'openai' },
                                { label: 'Google Gemini', value: 'gemini' },
                            ],
                            defaultValue: 'openai',
                            admin: {
                                description: 'Which service to try first. The other will be used as backup.',
                            },
                        },
                        {
                            name: 'openaiModel',
                            type: 'select',
                            label: 'OpenAI Model',
                            options: [
                                { label: 'GPT-4o', value: 'gpt-4o' },
                                { label: 'GPT-4o Mini', value: 'gpt-4o-mini' },
                                { label: 'GPT-3.5 Turbo', value: 'gpt-3.5-turbo' },
                            ],
                            defaultValue: 'gpt-4o',
                        },
                        {
                            name: 'geminiModel',
                            type: 'select',
                            label: 'Gemini Model',
                            options: [
                                { label: 'Gemini 1.5 Pro', value: 'gemini-1.5-pro' },
                                { label: 'Gemini 1.5 Flash', value: 'gemini-1.5-flash' },
                                { label: 'Gemini Pro', value: 'gemini-pro' },
                            ],
                            defaultValue: 'gemini-1.5-flash',
                        },
                        {
                            type: 'collapsible',
                            label: 'Advanced: Assistants API & Knowledge Base',
                            fields: [
                                {
                                    name: 'aiStrategy',
                                    type: 'select',
                                    label: 'Context Strategy',
                                    defaultValue: 'basic-rag',
                                    options: [
                                        { label: 'Basic RAG (Context Injection)', value: 'basic-rag' },
                                        { label: 'OpenAI Assistants API (File Search)', value: 'openai-assistant' },
                                        { label: 'Manual Vector Search (Embeddings)', value: 'vector-search' },
                                    ],
                                    admin: {
                                        description: 'Basic RAG injects context into every prompt. Assistants API uses pre-loaded files. Vector Search uses local embeddings (Cheaper/Faster).',
                                    },
                                },
                                {
                                    name: 'openaiAssistantId',
                                    type: 'text',
                                    label: 'OpenAI Assistant ID',
                                    admin: {
                                        description: 'The ID of the assistant (asst_...) created in OpenAI Dashboard. Leave empty to auto-create via Sync.',
                                        condition: function (data) { return (data === null || data === void 0 ? void 0 : data.aiStrategy) === 'openai-assistant' || (data === null || data === void 0 ? void 0 : data.primaryAIProvider) === 'openai'; },
                                    },
                                },
                                {
                                    name: 'googleKnowledgeBaseId',
                                    type: 'text',
                                    label: 'Google Knowledge Base ID (Corpus)',
                                    admin: {
                                        description: 'For Google Vertex AI / Gemini Context Caching.',
                                        condition: function (data) { return (data === null || data === void 0 ? void 0 : data.primaryAIProvider) === 'gemini'; },
                                    },
                                }
                            ]
                        },
                        {
                            name: 'testConnection',
                            type: 'ui',
                            admin: {
                                components: {
                                    Field: '/src/modules/integrations/components/TestAIButton#TestAIButton',
                                },
                            },
                        },
                    ],
                },
                {
                    label: 'Marketing (Meta/Google)',
                    fields: [
                        {
                            name: 'facebookPixelId',
                            type: 'text',
                            label: 'Facebook Pixel ID',
                        },
                        {
                            name: 'googleAnalyticsId',
                            type: 'text',
                            label: 'Google Analytics ID',
                        },
                    ],
                },
            ],
        },
    ],
};
exports.default = IntegrationSettings;
