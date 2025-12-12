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
exports.deductStockOnOrder = void 0;
function deductProductStock(payload, locationId, productId, quantityToDeduct) {
    return __awaiter(this, void 0, void 0, function () {
        var product, stockLevels, stockLevel, newQuantity, threshold, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 7, , 8]);
                    return [4 /*yield*/, payload.findByID({
                            collection: 'products',
                            id: productId,
                        })];
                case 1:
                    product = _a.sent();
                    if (!product.manageStock) {
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, payload.find({
                            collection: 'stock-levels',
                            where: {
                                and: [
                                    { location: { equals: locationId } },
                                    { item: { equals: productId } }
                                ]
                            },
                            limit: 1,
                        })];
                case 2:
                    stockLevels = (_a.sent()).docs;
                    if (!(stockLevels.length > 0)) return [3 /*break*/, 4];
                    stockLevel = stockLevels[0];
                    newQuantity = (stockLevel.quantity || 0) - quantityToDeduct;
                    return [4 /*yield*/, payload.update({
                            collection: 'stock-levels',
                            id: stockLevel.id,
                            data: {
                                quantity: newQuantity,
                            },
                        })];
                case 3:
                    _a.sent();
                    threshold = product.lowStockThreshold || 0;
                    if (newQuantity < threshold) {
                        payload.logger.warn("Low stock alert for product ".concat(product.name, " at location ").concat(locationId));
                    }
                    return [3 /*break*/, 6];
                case 4: 
                // Create new StockLevel (negative stock?)
                return [4 /*yield*/, payload.create({
                        collection: 'stock-levels',
                        data: {
                            location: locationId,
                            item: productId,
                            quantity: -quantityToDeduct,
                            status: 'out-of-stock',
                        },
                    })];
                case 5:
                    // Create new StockLevel (negative stock?)
                    _a.sent();
                    _a.label = 6;
                case 6: return [3 /*break*/, 8];
                case 7:
                    error_1 = _a.sent();
                    payload.logger.error("Error deducting stock for product ".concat(productId, ": ").concat(error_1));
                    return [3 /*break*/, 8];
                case 8: return [2 /*return*/];
            }
        });
    });
}
var deductStockOnOrder = function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var locationId, _i, _c, item, productId, quantity, packageId, pkg, _d, _e, pkgItem, productId, countPerPackage, totalQuantity;
    var doc = _b.doc, previousDoc = _b.previousDoc, req = _b.req, operation = _b.operation;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                if (!(doc.status === 'completed' && (operation === 'create' || (previousDoc === null || previousDoc === void 0 ? void 0 : previousDoc.status) !== 'completed'))) return [3 /*break*/, 9];
                if (!doc.items || !Array.isArray(doc.items))
                    return [2 /*return*/, doc];
                if (!doc.location) {
                    req.payload.logger.warn("Order ".concat(doc.id, " completed without location. Cannot deduct stock."));
                    return [2 /*return*/, doc];
                }
                locationId = typeof doc.location === 'object' ? doc.location.id : doc.location;
                _i = 0, _c = doc.items;
                _f.label = 1;
            case 1:
                if (!(_i < _c.length)) return [3 /*break*/, 9];
                item = _c[_i];
                if (!(item.type === 'product' && item.product)) return [3 /*break*/, 3];
                productId = typeof item.product === 'object' ? item.product.id : item.product;
                quantity = item.quantity || 1;
                return [4 /*yield*/, deductProductStock(req.payload, locationId, productId, quantity)];
            case 2:
                _f.sent();
                _f.label = 3;
            case 3:
                if (!(item.type === 'package' && item.package)) return [3 /*break*/, 8];
                packageId = typeof item.package === 'object' ? item.package.id : item.package;
                return [4 /*yield*/, req.payload.findByID({ collection: 'packages', id: packageId })];
            case 4:
                pkg = _f.sent();
                if (!pkg.items) return [3 /*break*/, 8];
                _d = 0, _e = pkg.items;
                _f.label = 5;
            case 5:
                if (!(_d < _e.length)) return [3 /*break*/, 8];
                pkgItem = _e[_d];
                if (!(pkgItem.item && pkgItem.item.relationTo === 'products')) return [3 /*break*/, 7];
                productId = typeof pkgItem.item.value === 'object' ? pkgItem.item.value.id : pkgItem.item.value;
                countPerPackage = pkgItem.quantity || 1;
                totalQuantity = countPerPackage * (item.quantity || 1);
                return [4 /*yield*/, deductProductStock(req.payload, locationId, productId, totalQuantity)];
            case 6:
                _f.sent();
                _f.label = 7;
            case 7:
                _d++;
                return [3 /*break*/, 5];
            case 8:
                _i++;
                return [3 /*break*/, 1];
            case 9: return [2 /*return*/, doc];
        }
    });
}); };
exports.deductStockOnOrder = deductStockOnOrder;
