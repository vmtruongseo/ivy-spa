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
exports.sendLowStockEmailTask = void 0;
exports.sendLowStockEmailTask = {
    slug: 'sendLowStockEmail',
    inputSchema: [
        {
            name: 'productId',
            type: 'text',
            required: true,
        },
        {
            name: 'currentStock',
            type: 'number',
            required: true,
        },
    ],
    handler: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
        var _c, productId, currentStock, product, settings, e_1, recipient, subject, html, error_1;
        var _d, _e;
        var input = _b.input, req = _b.req;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0:
                    _c = input, productId = _c.productId, currentStock = _c.currentStock;
                    _f.label = 1;
                case 1:
                    _f.trys.push([1, 8, , 9]);
                    return [4 /*yield*/, req.payload.findByID({
                            collection: 'products',
                            id: productId,
                        })];
                case 2:
                    product = _f.sent();
                    if (!product) {
                        return [2 /*return*/, { output: { sent: false, reason: 'Product not found' } }];
                    }
                    settings = void 0;
                    _f.label = 3;
                case 3:
                    _f.trys.push([3, 5, , 6]);
                    return [4 /*yield*/, req.payload.findGlobal({
                            slug: 'notification-settings',
                        })];
                case 4:
                    settings = _f.sent();
                    return [3 /*break*/, 6];
                case 5:
                    e_1 = _f.sent();
                    settings = { adminAlerts: { lowStock: true } };
                    return [3 /*break*/, 6];
                case 6:
                    if (((_d = settings === null || settings === void 0 ? void 0 : settings.adminAlerts) === null || _d === void 0 ? void 0 : _d.lowStock) === false) {
                        return [2 /*return*/, { output: { sent: false, reason: 'Low stock alerts disabled' } }];
                    }
                    recipient = (_e = settings === null || settings === void 0 ? void 0 : settings.adminAlerts) === null || _e === void 0 ? void 0 : _e.alertEmail;
                    if (!recipient) {
                        return [2 /*return*/, { output: { sent: false, reason: 'No alert email configured' } }];
                    }
                    subject = "Low Stock Alert: ".concat(product.name);
                    html = "\n        <div style=\"font-family: sans-serif;\">\n          <h2 style=\"color: #d9534f;\">Low Stock Warning</h2>\n          <p>The stock for product <strong>".concat(product.name, "</strong> has fallen below the threshold.</p>\n          <ul>\n            <li><strong>Product:</strong> ").concat(product.name, "</li>\n            <li><strong>Current Stock:</strong> ").concat(currentStock, "</li>\n            <li><strong>Threshold:</strong> ").concat(product.lowStockThreshold || 'N/A', "</li>\n          </ul>\n          <p>Please restock soon.</p>\n          <p><a href=\"").concat(process.env.NEXT_PUBLIC_SERVER_URL, "/admin/collections/products/").concat(productId, "\">Manage Product</a></p>\n        </div>\n      ");
                    // 4. Send Email
                    return [4 /*yield*/, req.payload.sendEmail({
                            to: recipient,
                            subject: subject,
                            html: html,
                        })];
                case 7:
                    // 4. Send Email
                    _f.sent();
                    return [2 /*return*/, { output: { sent: true, productId: productId } }];
                case 8:
                    error_1 = _f.sent();
                    throw new Error("Failed to send low stock email: ".concat(error_1.message));
                case 9: return [2 /*return*/];
            }
        });
    }); },
};
