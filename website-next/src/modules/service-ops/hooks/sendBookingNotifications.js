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
exports.sendBookingNotifications = void 0;
var sendBookingNotifications = function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var payload, title, body, userId, staffId, staffDoc, users, staffUser, error_1;
    var _c, _d, _e;
    var doc = _b.doc, req = _b.req, previousDoc = _b.previousDoc, operation = _b.operation;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                payload = req.payload;
                _f.label = 1;
            case 1:
                _f.trys.push([1, 10, , 11]);
                if (!(operation === 'create')) return [3 /*break*/, 3];
                return [4 /*yield*/, payload.create({
                        collection: 'notifications',
                        data: {
                            title: 'New Booking Received 📅',
                            body: "New booking from ".concat(((_c = doc.customer) === null || _c === void 0 ? void 0 : _c.name) || 'Guest', " for ").concat(new Date(doc.startTime).toLocaleString()),
                            type: 'transactional',
                            targetType: 'role',
                            targetRoles: ['manager', 'receptionist'],
                            status: 'sent',
                            sentAt: new Date().toISOString(),
                        },
                    })];
            case 2:
                _f.sent();
                _f.label = 3;
            case 3:
                if (!(operation === 'update')) return [3 /*break*/, 9];
                if (!(doc.status !== previousDoc.status && ((_d = doc.customer) === null || _d === void 0 ? void 0 : _d.user))) return [3 /*break*/, 5];
                title = 'Booking Update';
                body = "Your booking status has been updated to: ".concat(doc.status);
                if (doc.status === 'confirmed') {
                    title = 'Booking Confirmed! ✅';
                    body = "Your appointment for ".concat(new Date(doc.startTime).toLocaleString(), " is confirmed. See you soon!");
                }
                else if (doc.status === 'cancelled') {
                    title = 'Booking Cancelled ❌';
                    body = "Your appointment for ".concat(new Date(doc.startTime).toLocaleString(), " has been cancelled.");
                }
                else if (doc.status === 'completed') {
                    title = 'Thank You! ✨';
                    body = "Thank you for visiting IVY Spa. We hope you enjoyed your treatment!";
                }
                if (!['confirmed', 'cancelled', 'completed'].includes(doc.status)) return [3 /*break*/, 5];
                userId = typeof doc.customer.user === 'object' ? doc.customer.user.id : doc.customer.user;
                return [4 /*yield*/, payload.create({
                        collection: 'notifications',
                        data: {
                            title: title,
                            body: body,
                            type: 'transactional',
                            targetType: 'user',
                            targetUsers: [userId],
                            status: 'sent',
                            sentAt: new Date().toISOString(),
                        },
                    })];
            case 4:
                _f.sent();
                _f.label = 5;
            case 5:
                if (!(doc.staff && doc.staff !== previousDoc.staff)) return [3 /*break*/, 9];
                staffId = typeof doc.staff === 'object' ? doc.staff.id : doc.staff;
                return [4 /*yield*/, payload.findByID({
                        collection: 'staff',
                        id: staffId,
                    })];
            case 6:
                staffDoc = _f.sent();
                if (!(staffDoc && staffDoc.email)) return [3 /*break*/, 9];
                return [4 /*yield*/, payload.find({
                        collection: 'users',
                        where: {
                            email: {
                                equals: staffDoc.email,
                            },
                        },
                    })];
            case 7:
                users = _f.sent();
                if (!(users.docs.length > 0)) return [3 /*break*/, 9];
                staffUser = users.docs[0];
                return [4 /*yield*/, payload.create({
                        collection: 'notifications',
                        data: {
                            title: 'New Assignment 📅',
                            body: "You have been assigned to a booking for ".concat((_e = doc.customer) === null || _e === void 0 ? void 0 : _e.name, " at ").concat(new Date(doc.startTime).toLocaleString()),
                            type: 'system',
                            targetType: 'user',
                            targetUsers: [staffUser.id],
                            status: 'sent',
                            sentAt: new Date().toISOString(),
                        },
                    })];
            case 8:
                _f.sent();
                _f.label = 9;
            case 9: return [3 /*break*/, 11];
            case 10:
                error_1 = _f.sent();
                payload.logger.error({ err: error_1 }, 'Failed to send booking notifications');
                return [3 /*break*/, 11];
            case 11: return [2 /*return*/];
        }
    });
}); };
exports.sendBookingNotifications = sendBookingNotifications;
