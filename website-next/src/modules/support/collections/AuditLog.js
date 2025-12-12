"use strict";
/**
 * AuditLog Collection - Track all AI queries and system actions
 *
 * Purpose:
 * - Compliance: Record all AI interactions for audit trail
 * - Debugging: Track errors and performance issues
 * - Analytics: Understand usage patterns
 * - Security: Monitor suspicious activities
 *
 * Created: December 4, 2025
 */
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditLog = void 0;
exports.AuditLog = {
    slug: 'audit-logs',
    labels: {
        singular: 'Audit Log',
        plural: 'Audit Logs',
    },
    admin: {
        useAsTitle: 'action',
        defaultColumns: ['timestamp', 'action', 'user', 'status', 'module'],
        group: 'Support Center',
        description: 'System audit trail for compliance and debugging',
    },
    access: {
        // Only admins can view audit logs
        read: function (_a) {
            var _b, _c;
            var user = _a.req.user;
            if (!user)
                return false;
            return ((_b = user.roles) === null || _b === void 0 ? void 0 : _b.includes('admin')) || ((_c = user.roles) === null || _c === void 0 ? void 0 : _c.includes('super-admin'));
        },
        // System only - no manual creation
        create: function () { return false; },
        update: function () { return false; },
        delete: function (_a) {
            var _b, _c;
            var user = _a.req.user;
            if (!user)
                return false;
            // Only super admins can delete audit logs (for GDPR compliance)
            return ((_b = user.roles) === null || _b === void 0 ? void 0 : _b.includes('admin')) && ((_c = user.email) === null || _c === void 0 ? void 0 : _c.includes('@ivyspa.com'));
        },
    },
    fields: [
        // ===== Core Fields =====
        {
            name: 'timestamp',
            type: 'date',
            required: true,
            admin: {
                position: 'sidebar',
                date: {
                    displayFormat: 'yyyy-MM-dd HH:mm:ss',
                },
            },
            defaultValue: function () { return new Date().toISOString(); },
        },
        {
            name: 'action',
            type: 'text', // Changed from 'select' to allow custom actions
            required: true,
            admin: {
                position: 'sidebar',
                description: 'Action type (e.g., ai_chat_query, user_login, booking_create)',
            },
        },
        {
            name: 'module',
            type: 'select',
            required: true,
            options: [
                { label: 'AI Assistant', value: 'ai_assistant' },
                { label: 'Service Operations', value: 'service_ops' },
                { label: 'Sales', value: 'sales' },
                { label: 'CRM', value: 'crm' },
                { label: 'Auth', value: 'auth' },
                { label: 'Settings', value: 'settings' },
                { label: 'Analytics', value: 'analytics' },
            ],
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'status',
            type: 'select',
            required: true,
            options: [
                { label: '✅ Success', value: 'success' },
                { label: '⚠️ Warning', value: 'warning' },
                { label: '❌ Error', value: 'error' },
                { label: '🔒 Denied', value: 'denied' },
            ],
            defaultValue: 'success',
            admin: {
                position: 'sidebar',
            },
        },
        // ===== User Context =====
        {
            name: 'user',
            type: 'relationship',
            relationTo: 'users',
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'userEmail',
            type: 'email',
            admin: {
                description: 'Cached email for deleted users',
            },
        },
        {
            name: 'userRole',
            type: 'text',
            admin: {
                description: 'Cached role for deleted users',
            },
        },
        {
            name: 'ipAddress',
            type: 'text',
            admin: {
                description: 'User IP address for security tracking',
            },
        },
        {
            name: 'userAgent',
            type: 'textarea',
            admin: {
                description: 'Browser/device info',
            },
        },
        // ===== AI-Specific Fields =====
        {
            name: 'aiQuery',
            type: 'textarea',
            admin: {
                condition: function (data) { return data.module === 'ai_assistant'; },
                description: 'User query sent to AI',
            },
        },
        {
            name: 'aiResponse',
            type: 'textarea',
            admin: {
                condition: function (data) { return data.module === 'ai_assistant'; },
                description: 'AI response (truncated if too long)',
            },
        },
        {
            name: 'aiProvider',
            type: 'select',
            options: [
                { label: 'OpenAI GPT-4', value: 'openai_gpt4' },
                { label: 'OpenAI O1', value: 'openai_o1' },
                { label: 'DeepSeek V3', value: 'deepseek_v3' },
                { label: 'Alibaba Qwen', value: 'qwen' },
                { label: 'Kimi', value: 'kimi' },
                { label: 'Local LLM', value: 'local' },
            ],
            admin: {
                condition: function (data) { return data.module === 'ai_assistant'; },
            },
        },
        {
            name: 'aiFunctionCalled',
            type: 'text',
            admin: {
                condition: function (data) { return data.action === 'ai_function_call'; },
                description: 'Function name called (e.g., getTodayBookings)',
            },
        },
        {
            name: 'aiFunctionArgs',
            type: 'json',
            admin: {
                condition: function (data) { return data.action === 'ai_function_call'; },
                description: 'Function arguments passed',
            },
        },
        {
            name: 'aiTokensUsed',
            type: 'number',
            admin: {
                condition: function (data) { return data.module === 'ai_assistant'; },
                description: 'Total tokens consumed',
            },
        },
        {
            name: 'aiCost',
            type: 'number',
            admin: {
                condition: function (data) { return data.module === 'ai_assistant'; },
                description: 'Estimated cost in USD',
            },
        },
        {
            name: 'aiResponseTime',
            type: 'number',
            admin: {
                condition: function (data) { return data.module === 'ai_assistant'; },
                description: 'Response time in milliseconds',
            },
        },
        // ===== Generic Data Fields =====
        {
            name: 'resourceType',
            type: 'text',
            admin: {
                description: 'Type of resource affected (e.g., "booking", "user", "order")',
            },
        },
        {
            name: 'resourceId',
            type: 'text',
            admin: {
                description: 'ID of the resource affected',
            },
        },
        {
            name: 'changes',
            type: 'json',
            admin: {
                description: 'Before/after values for updates',
            },
        },
        // ===== Error Tracking =====
        {
            name: 'errorMessage',
            type: 'textarea',
            admin: {
                condition: function (data) { return data.status === 'error'; },
                description: 'Error message',
            },
        },
        {
            name: 'errorStack',
            type: 'textarea',
            admin: {
                condition: function (data) { return data.status === 'error'; },
                description: 'Error stack trace',
            },
        },
        {
            name: 'errorCode',
            type: 'text',
            admin: {
                condition: function (data) { return data.status === 'error'; },
                description: 'Error code (e.g., "ECONNREFUSED", "RATE_LIMIT")',
            },
        },
        // ===== Metadata =====
        {
            name: 'location',
            type: 'relationship',
            relationTo: 'locations',
            admin: {
                description: 'Location context (if applicable)',
            },
        },
        {
            name: 'metadata',
            type: 'json',
            admin: {
                description: 'Additional context (free-form JSON)',
            },
        },
        {
            name: 'tags',
            type: 'array',
            fields: [
                {
                    name: 'tag',
                    type: 'text',
                },
            ],
            admin: {
                description: 'Tags for filtering (e.g., "high-cost", "suspicious", "bug")',
            },
        },
    ],
    hooks: {
        beforeChange: [
            function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
                var data = _b.data, req = _b.req;
                return __generator(this, function (_c) {
                    // Cache user info before change (in case user gets deleted)
                    if (data.user && req.user) {
                        data.userEmail = req.user.email;
                        data.userRole = Array.isArray(req.user.roles) && req.user.roles.length > 0
                            ? req.user.roles[0]
                            : 'guest';
                    }
                    // Truncate long responses to save space
                    if (data.aiResponse && data.aiResponse.length > 5000) {
                        data.aiResponse = data.aiResponse.substring(0, 5000) + '... [truncated]';
                    }
                    return [2 /*return*/, data];
                });
            }); },
        ],
    },
    timestamps: true,
};
