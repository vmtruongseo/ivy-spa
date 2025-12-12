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
var access_1 = require("@/lib/access");
var ChatMessages = {
    slug: 'chat-messages',
    admin: {
        group: 'Support Center',
    },
    access: {
        read: access_1.isStaff,
        create: access_1.isStaff,
        update: access_1.isStaff,
        delete: access_1.isAdmin,
    },
    hooks: {
        afterChange: [
            function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
                var session, targetType, targetRoles, targetUsers, agentId, e_1, chat, senderId_1, recipients, e_2;
                var _c;
                var doc = _b.doc, operation = _b.operation, req = _b.req;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            if (!(operation === 'create' && doc.senderType === 'user' && doc.session)) return [3 /*break*/, 6];
                            _d.label = 1;
                        case 1:
                            _d.trys.push([1, 5, , 6]);
                            return [4 /*yield*/, req.payload.findByID({
                                    collection: 'chat-sessions',
                                    id: typeof doc.session === 'string' ? doc.session : doc.session.id
                                })];
                        case 2:
                            session = _d.sent();
                            if (!session) return [3 /*break*/, 4];
                            targetType = 'role';
                            targetRoles = ['admin', 'manager', 'receptionist'];
                            targetUsers = undefined;
                            if (session.assignedAgent) {
                                targetType = 'user';
                                agentId = typeof session.assignedAgent === 'string' ? session.assignedAgent : session.assignedAgent.id;
                                targetUsers = [agentId];
                                targetRoles = undefined;
                            }
                            return [4 /*yield*/, req.payload.create({
                                    collection: 'notifications',
                                    data: {
                                        title: "New Message from ".concat(session.externalId || 'Guest'),
                                        body: doc.content.substring(0, 50),
                                        type: 'system',
                                        targetType: targetType,
                                        targetRoles: targetRoles,
                                        targetUsers: targetUsers,
                                        scheduling: { type: 'immediate' },
                                        status: 'sent'
                                    }
                                })];
                        case 3:
                            _d.sent();
                            _d.label = 4;
                        case 4: return [3 /*break*/, 6];
                        case 5:
                            e_1 = _d.sent();
                            console.error("Failed to create notification for chat", e_1);
                            return [3 /*break*/, 6];
                        case 6:
                            if (!(operation === 'create' && doc.internalChat)) return [3 /*break*/, 14];
                            _d.label = 7;
                        case 7:
                            _d.trys.push([7, 13, , 14]);
                            return [4 /*yield*/, req.payload.findByID({
                                    collection: 'internal-chats',
                                    id: typeof doc.internalChat === 'string' ? doc.internalChat : doc.internalChat.id
                                })];
                        case 8:
                            chat = _d.sent();
                            if (!(chat && chat.participants)) return [3 /*break*/, 12];
                            senderId_1 = (_c = req.user) === null || _c === void 0 ? void 0 : _c.id;
                            recipients = chat.participants.map(function (p) { return typeof p === 'string' ? p : p.id; }).filter(function (id) { return id !== senderId_1; });
                            if (!(recipients.length > 0)) return [3 /*break*/, 10];
                            return [4 /*yield*/, req.payload.create({
                                    collection: 'notifications',
                                    data: {
                                        title: "New Internal Message from ".concat(doc.senderName),
                                        body: doc.content.substring(0, 50),
                                        type: 'system',
                                        targetType: 'user',
                                        targetUsers: recipients,
                                        scheduling: { type: 'immediate' },
                                        status: 'sent'
                                    }
                                })];
                        case 9:
                            _d.sent();
                            _d.label = 10;
                        case 10: 
                        // Update lastMessage in InternalChat
                        return [4 /*yield*/, req.payload.update({
                                collection: 'internal-chats',
                                id: chat.id,
                                data: {
                                    lastMessage: doc.content.substring(0, 50),
                                    lastMessageAt: new Date().toISOString()
                                }
                            })];
                        case 11:
                            // Update lastMessage in InternalChat
                            _d.sent();
                            _d.label = 12;
                        case 12: return [3 /*break*/, 14];
                        case 13:
                            e_2 = _d.sent();
                            console.error("Failed to handle internal chat message", e_2);
                            return [3 /*break*/, 14];
                        case 14: return [2 /*return*/];
                    }
                });
            }); }
        ]
    },
    fields: [
        {
            name: 'session',
            type: 'relationship',
            relationTo: 'chat-sessions',
            required: false,
            validate: function (value, _a) {
                var data = _a.data;
                if (!value && !(data === null || data === void 0 ? void 0 : data.internalChat)) {
                    return 'Either session or internalChat is required';
                }
                return true;
            }
        },
        {
            name: 'internalChat',
            type: 'relationship',
            relationTo: 'internal-chats',
            required: false,
        },
        { name: 'senderType', type: 'select', options: ['user', 'bot', 'agent', 'system'], required: true },
        { name: 'senderName', type: 'text' }, // "AI Assistant", "Dr. Thao", "Guest"
        { name: 'content', type: 'textarea', required: true },
        { name: 'attachments', type: 'upload', relationTo: 'media', hasMany: true },
        { name: 'isInternal', type: 'checkbox', defaultValue: false }, // For Whisper Mode
        { name: 'readAt', type: 'date' }
    ]
};
exports.default = ChatMessages;
