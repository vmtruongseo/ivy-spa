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
exports.sendOrderConfirmationTask = void 0;
var NotificationService_1 = require("../../core/services/NotificationService");
exports.sendOrderConfirmationTask = {
    slug: 'sendOrderConfirmation',
    inputSchema: [
        {
            name: 'orderId',
            type: 'text',
            required: true,
        },
    ],
    handler: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
        var orderId, order, email, customerName, userId, notificationService, pushError_1, settings, e_1, subject, itemsHtml, totalFormatted, html, error_1;
        var _c, _d, _e;
        var input = _b.input, req = _b.req;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0:
                    orderId = input.orderId;
                    _f.label = 1;
                case 1:
                    _f.trys.push([1, 12, , 13]);
                    return [4 /*yield*/, req.payload.findByID({
                            collection: 'orders',
                            id: orderId,
                            depth: 2, // Fetch related products/services
                        })];
                case 2:
                    order = _f.sent();
                    if (!order) {
                        return [2 /*return*/, { output: { sent: false, reason: 'Order not found' } }];
                    }
                    email = '';
                    customerName = 'Customer';
                    userId = '';
                    // Order uses customerInfo for both guest and registered users
                    if (order.customerInfo) {
                        email = order.customerInfo.email || '';
                        customerName = order.customerInfo.fullName || 'Customer';
                        if (order.customerInfo.user) {
                            userId = typeof order.customerInfo.user === 'object' ? order.customerInfo.user.id : order.customerInfo.user;
                        }
                    }
                    if (!userId) return [3 /*break*/, 6];
                    _f.label = 3;
                case 3:
                    _f.trys.push([3, 5, , 6]);
                    notificationService = new NotificationService_1.NotificationService(req.payload);
                    return [4 /*yield*/, notificationService.send('Order Confirmed! ✅', "Your order #".concat(order.id.slice(-6).toUpperCase(), " has been confirmed. Total: ").concat(new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total)), 'transactional', { userIds: [userId] }, { url: "/account/orders" })];
                case 4:
                    _f.sent();
                    return [3 /*break*/, 6];
                case 5:
                    pushError_1 = _f.sent();
                    req.payload.logger.error("Failed to send push notification for order ".concat(order.id, ": ").concat(pushError_1));
                    return [3 /*break*/, 6];
                case 6:
                    if (!email) {
                        return [2 /*return*/, { output: { sent: false, reason: 'Customer email not found' } }];
                    }
                    settings = void 0;
                    _f.label = 7;
                case 7:
                    _f.trys.push([7, 9, , 10]);
                    return [4 /*yield*/, req.payload.findGlobal({
                            slug: 'notification-settings',
                        })];
                case 8:
                    settings = _f.sent();
                    return [3 /*break*/, 10];
                case 9:
                    e_1 = _f.sent();
                    settings = { orderConfirmation: { enabled: true, subject: 'Order Confirmation - IVY Beauty & Spa' } };
                    return [3 /*break*/, 10];
                case 10:
                    if (((_c = settings === null || settings === void 0 ? void 0 : settings.orderConfirmation) === null || _c === void 0 ? void 0 : _c.enabled) === false) {
                        return [2 /*return*/, { output: { sent: false, reason: 'Order confirmation disabled in settings' } }];
                    }
                    subject = ((_d = settings === null || settings === void 0 ? void 0 : settings.orderConfirmation) === null || _d === void 0 ? void 0 : _d.subject) || 'Order Confirmation - IVY Beauty & Spa';
                    itemsHtml = (_e = order.items) === null || _e === void 0 ? void 0 : _e.map(function (item) {
                        var _a, _b, _c, _d;
                        var name = ((_a = item.product) === null || _a === void 0 ? void 0 : _a.name) || ((_c = (_b = item.service) === null || _b === void 0 ? void 0 : _b.name) === null || _c === void 0 ? void 0 : _c.vi) || ((_d = item.service) === null || _d === void 0 ? void 0 : _d.name) || 'Item';
                        var price = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price);
                        return "\n          <tr>\n            <td style=\"padding: 8px; border-bottom: 1px solid #eee;\">".concat(name, "</td>\n            <td style=\"padding: 8px; border-bottom: 1px solid #eee;\">x").concat(item.quantity, "</td>\n            <td style=\"padding: 8px; border-bottom: 1px solid #eee; text-align: right;\">").concat(price, "</td>\n          </tr>\n        ");
                    }).join('');
                    totalFormatted = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total);
                    html = "\n        <div style=\"font-family: sans-serif; max-width: 600px; margin: 0 auto;\">\n          <h1 style=\"color: #0ABAB5;\">Thank You for Your Order!</h1>\n          <p>Hi ".concat(customerName, ",</p>\n          <p>We have received your order <strong>#").concat(order.id.slice(-6).toUpperCase(), "</strong>.</p>\n          \n          <table style=\"width: 100%; border-collapse: collapse; margin: 20px 0;\">\n            <thead>\n              <tr style=\"background: #f9f9f9;\">\n                <th style=\"padding: 8px; text-align: left;\">Item</th>\n                <th style=\"padding: 8px; text-align: left;\">Qty</th>\n                <th style=\"padding: 8px; text-align: right;\">Price</th>\n              </tr>\n            </thead>\n            <tbody>\n              ").concat(itemsHtml, "\n            </tbody>\n            <tfoot>\n              <tr>\n                <td colspan=\"2\" style=\"padding: 8px; text-align: right; font-weight: bold;\">Total:</td>\n                <td style=\"padding: 8px; text-align: right; font-weight: bold; color: #0ABAB5;\">").concat(totalFormatted, "</td>\n              </tr>\n            </tfoot>\n          </table>\n\n          <p>You can track your order status <a href=\"").concat(process.env.NEXT_PUBLIC_SERVER_URL, "/track-order\">here</a>.</p>\n          \n          <p>Best regards,<br>IVY Beauty & Spa Team</p>\n        </div>\n      ");
                    // 5. Send Email
                    return [4 /*yield*/, req.payload.sendEmail({
                            to: email,
                            subject: subject,
                            html: html,
                        })];
                case 11:
                    // 5. Send Email
                    _f.sent();
                    return [2 /*return*/, { output: { sent: true, orderId: orderId } }];
                case 12:
                    error_1 = _f.sent();
                    throw new Error("Failed to send order confirmation: ".concat(error_1.message));
                case 13: return [2 /*return*/];
            }
        });
    }); },
};
