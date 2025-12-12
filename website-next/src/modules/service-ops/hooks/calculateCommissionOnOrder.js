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
exports.calculateCommissionOnOrder = void 0;
var calculateCommissionOnOrder = function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var payload, settings, _loop_1, i, error_1;
    var _c, _d, _e;
    var doc = _b.doc, previousDoc = _b.previousDoc, req = _b.req, operation = _b.operation;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                if (!(operation === 'update' && doc.status === 'completed' && previousDoc.status !== 'completed')) return [3 /*break*/, 8];
                payload = req.payload;
                if (!doc.items || doc.items.length === 0)
                    return [2 /*return*/];
                _f.label = 1;
            case 1:
                _f.trys.push([1, 7, , 8]);
                return [4 /*yield*/, payload.findGlobal({
                        slug: 'commission-settings',
                    })];
            case 2:
                settings = _f.sent();
                _loop_1 = function (i) {
                    var item, staff, rate, staffConfig, gradeSetting, saleValue, serviceId, service, commissionAmount;
                    return __generator(this, function (_g) {
                        switch (_g.label) {
                            case 0:
                                item = doc.items[i];
                                if (!item.staff)
                                    return [2 /*return*/, "continue"];
                                return [4 /*yield*/, payload.findByID({
                                        collection: 'staff',
                                        id: typeof item.staff === 'object' ? item.staff.id : item.staff,
                                    })];
                            case 1:
                                staff = _g.sent();
                                if (!staff)
                                    return [2 /*return*/, "continue"];
                                // Check Exclusions
                                // @ts-ignore
                                if ((_d = (_c = settings.exclusions) === null || _c === void 0 ? void 0 : _c.excludedRoles) === null || _d === void 0 ? void 0 : _d.includes(staff.role))
                                    return [2 /*return*/, "continue"];
                                rate = 0;
                                staffConfig = staff.commissionConfig || {};
                                // Priority 1: Grade-based Rate (if enabled)
                                // @ts-ignore
                                if (staffConfig.useGradeRate && staffConfig.grade) {
                                    gradeSetting = (_e = settings.gradeRates) === null || _e === void 0 ? void 0 : _e.find(function (g) { return g.grade === staffConfig.grade; });
                                    if (gradeSetting) {
                                        if (item.type === 'service' || item.type === 'package')
                                            rate = gradeSetting.serviceRate;
                                        else if (item.type === 'product')
                                            rate = gradeSetting.productRate;
                                    }
                                }
                                // Priority 2: Staff Specific Rate (if defined)
                                else if (staffConfig.serviceRate !== undefined && staffConfig.serviceRate !== null && (item.type === 'service' || item.type === 'package')) {
                                    rate = staffConfig.serviceRate;
                                }
                                else if (staffConfig.productRate !== undefined && staffConfig.productRate !== null && item.type === 'product') {
                                    rate = staffConfig.productRate;
                                }
                                // Priority 3: Global Default Rate
                                else {
                                    // @ts-ignore
                                    if (item.type === 'service' || item.type === 'package')
                                        rate = settings.defaultServiceRate || 0;
                                    // @ts-ignore
                                    else if (item.type === 'product')
                                        rate = settings.defaultProductRate || 0;
                                }
                                saleValue = item.price * item.quantity;
                                if (!(item.isRedemption && item.price === 0 && item.type === 'service')) return [3 /*break*/, 3];
                                serviceId = typeof item.service === 'object' ? item.service.id : item.service;
                                if (!serviceId) return [3 /*break*/, 3];
                                return [4 /*yield*/, payload.findByID({
                                        collection: 'services',
                                        id: serviceId,
                                    })];
                            case 2:
                                service = _g.sent();
                                if (service && service.price) {
                                    saleValue = service.price * item.quantity;
                                }
                                _g.label = 3;
                            case 3:
                                commissionAmount = (saleValue * rate) / 100;
                                if (!(commissionAmount > 0)) return [3 /*break*/, 5];
                                return [4 /*yield*/, payload.create({
                                        collection: 'commission-records',
                                        data: {
                                            staff: staff.id,
                                            order: doc.id,
                                            orderItemIndex: i,
                                            type: item.type,
                                            amount: commissionAmount,
                                            rateUsed: rate,
                                            saleValue: saleValue,
                                            status: 'pending',
                                        },
                                    })];
                            case 4:
                                _g.sent();
                                _g.label = 5;
                            case 5: return [2 /*return*/];
                        }
                    });
                };
                i = 0;
                _f.label = 3;
            case 3:
                if (!(i < doc.items.length)) return [3 /*break*/, 6];
                return [5 /*yield**/, _loop_1(i)];
            case 4:
                _f.sent();
                _f.label = 5;
            case 5:
                i++;
                return [3 /*break*/, 3];
            case 6: return [3 /*break*/, 8];
            case 7:
                error_1 = _f.sent();
                console.error('Error calculating commission:', error_1);
                return [3 /*break*/, 8];
            case 8: return [2 /*return*/];
        }
    });
}); };
exports.calculateCommissionOnOrder = calculateCommissionOnOrder;
