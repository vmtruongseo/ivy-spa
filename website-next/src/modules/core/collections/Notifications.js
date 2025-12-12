"use strict";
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
exports.Notifications = void 0;
var NotificationService_1 = require("../services/NotificationService");
var access_1 = require("@/lib/access");
exports.Notifications = {
    slug: 'notifications',
    admin: {
        group: 'Core',
        useAsTitle: 'title',
        defaultColumns: ['title', 'type', 'status', 'sentAt'],
    },
    indexes: [
    // {
    //   fields: ['recipient', 'read', 'sentAt'],
    // },
    ],
    hooks: {
        beforeChange: [
            function (_a) {
                var _b, _c, _d;
                var data = _a.data, operation = _a.operation;
                if (operation === 'create' || operation === 'update') {
                    // Auto-set status based on scheduling type
                    if (((_b = data.scheduling) === null || _b === void 0 ? void 0 : _b.type) === 'scheduled' && ((_c = data.scheduling) === null || _c === void 0 ? void 0 : _c.scheduledFor)) {
                        data.status = 'scheduled';
                    }
                    else if (((_d = data.scheduling) === null || _d === void 0 ? void 0 : _d.type) === 'immediate') {
                        data.status = 'sent';
                    }
                }
                return data;
            },
        ],
        afterChange: [
            function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
                var service, error_1;
                var doc = _b.doc, previousDoc = _b.previousDoc, operation = _b.operation, req = _b.req;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            if (!(doc.status === 'sent')) return [3 /*break*/, 4];
                            // Prevent re-sending if already sent (unless explicitly forced, which we don't handle yet)
                            if (operation === 'update' && (previousDoc === null || previousDoc === void 0 ? void 0 : previousDoc.status) === 'sent') {
                                return [2 /*return*/];
                            }
                            _c.label = 1;
                        case 1:
                            _c.trys.push([1, 3, , 4]);
                            service = new NotificationService_1.NotificationService(req.payload);
                            return [4 /*yield*/, service.dispatch(doc)];
                        case 2:
                            _c.sent();
                            req.payload.logger.info("Notification ".concat(doc.id, " dispatched successfully."));
                            return [3 /*break*/, 4];
                        case 3:
                            error_1 = _c.sent();
                            req.payload.logger.error({ err: error_1 }, "Failed to dispatch notification ".concat(doc.id));
                            return [3 /*break*/, 4];
                        case 4: return [2 /*return*/];
                    }
                });
            }); },
        ],
    },
    access: {
        read: access_1.canReadNotifications,
        create: access_1.isAdmin,
        update: access_1.isAdmin,
        delete: access_1.isAdmin,
    },
    fields: [
        {
            name: 'title',
            type: 'text',
            required: true,
            maxLength: 100,
        },
        {
            name: 'body',
            type: 'textarea',
            required: true,
            maxLength: 500,
        },
        {
            name: 'type',
            type: 'select',
            required: true,
            options: [
                { label: 'System', value: 'system' },
                { label: 'Marketing', value: 'marketing' },
                { label: 'Transactional', value: 'transactional' },
            ],
            defaultValue: 'marketing',
        },
        {
            name: 'targetType',
            type: 'select',
            required: true,
            defaultValue: 'broadcast',
            options: [
                { label: 'Broadcast (All Users)', value: 'broadcast' },
                { label: 'Specific Roles', value: 'role' },
                { label: 'Specific Users', value: 'user' },
            ],
        },
        {
            name: 'targetRoles',
            type: 'select',
            hasMany: true,
            options: [
                { label: 'Admin', value: 'admin' },
                { label: 'Manager', value: 'manager' },
                { label: 'Receptionist', value: 'receptionist' },
                { label: 'Staff', value: 'staff' },
                { label: 'Customer', value: 'customer' },
            ],
            admin: {
                condition: function (data, siblingData) { return (siblingData === null || siblingData === void 0 ? void 0 : siblingData.targetType) === 'role'; },
            },
        },
        {
            name: 'targetUsers',
            type: 'relationship',
            relationTo: 'users',
            hasMany: true,
            admin: {
                condition: function (data, siblingData) { return (siblingData === null || siblingData === void 0 ? void 0 : siblingData.targetType) === 'user'; },
            },
        },
        {
            name: 'status',
            type: 'select',
            options: [
                { label: 'Sent', value: 'sent' },
                { label: 'Failed', value: 'failed' },
                { label: 'Scheduled', value: 'scheduled' },
            ],
            defaultValue: 'sent',
        },
        {
            name: 'sentAt',
            type: 'date',
            defaultValue: function () { return new Date().toISOString(); },
        },
        {
            name: 'clicks',
            type: 'number',
            defaultValue: 0,
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'deliveryStats',
            type: 'json',
            admin: {
                readOnly: true,
            },
        },
        {
            name: 'scheduling',
            type: 'group',
            fields: [
                {
                    name: 'type',
                    type: 'select',
                    options: [
                        { label: 'Immediate', value: 'immediate' },
                        { label: 'Scheduled', value: 'scheduled' },
                        { label: 'Recurring', value: 'recurring' },
                    ],
                    defaultValue: 'immediate',
                },
                {
                    name: 'scheduledFor',
                    type: 'date',
                    admin: {
                        condition: function (data, siblingData) { return (siblingData === null || siblingData === void 0 ? void 0 : siblingData.type) === 'scheduled'; },
                    },
                },
                {
                    name: 'recurrence',
                    type: 'select',
                    options: [
                        { label: 'Daily', value: 'daily' },
                        { label: 'Weekly', value: 'weekly' },
                        { label: 'Monthly', value: 'monthly' },
                    ],
                    admin: {
                        condition: function (data, siblingData) { return (siblingData === null || siblingData === void 0 ? void 0 : siblingData.type) === 'recurring'; },
                    },
                },
            ],
        },
    ],
};
