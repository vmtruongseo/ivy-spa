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
exports.ContactSubmissions = void 0;
var AIService_1 = require("@/modules/support/services/AIService");
exports.ContactSubmissions = {
    slug: 'contact-submissions',
    admin: {
        useAsTitle: 'email',
        group: 'CRM',
    },
    hooks: {
        beforeChange: [
            function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
                var analysis, e_1;
                var data = _b.data, operation = _b.operation;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            if (!(operation === 'create' && data.message)) return [3 /*break*/, 4];
                            _c.label = 1;
                        case 1:
                            _c.trys.push([1, 3, , 4]);
                            return [4 /*yield*/, AIService_1.AIService.analyzeTicket(data.message)];
                        case 2:
                            analysis = _c.sent();
                            data.aiAnalysis = {
                                sentiment: analysis.sentiment,
                                suggestedCategory: analysis.suggestedCategory
                            };
                            return [3 /*break*/, 4];
                        case 3:
                            e_1 = _c.sent();
                            console.error("AI Analysis failed", e_1);
                            return [3 /*break*/, 4];
                        case 4: return [2 /*return*/, data];
                    }
                });
            }); }
        ],
        afterChange: [
            function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
                var e_2;
                var _c;
                var doc = _b.doc, operation = _b.operation, req = _b.req;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            if (!(operation === 'create')) return [3 /*break*/, 4];
                            _d.label = 1;
                        case 1:
                            _d.trys.push([1, 3, , 4]);
                            return [4 /*yield*/, req.payload.create({
                                    collection: 'notifications',
                                    data: {
                                        title: "New Ticket: ".concat(doc.name),
                                        body: "New ticket from ".concat(doc.name, " (").concat(doc.email, "): ").concat((_c = doc.message) === null || _c === void 0 ? void 0 : _c.substring(0, 50), "..."),
                                        type: 'system',
                                        targetType: 'role',
                                        targetRoles: ['admin', 'manager', 'receptionist'],
                                        scheduling: { type: 'immediate' },
                                        status: 'sent'
                                    }
                                })];
                        case 2:
                            _d.sent();
                            return [3 /*break*/, 4];
                        case 3:
                            e_2 = _d.sent();
                            console.error("Failed to create notification for ticket", e_2);
                            return [3 /*break*/, 4];
                        case 4: return [2 /*return*/];
                    }
                });
            }); }
        ]
    },
    access: {
        create: function () { return true; }, // Allow public to create
        read: function (_a) {
            var user = _a.req.user;
            return Boolean(user);
        }, // Only logged in users can read
    },
    fields: [
        {
            name: 'name',
            type: 'text',
            required: true,
            label: 'Họ và tên',
        },
        {
            name: 'phone',
            type: 'text',
            required: true,
            label: 'Số điện thoại',
        },
        {
            name: 'email',
            type: 'email',
            required: true,
            label: 'Email',
        },
        {
            name: 'message',
            type: 'textarea',
            required: true,
            label: 'Nội dung',
        },
        {
            name: 'location',
            type: 'relationship',
            relationTo: 'locations',
            label: 'Chi nhánh quan tâm',
        },
        {
            name: 'service',
            type: 'relationship',
            relationTo: 'categories',
            label: 'Dịch vụ quan tâm',
        },
        {
            name: 'status',
            type: 'select',
            defaultValue: 'new',
            options: [
                { label: 'Mới', value: 'new' },
                { label: 'Đang mở', value: 'open' },
                { label: 'Đang chờ khách', value: 'pending' },
                { label: 'Đã liên hệ', value: 'contacted' },
                { label: 'Đã xử lý', value: 'resolved' },
            ],
        },
        {
            name: 'priority',
            type: 'select',
            options: [
                { label: 'Thấp', value: 'low' },
                { label: 'Trung bình', value: 'medium' },
                { label: 'Cao', value: 'high' },
                { label: 'Khẩn cấp', value: 'urgent' },
            ],
        },
        {
            name: 'assignedAgent',
            type: 'relationship',
            relationTo: 'staff',
        },
        {
            name: 'source',
            type: 'select',
            defaultValue: 'contact_form',
            options: [
                { label: 'Contact Form', value: 'contact_form' },
                { label: 'Email', value: 'email' },
            ],
        },
        {
            name: 'aiAnalysis',
            type: 'group',
            fields: [
                { name: 'sentiment', type: 'text' },
                { name: 'suggestedCategory', type: 'text' },
            ],
        },
        {
            name: 'replies',
            type: 'array',
            fields: [
                { name: 'content', type: 'textarea', required: true },
                { name: 'sender', type: 'relationship', relationTo: 'staff' },
                { name: 'sentAt', type: 'date', defaultValue: function () { return new Date().toISOString(); } }
            ]
        }
    ],
};
