"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
exports.NotificationService = void 0;
var sendPushNotification_1 = require("../tasks/sendPushNotification");
var NotificationService = /** @class */ (function () {
    function NotificationService(payload) {
        this.payload = payload;
    }
    NotificationService.prototype.send = function (title, body, type, target, data) {
        return __awaiter(this, void 0, void 0, function () {
            var users, result, result, result, targetType, targetRoles, targetUsers, doc;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        users = [];
                        if (!target.broadcast) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.payload.find({
                                collection: 'users',
                                limit: 1000, // Batching needed for production
                            })];
                    case 1:
                        result = _a.sent();
                        users = result.docs;
                        return [3 /*break*/, 6];
                    case 2:
                        if (!(target.userIds && target.userIds.length > 0)) return [3 /*break*/, 4];
                        return [4 /*yield*/, this.payload.find({
                                collection: 'users',
                                where: {
                                    id: { in: target.userIds },
                                },
                            })];
                    case 3:
                        result = _a.sent();
                        users = result.docs;
                        return [3 /*break*/, 6];
                    case 4:
                        if (!(target.roles && target.roles.length > 0)) return [3 /*break*/, 6];
                        return [4 /*yield*/, this.payload.find({
                                collection: 'users',
                                where: {
                                    roles: { in: target.roles },
                                },
                            })];
                    case 5:
                        result = _a.sent();
                        users = result.docs;
                        _a.label = 6;
                    case 6:
                        targetType = 'broadcast';
                        targetRoles = undefined;
                        targetUsers = undefined;
                        if (target.userIds) {
                            targetType = 'user';
                            targetUsers = target.userIds;
                        }
                        else if (target.roles) {
                            targetType = 'role';
                            targetRoles = target.roles;
                        }
                        return [4 /*yield*/, this.payload.create({
                                collection: 'notifications',
                                data: {
                                    title: title,
                                    body: body,
                                    type: type,
                                    targetType: targetType,
                                    targetRoles: targetRoles,
                                    targetUsers: targetUsers,
                                    status: 'sent',
                                    sentAt: new Date().toISOString(),
                                },
                            })];
                    case 7:
                        doc = _a.sent();
                        return [2 /*return*/, { success: true, notificationId: doc.id }];
                }
            });
        });
    };
    NotificationService.prototype.dispatch = function (notification) {
        return __awaiter(this, void 0, void 0, function () {
            var title, body, type, targetType, targetRoles, targetUsers, data, id, users, result, userIds, result, result, successCount, failureCount, results, e_1;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        title = notification.title, body = notification.body, type = notification.type, targetType = notification.targetType, targetRoles = notification.targetRoles, targetUsers = notification.targetUsers, data = notification.data, id = notification.id;
                        users = [];
                        if (!(targetType === 'broadcast')) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.payload.find({
                                collection: 'users',
                                limit: 1000, // Batching needed for production
                            })];
                    case 1:
                        result = _a.sent();
                        users = result.docs;
                        return [3 /*break*/, 6];
                    case 2:
                        if (!(targetType === 'user' && targetUsers && targetUsers.length > 0)) return [3 /*break*/, 4];
                        userIds = targetUsers.map(function (u) { return typeof u === 'string' ? u : u.id; });
                        return [4 /*yield*/, this.payload.find({
                                collection: 'users',
                                where: {
                                    id: { in: userIds },
                                },
                            })];
                    case 3:
                        result = _a.sent();
                        users = result.docs;
                        return [3 /*break*/, 6];
                    case 4:
                        if (!(targetType === 'role' && targetRoles && targetRoles.length > 0)) return [3 /*break*/, 6];
                        return [4 /*yield*/, this.payload.find({
                                collection: 'users',
                                where: {
                                    roles: { in: targetRoles },
                                },
                            })];
                    case 5:
                        result = _a.sent();
                        users = result.docs;
                        _a.label = 6;
                    case 6:
                        successCount = 0;
                        failureCount = 0;
                        return [4 /*yield*/, Promise.all(users.map(function (user) { return __awaiter(_this, void 0, void 0, function () {
                                var pushResult, isSuccess;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, this.sendPushToUser(user.id, title, body, data, id)];
                                        case 1:
                                            pushResult = _a.sent();
                                            isSuccess = Array.isArray(pushResult) && pushResult.some(function (r) { return r.success; });
                                            if (isSuccess)
                                                successCount++;
                                            else
                                                failureCount++;
                                            return [2 /*return*/, { userId: user.id, push: pushResult }];
                                    }
                                });
                            }); }))];
                    case 7:
                        results = _a.sent();
                        _a.label = 8;
                    case 8:
                        _a.trys.push([8, 10, , 11]);
                        return [4 /*yield*/, this.payload.update({
                                collection: 'notifications',
                                id: id,
                                data: {
                                    deliveryStats: {
                                        total: users.length,
                                        success: successCount,
                                        failed: failureCount
                                    }
                                }
                            })];
                    case 9:
                        _a.sent();
                        return [3 /*break*/, 11];
                    case 10:
                        e_1 = _a.sent();
                        console.error('Failed to update delivery stats', e_1);
                        return [3 /*break*/, 11];
                    case 11: return [2 /*return*/, results];
                }
            });
        });
    };
    NotificationService.prototype.sendPushToUser = function (userId, title, body, data, notificationId) {
        return __awaiter(this, void 0, void 0, function () {
            var subscriptions, results, error_1;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, this.payload.find({
                                collection: 'push-subscriptions',
                                where: {
                                    user: { equals: userId },
                                    active: { equals: true }
                                }
                            })];
                    case 1:
                        subscriptions = _a.sent();
                        if (subscriptions.docs.length === 0) {
                            return [2 /*return*/, { success: false, error: 'No active subscriptions' }];
                        }
                        return [4 /*yield*/, Promise.all(subscriptions.docs.map(function (sub) { return __awaiter(_this, void 0, void 0, function () {
                                var lastSent, now, url, trackingUrl, payload, result, updateError_1;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            // Rate Limiting Check (1 minute per user/device)
                                            if (sub.lastSentAt) {
                                                lastSent = new Date(sub.lastSentAt).getTime();
                                                now = Date.now();
                                                if (now - lastSent < 60000) { // 1 minute limit
                                                    console.warn("Rate limit exceeded for subscription ".concat(sub.id));
                                                    return [2 /*return*/, { success: false, error: 'Rate limit exceeded' }];
                                                }
                                            }
                                            url = (data === null || data === void 0 ? void 0 : data.url) || '/';
                                            trackingUrl = notificationId
                                                ? "".concat(url).concat(url.includes('?') ? '&' : '?', "notification_id=").concat(notificationId)
                                                : url;
                                            payload = __assign({ title: title, body: body, icon: '/icon-192x192.png', badge: '/badge-72x72.png', url: trackingUrl }, data);
                                            return [4 /*yield*/, (0, sendPushNotification_1.sendPushNotification)({
                                                    endpoint: sub.endpoint,
                                                    keys: sub.keys
                                                }, payload)];
                                        case 1:
                                            result = _a.sent();
                                            if (!(result === null || result === void 0 ? void 0 : result.success)) return [3 /*break*/, 5];
                                            _a.label = 2;
                                        case 2:
                                            _a.trys.push([2, 4, , 5]);
                                            return [4 /*yield*/, this.payload.update({
                                                    collection: 'push-subscriptions',
                                                    id: sub.id,
                                                    data: {
                                                        lastSentAt: new Date().toISOString()
                                                    }
                                                })];
                                        case 3:
                                            _a.sent();
                                            return [3 /*break*/, 5];
                                        case 4:
                                            updateError_1 = _a.sent();
                                            console.error('Failed to update lastSentAt:', updateError_1);
                                            return [3 /*break*/, 5];
                                        case 5: return [2 /*return*/, result];
                                    }
                                });
                            }); }))];
                    case 2:
                        results = _a.sent();
                        return [2 /*return*/, results];
                    case 3:
                        error_1 = _a.sent();
                        console.error("Failed to send push to user ".concat(userId, ":"), error_1);
                        return [2 /*return*/, { success: false, error: error_1 }];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    return NotificationService;
}());
exports.NotificationService = NotificationService;
