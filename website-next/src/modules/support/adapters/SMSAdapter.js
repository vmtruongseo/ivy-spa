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
exports.SMSAdapter = void 0;
var SMSAdapter = /** @class */ (function () {
    function SMSAdapter() {
        this.accountSid = process.env.TWILIO_ACCOUNT_SID || '';
        this.authToken = process.env.TWILIO_AUTH_TOKEN || '';
        this.fromNumber = process.env.TWILIO_FROM_NUMBER || '';
    }
    SMSAdapter.prototype.validateRequest = function (req) {
        // TODO: Implement Twilio signature validation (X-Twilio-Signature)
        return true;
    };
    SMSAdapter.prototype.normalizePayload = function (req) {
        return __awaiter(this, void 0, void 0, function () {
            var formData, body, from;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, req.formData()];
                    case 1:
                        formData = _a.sent();
                        body = formData.get('Body');
                        from = formData.get('From');
                        if (!body || !from) {
                            throw new Error('Invalid Twilio payload');
                        }
                        return [2 /*return*/, {
                                content: body,
                                senderId: from, // Phone number
                                senderName: 'SMS User',
                                attachments: []
                            }];
                }
            });
        });
    };
    SMSAdapter.prototype.sendMessage = function (session, content) {
        return __awaiter(this, void 0, void 0, function () {
            var auth, params, response, data, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!this.accountSid || !this.authToken || !this.fromNumber) {
                            console.error('Twilio credentials missing');
                            return [2 /*return*/];
                        }
                        if (!session.externalId) {
                            console.error('Session missing externalId (Phone Number)');
                            return [2 /*return*/];
                        }
                        console.log("[SMSAdapter] Sending message to ".concat(session.externalId, ": ").concat(content));
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 5, , 6]);
                        auth = Buffer.from("".concat(this.accountSid, ":").concat(this.authToken)).toString('base64');
                        params = new URLSearchParams();
                        params.append('To', session.externalId);
                        params.append('From', this.fromNumber);
                        params.append('Body', content);
                        return [4 /*yield*/, fetch("https://api.twilio.com/2010-04-01/Accounts/".concat(this.accountSid, "/Messages.json"), {
                                method: 'POST',
                                headers: {
                                    'Authorization': "Basic ".concat(auth),
                                    'Content-Type': 'application/x-www-form-urlencoded'
                                },
                                body: params
                            })];
                    case 2:
                        response = _a.sent();
                        if (!!response.ok) return [3 /*break*/, 4];
                        return [4 /*yield*/, response.json()];
                    case 3:
                        data = _a.sent();
                        console.error('Twilio API Error:', data);
                        throw new Error("Twilio API Error: ".concat(data.message));
                    case 4: return [3 /*break*/, 6];
                    case 5:
                        error_1 = _a.sent();
                        console.error('Failed to send SMS:', error_1);
                        throw error_1;
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    return SMSAdapter;
}());
exports.SMSAdapter = SMSAdapter;
