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
exports.WhatsAppAdapter = void 0;
var WhatsAppAdapter = /** @class */ (function () {
    function WhatsAppAdapter() {
        this.apiToken = process.env.WHATSAPP_API_TOKEN || '';
        this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID || '';
    }
    WhatsAppAdapter.prototype.validateRequest = function (req) {
        // TODO: Implement WhatsApp signature validation (X-Hub-Signature-256)
        return true;
    };
    WhatsAppAdapter.prototype.normalizePayload = function (req) {
        return __awaiter(this, void 0, void 0, function () {
            var body, change, message, contact;
            var _a, _b, _c, _d, _e, _f, _g, _h;
            return __generator(this, function (_j) {
                switch (_j.label) {
                    case 0: return [4 /*yield*/, req.json()
                        // WhatsApp Cloud API Webhook structure
                        // entry: [{ changes: [{ value: { messages: [{ from: "...", text: { body: "..." } }] } }] }]
                    ];
                    case 1:
                        body = _j.sent();
                        change = (_d = (_c = (_b = (_a = body.entry) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.changes) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d.value;
                        message = (_e = change === null || change === void 0 ? void 0 : change.messages) === null || _e === void 0 ? void 0 : _e[0];
                        contact = (_f = change === null || change === void 0 ? void 0 : change.contacts) === null || _f === void 0 ? void 0 : _f[0];
                        if (!message) {
                            throw new Error('Invalid WhatsApp payload');
                        }
                        return [2 /*return*/, {
                                content: ((_g = message.text) === null || _g === void 0 ? void 0 : _g.body) || '[Non-text message]',
                                senderId: message.from, // Phone number
                                senderName: ((_h = contact === null || contact === void 0 ? void 0 : contact.profile) === null || _h === void 0 ? void 0 : _h.name) || 'WhatsApp User',
                                attachments: [] // TODO: Handle media
                            }];
                }
            });
        });
    };
    WhatsAppAdapter.prototype.sendMessage = function (session, content) {
        return __awaiter(this, void 0, void 0, function () {
            var response, data, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!this.apiToken || !this.phoneNumberId) {
                            console.error('WhatsApp API credentials missing');
                            return [2 /*return*/];
                        }
                        if (!session.externalId) {
                            console.error('Session missing externalId (Phone Number)');
                            return [2 /*return*/];
                        }
                        console.log("[WhatsAppAdapter] Sending message to ".concat(session.externalId, ": ").concat(content));
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, fetch("https://graph.facebook.com/v18.0/".concat(this.phoneNumberId, "/messages"), {
                                method: 'POST',
                                headers: {
                                    'Authorization': "Bearer ".concat(this.apiToken),
                                    'Content-Type': 'application/json'
                                },
                                body: JSON.stringify({
                                    messaging_product: 'whatsapp',
                                    to: session.externalId,
                                    type: 'text',
                                    text: { body: content }
                                })
                            })];
                    case 2:
                        response = _a.sent();
                        return [4 /*yield*/, response.json()];
                    case 3:
                        data = _a.sent();
                        if (data.error) {
                            console.error('WhatsApp API Error:', data.error);
                            throw new Error("WhatsApp API Error: ".concat(data.error.message));
                        }
                        return [3 /*break*/, 5];
                    case 4:
                        error_1 = _a.sent();
                        console.error('Failed to send WhatsApp message:', error_1);
                        throw error_1;
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    return WhatsAppAdapter;
}());
exports.WhatsAppAdapter = WhatsAppAdapter;
