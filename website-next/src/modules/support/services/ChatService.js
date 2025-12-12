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
exports.ChatService = void 0;
var payload_1 = require("payload");
var _payload_config_1 = require("@payload-config");
var ChannelFactory_1 = require("../adapters/ChannelFactory");
var ChatService = /** @class */ (function () {
    function ChatService() {
    }
    ChatService.handleIncomingMessage = function (source, message) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, sessions, session, finalContent, links, savedMessage, AIService, intent, RoutingService_1, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, payload_1.getPayload)({ config: _payload_config_1.default })
                        // 1. Find existing session
                    ];
                    case 1:
                        payload = _a.sent();
                        return [4 /*yield*/, payload.find({
                                collection: 'chat-sessions',
                                where: {
                                    and: [
                                        { source: { equals: source } },
                                        { externalId: { equals: message.senderId } },
                                        { status: { not_equals: 'closed' } }
                                    ]
                                },
                                limit: 1
                            })];
                    case 2:
                        sessions = _a.sent();
                        session = sessions.docs[0];
                        if (!!session) return [3 /*break*/, 4];
                        return [4 /*yield*/, payload.create({
                                collection: 'chat-sessions',
                                data: {
                                    source: source,
                                    externalId: message.senderId,
                                    status: 'active_ai', // Default to AI
                                    metadata: {
                                        senderName: message.senderName
                                    }
                                }
                            })];
                    case 3:
                        session = _a.sent();
                        _a.label = 4;
                    case 4:
                        finalContent = message.content;
                        if (message.attachments && message.attachments.length > 0) {
                            links = message.attachments.map(function (a) { return "[".concat(a.type.toUpperCase(), ": ").concat(a.url, "]"); }).join('\n');
                            finalContent += "\n\n".concat(links);
                        }
                        return [4 /*yield*/, payload.create({
                                collection: 'chat-messages',
                                data: {
                                    session: session.id,
                                    senderType: 'user',
                                    senderName: message.senderName || 'Guest',
                                    content: finalContent,
                                    readAt: null,
                                    isInternal: false
                                }
                            })
                            // 4. Trigger AI or Routing
                            // If session is active_ai, trigger AI response
                        ];
                    case 5:
                        savedMessage = _a.sent();
                        if (!(session.status === 'active_ai')) return [3 /*break*/, 17];
                        return [4 /*yield*/, Promise.resolve().then(function () { return require('./AIService'); })];
                    case 6:
                        AIService = (_a.sent()).AIService;
                        return [4 /*yield*/, AIService.analyzeIntent(message.content)];
                    case 7:
                        intent = _a.sent();
                        if (!(intent === 'handoff')) return [3 /*break*/, 15];
                        return [4 /*yield*/, Promise.resolve().then(function () { return require('./RoutingService'); })];
                    case 8:
                        RoutingService_1 = (_a.sent()).RoutingService;
                        return [4 /*yield*/, RoutingService_1.assignAgent(session.id)];
                    case 9:
                        result = _a.sent();
                        if (!result.assigned) return [3 /*break*/, 11];
                        return [4 /*yield*/, ChatService.sendOutboundMessage(session.id, "Hệ thống đang kết nối bạn với nhân viên tư vấn...", 'SYSTEM')];
                    case 10:
                        _a.sent();
                        return [3 /*break*/, 14];
                    case 11: return [4 /*yield*/, ChatService.sendOutboundMessage(session.id, "Hiện tại tất cả nhân viên đều bận. Vui lòng để lại lời nhắn, chúng tôi sẽ phản hồi sớm nhất.", 'SYSTEM')
                        // Revert to active_ai so AI can continue to chat/record messages
                    ];
                    case 12:
                        _a.sent();
                        // Revert to active_ai so AI can continue to chat/record messages
                        return [4 /*yield*/, payload.update({
                                collection: 'chat-sessions',
                                id: session.id,
                                data: { status: 'active_ai' }
                            })];
                    case 13:
                        // Revert to active_ai so AI can continue to chat/record messages
                        _a.sent();
                        _a.label = 14;
                    case 14: return [3 /*break*/, 17];
                    case 15: 
                    // Generate AI Response
                    return [4 /*yield*/, AIService.generateResponse(session, message.content)];
                    case 16:
                        // Generate AI Response
                        _a.sent();
                        _a.label = 17;
                    case 17: return [2 /*return*/, savedMessage];
                }
            });
        });
    };
    ChatService.sendOutboundMessage = function (sessionId, content, agentId) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, session, adapter, senderName, staff, e_1, savedMessage;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, payload_1.getPayload)({ config: _payload_config_1.default })
                        // 1. Get Session
                    ];
                    case 1:
                        payload = _a.sent();
                        return [4 /*yield*/, payload.findByID({
                                collection: 'chat-sessions',
                                id: sessionId
                            })];
                    case 2:
                        session = _a.sent();
                        if (!session)
                            throw new Error('Session not found');
                        adapter = ChannelFactory_1.ChannelFactory.getAdapter(session.source);
                        // 3. Send via Adapter
                        return [4 /*yield*/, adapter.sendMessage(session, content)
                            // 4. Save to DB
                        ];
                    case 3:
                        // 3. Send via Adapter
                        _a.sent();
                        senderName = 'Support Agent';
                        if (!(agentId === 'AI_AGENT')) return [3 /*break*/, 4];
                        senderName = 'IVY Assistant';
                        return [3 /*break*/, 9];
                    case 4:
                        if (!(agentId === 'SYSTEM')) return [3 /*break*/, 5];
                        senderName = 'System';
                        return [3 /*break*/, 9];
                    case 5:
                        if (!agentId) return [3 /*break*/, 9];
                        _a.label = 6;
                    case 6:
                        _a.trys.push([6, 8, , 9]);
                        return [4 /*yield*/, payload.findByID({
                                collection: 'staff',
                                id: agentId
                            })];
                    case 7:
                        staff = _a.sent();
                        if (staff) {
                            senderName = staff.name;
                        }
                        return [3 /*break*/, 9];
                    case 8:
                        e_1 = _a.sent();
                        return [3 /*break*/, 9];
                    case 9: return [4 /*yield*/, payload.create({
                            collection: 'chat-messages',
                            data: {
                                session: sessionId,
                                senderType: 'agent',
                                senderName: senderName,
                                content: content,
                                readAt: new Date().toISOString(),
                                isInternal: false
                            }
                        })];
                    case 10:
                        savedMessage = _a.sent();
                        return [2 /*return*/, savedMessage];
                }
            });
        });
    };
    return ChatService;
}());
exports.ChatService = ChatService;
