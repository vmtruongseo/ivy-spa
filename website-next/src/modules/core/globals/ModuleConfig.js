"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var ModuleConfig = {
    slug: 'module-config',
    label: 'Module Configuration',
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
                    label: 'General Settings',
                    fields: [
                        {
                            name: 'facilityType',
                            type: 'select',
                            label: 'Facility Type',
                            defaultValue: 'spa',
                            options: [
                                { label: 'Day Spa (Relaxation & Beauty)', value: 'spa' },
                                { label: 'Medi-Spa (Medical & Aesthetics)', value: 'medi-spa' },
                                { label: 'Hybrid (Spa + Clinic)', value: 'hybrid' },
                            ],
                            admin: {
                                description: 'Determines available roles (Doctor/Nurse) and strictness of medical compliance.',
                            },
                        },
                    ],
                },
                {
                    label: 'Service Ops',
                    fields: [
                        {
                            name: 'defaultPackageValidity',
                            type: 'number',
                            label: 'Default Package Validity (Days)',
                            defaultValue: 365,
                            admin: {
                                description: 'Default expiration days for new packages.',
                            },
                        },
                        {
                            name: 'autoCompletePackage',
                            type: 'checkbox',
                            label: 'Auto-Complete Packages',
                            defaultValue: true,
                            admin: {
                                description: 'Automatically mark package as "Completed" when sessions reach 0.',
                            },
                        },
                    ],
                },
                {
                    label: 'Core Modules',
                    fields: [
                        {
                            name: 'enableHr',
                            type: 'checkbox',
                            label: 'Enable HR & Payroll',
                            defaultValue: true,
                            admin: {
                                description: 'Staff management, attendance, payroll, and commissions.',
                            },
                        },
                        {
                            name: 'enableInventory',
                            type: 'checkbox',
                            label: 'Enable Inventory Management',
                            defaultValue: true,
                            admin: {
                                description: 'Products, stock levels, suppliers, and purchase orders.',
                            },
                        },
                        {
                            name: 'enableMarketing',
                            type: 'checkbox',
                            label: 'Enable Marketing & CRM',
                            defaultValue: true,
                            admin: {
                                description: 'Coupons, vouchers, campaigns, and customer journeys.',
                            },
                        },
                        {
                            name: 'enableEmr',
                            type: 'checkbox',
                            label: 'Enable EMR (Electronic Medical Records)',
                            defaultValue: true,
                            admin: {
                                description: 'Treatment records, courses, and clinical compliance.',
                            },
                        },
                    ],
                },
                {
                    label: 'Advanced Modules',
                    fields: [
                        {
                            name: 'enableSupport',
                            type: 'checkbox',
                            label: 'Enable Customer Support Center',
                            defaultValue: true,
                            admin: {
                                description: 'Unified Inbox, Live Chat, and Ticket Management.',
                            },
                        },
                        {
                            name: 'enableAi',
                            type: 'checkbox',
                            label: 'Enable AI Chatbot',
                            defaultValue: false,
                            admin: {
                                description: 'AI Assistant and Knowledge Base.',
                            },
                        },
                        {
                            name: 'enableAiAssistant',
                            type: 'checkbox',
                            label: 'Enable AI Assistant & Automation',
                            defaultValue: true,
                            admin: {
                                description: 'AI Assistant, Provider Health Monitoring, Vector Store, and Failover Testing.',
                            },
                        },
                        {
                            name: 'enableAnalytics',
                            type: 'checkbox',
                            label: 'Enable Advanced Analytics',
                            defaultValue: true,
                            admin: {
                                description: 'Detailed reports and dashboards.',
                            },
                        },
                        {
                            name: 'enableIntegrations',
                            type: 'checkbox',
                            label: 'Enable External Integrations',
                            defaultValue: false,
                            admin: {
                                description: 'SMS, Calendar, and Social Media pixels.',
                            },
                        },
                    ],
                },
            ],
        },
    ],
};
exports.default = ModuleConfig;
