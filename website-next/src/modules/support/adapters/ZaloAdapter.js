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
exports.ZaloAdapter = void 0;
var ZaloAdapter = /** @class */ (function () {
    function ZaloAdapter() {
        this.oaSecret = process.env.ZALO_OA_SECRET || '';
        this.oaAccessToken = process.env.ZALO_OA_ACCESS_TOKEN || '';
    }
    ZaloAdapter.prototype.validateRequest = function (req) {
        // Zalo Webhook Signature Validation
        // Header: X-Zalo-Signature
        // Algorithm: SHA256(appId + body + timestamp + secretKey) - This varies, checking standard HMAC
        // For Zalo OA, it's often just checking if the message comes from Zalo (IP whitelist) or a specific token.
        // However, the official documentation suggests calculating the MAC.
        // Since we might not have the raw body easily in Next.js Request without consuming it,
        // and we need to consume it for normalizePayload, we might need to clone it.
        // For now, we will check if the secret is present.
        if (!this.oaSecret) {
            console.warn('Zalo OA Secret is not configured. Skipping validation.');
            return true;
        }
        // TODO: Implement exact signature verification once Zalo docs are confirmed.
        // const signature = req.headers.get('X-Zalo-Signature')
        // if (!signature) return false
        return true;
    };
    ZaloAdapter.prototype.normalizePayload = function (req) {
        return __awaiter(this, void 0, void 0, function () {
            var body, eventName, senderId, message, content, attachments;
            var _a, _b, _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0: return [4 /*yield*/, req.json()
                        // Zalo Webhook structure
                        // { 
                        //   event_name: "user_send_text" | "user_send_image" | ..., 
                        //   sender: { id: "..." }, 
                        //   message: { text: "...", attachments: [...] },
                        //   timestamp: ...
                        // }
                    ];
                    case 1:
                        body = _f.sent();
                        eventName = body.event_name;
                        senderId = (_a = body.sender) === null || _a === void 0 ? void 0 : _a.id;
                        message = body.message;
                        content = '';
                        attachments = [];
                        if (eventName === 'user_send_text') {
                            content = message.text;
                        }
                        else if (eventName === 'user_send_image') {
                            content = '[Image]';
                            attachments = ((_b = message.attachments) === null || _b === void 0 ? void 0 : _b.map(function (att) {
                                var _a;
                                return ({
                                    type: 'image',
                                    url: ((_a = att.payload) === null || _a === void 0 ? void 0 : _a.url) || att.url
                                });
                            })) || [];
                        }
                        else if (eventName === 'user_send_sticker') {
                            content = '[Sticker]';
                            attachments = [{ type: 'image', url: (_e = (_d = (_c = message.attachments) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d.payload) === null || _e === void 0 ? void 0 : _e.url }];
                        }
                        else {
                            content = "[".concat(eventName, "]");
                        }
                        return [2 /*return*/, {
                                content: content || '[No Content]',
                                senderId: senderId,
                                senderName: 'Zalo User', // In a real app, we would fetch the user profile from Zalo API using senderId
                                attachments: attachments
                            }];
                }
            });
        });
    };
    ZaloAdapter.prototype.sendMessage = function (session, content) {
        return __awaiter(this, void 0, void 0, function () {
            var response, data, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!this.oaAccessToken) {
                            console.error('Zalo OA Access Token is missing');
                            return [2 /*return*/];
                        }
                        if (!session.externalId) {
                            console.error('Session missing externalId (Zalo User ID)');
                            return [2 /*return*/];
                        }
                        // Call Zalo OA API to send message
                        // POST https://openapi.zalo.me/v2.0/oa/message
                        console.log("[ZaloAdapter] Sending message to ".concat(session.externalId, ": ").concat(content));
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, fetch('https://openapi.zalo.me/v2.0/oa/message', {
                                method: 'POST',
                                headers: {
                                    'access_token': this.oaAccessToken,
                                    'Content-Type': 'application/json'
                                },
                                body: JSON.stringify({
                                    recipient: {
                                        user_id: session.externalId
                                    },
                                    message: {
                                        text: content
                                    }
                                })
                            })];
                    case 2:
                        response = _a.sent();
                        return [4 /*yield*/, response.json()];
                    case 3:
                        data = _a.sent();
                        if (data.error !== 0) {
                            console.error('Zalo API Error:', data);
                            throw new Error("Zalo API Error: ".concat(data.message));
                        }
                        return [3 /*break*/, 5];
                    case 4:
                        error_1 = _a.sent();
                        console.error('Failed to send Zalo message:', error_1);
                        throw error_1;
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    return ZaloAdapter;
}());
exports.ZaloAdapter = ZaloAdapter;
