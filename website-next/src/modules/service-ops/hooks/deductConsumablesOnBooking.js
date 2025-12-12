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
exports.deductConsumablesOnBooking = void 0;
var deductConsumablesOnBooking = function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var locationId, _i, _c, serviceRef, serviceId, service, _d, _e, consumable, inventoryItemId, quantityToDeduct, stockLevels, stockLevel, newQuantity, error_1;
    var doc = _b.doc, previousDoc = _b.previousDoc, req = _b.req, operation = _b.operation;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                if (!(doc.status === 'completed' && (operation === 'create' || (previousDoc === null || previousDoc === void 0 ? void 0 : previousDoc.status) !== 'completed'))) return [3 /*break*/, 13];
                if (!doc.service || !Array.isArray(doc.service))
                    return [2 /*return*/, doc];
                if (!doc.location) {
                    req.payload.logger.warn("Booking ".concat(doc.id, " completed without location. Cannot deduct consumables."));
                    return [2 /*return*/, doc];
                }
                locationId = typeof doc.location === 'object' ? doc.location.id : doc.location;
                _i = 0, _c = doc.service;
                _f.label = 1;
            case 1:
                if (!(_i < _c.length)) return [3 /*break*/, 13];
                serviceRef = _c[_i];
                _f.label = 2;
            case 2:
                _f.trys.push([2, 11, , 12]);
                serviceId = typeof serviceRef === 'object' ? serviceRef.id : serviceRef;
                return [4 /*yield*/, req.payload.findByID({
                        collection: 'services',
                        id: serviceId,
                    })];
            case 3:
                service = _f.sent();
                if (!(service.consumables && Array.isArray(service.consumables))) return [3 /*break*/, 10];
                _d = 0, _e = service.consumables;
                _f.label = 4;
            case 4:
                if (!(_d < _e.length)) return [3 /*break*/, 10];
                consumable = _e[_d];
                inventoryItemId = typeof consumable.item === 'object' ? consumable.item.id : consumable.item;
                quantityToDeduct = consumable.quantity || 0;
                if (!(quantityToDeduct > 0)) return [3 /*break*/, 9];
                return [4 /*yield*/, req.payload.find({
                        collection: 'stock-levels',
                        where: {
                            and: [
                                { location: { equals: locationId } },
                                { item: { equals: inventoryItemId } }
                            ]
                        },
                        limit: 1,
                    })];
            case 5:
                stockLevels = (_f.sent()).docs;
                if (!(stockLevels.length > 0)) return [3 /*break*/, 7];
                stockLevel = stockLevels[0];
                newQuantity = (stockLevel.quantity || 0) - quantityToDeduct;
                return [4 /*yield*/, req.payload.update({
                        collection: 'stock-levels',
                        id: stockLevel.id,
                        data: { quantity: newQuantity },
                    })];
            case 6:
                _f.sent();
                return [3 /*break*/, 9];
            case 7: return [4 /*yield*/, req.payload.create({
                    collection: 'stock-levels',
                    data: {
                        location: locationId,
                        item: inventoryItemId,
                        quantity: -quantityToDeduct,
                    },
                })];
            case 8:
                _f.sent();
                _f.label = 9;
            case 9:
                _d++;
                return [3 /*break*/, 4];
            case 10: return [3 /*break*/, 12];
            case 11:
                error_1 = _f.sent();
                req.payload.logger.error("Error deducting consumables for booking service: ".concat(error_1));
                return [3 /*break*/, 12];
            case 12:
                _i++;
                return [3 /*break*/, 1];
            case 13: return [2 /*return*/, doc];
        }
    });
}); };
exports.deductConsumablesOnBooking = deductConsumablesOnBooking;
