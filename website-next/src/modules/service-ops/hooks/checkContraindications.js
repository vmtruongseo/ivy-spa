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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkContraindications = void 0;
var payload_1 = require("payload");
var checkContraindications = function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var customerId, phone, found, e_1, serviceIds, bookingId, booking, customerGroup, found, bookingServices, s, e_2, customer, patientConditions, _loop_1, _i, serviceIds_1, serviceId, error_1;
    var _c, _d, _e;
    var data = _b.data, req = _b.req, operation = _b.operation;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                // Only run on create or update
                if (operation !== 'create' && operation !== 'update')
                    return [2 /*return*/, data];
                if (!data.customer) return [3 /*break*/, 6];
                if (!(typeof data.customer === 'string')) return [3 /*break*/, 1];
                customerId = data.customer;
                return [3 /*break*/, 6];
            case 1:
                if (!(typeof data.customer === 'object')) return [3 /*break*/, 6];
                if (!('id' in data.customer)) return [3 /*break*/, 2];
                customerId = data.customer.id;
                return [3 /*break*/, 6];
            case 2:
                if (!('phone' in data.customer)) return [3 /*break*/, 6];
                phone = data.customer.phone;
                if (!phone) return [3 /*break*/, 6];
                _f.label = 3;
            case 3:
                _f.trys.push([3, 5, , 6]);
                return [4 /*yield*/, req.payload.find({
                        collection: 'customers',
                        where: { phone: { equals: phone } },
                        limit: 1,
                    })];
            case 4:
                found = _f.sent();
                if (found.docs.length > 0) {
                    customerId = found.docs[0].id;
                }
                return [3 /*break*/, 6];
            case 5:
                e_1 = _f.sent();
                return [3 /*break*/, 6];
            case 6:
                serviceIds = [];
                // 1. Check direct service field (if exists and is array or single)
                if (data.service) {
                    if (Array.isArray(data.service)) {
                        serviceIds = data.service.map(function (s) { return typeof s === 'object' ? s.id : s; });
                    }
                    else {
                        serviceIds = [typeof data.service === 'object' ? data.service.id : data.service];
                    }
                }
                if (!(serviceIds.length === 0 && data.booking)) return [3 /*break*/, 13];
                bookingId = typeof data.booking === 'object' ? data.booking.id : data.booking;
                _f.label = 7;
            case 7:
                _f.trys.push([7, 12, , 13]);
                return [4 /*yield*/, req.payload.findByID({
                        collection: 'bookings',
                        id: bookingId,
                    })];
            case 8:
                booking = _f.sent();
                if (!booking) return [3 /*break*/, 11];
                if (!(!customerId && booking.customer)) return [3 /*break*/, 10];
                customerGroup = booking.customer;
                if (!customerGroup.phone) return [3 /*break*/, 10];
                return [4 /*yield*/, req.payload.find({
                        collection: 'customers',
                        where: { phone: { equals: customerGroup.phone } },
                        limit: 1,
                    })];
            case 9:
                found = _f.sent();
                if (found.docs.length > 0) {
                    customerId = found.docs[0].id;
                }
                _f.label = 10;
            case 10:
                if (booking.service) {
                    if (Array.isArray(booking.service)) {
                        bookingServices = booking.service.map(function (s) { return typeof s === 'object' ? s.id : s; });
                        serviceIds = __spreadArray(__spreadArray([], serviceIds, true), bookingServices, true);
                    }
                    else {
                        s = booking.service;
                        serviceIds.push(typeof s === 'object' ? s.id : s);
                    }
                }
                _f.label = 11;
            case 11: return [3 /*break*/, 13];
            case 12:
                e_2 = _f.sent();
                return [3 /*break*/, 13];
            case 13:
                // Filter out undefined/null IDs
                serviceIds = serviceIds.filter(Boolean);
                if (!customerId || serviceIds.length === 0)
                    return [2 /*return*/, data];
                _f.label = 14;
            case 14:
                _f.trys.push([14, 20, , 21]);
                return [4 /*yield*/, req.payload.findByID({
                        collection: 'customers',
                        id: customerId,
                    })];
            case 15:
                customer = _f.sent();
                patientConditions = ((_c = customer.medicalHistory) === null || _c === void 0 ? void 0 : _c.contraindications) || [];
                if (!patientConditions.length)
                    return [2 /*return*/, data];
                _loop_1 = function (serviceId) {
                    var service, serviceContraindications, conditionsArray, contraindicationsArray, conflicts, conflictNames, serviceName;
                    return __generator(this, function (_g) {
                        switch (_g.label) {
                            case 0: return [4 /*yield*/, req.payload.findByID({
                                    collection: 'services',
                                    id: serviceId,
                                })];
                            case 1:
                                service = _g.sent();
                                serviceContraindications = service.contraindications || [];
                                if (!serviceContraindications.length)
                                    return [2 /*return*/, "continue"];
                                conditionsArray = Array.isArray(patientConditions) ? patientConditions : [patientConditions];
                                contraindicationsArray = Array.isArray(serviceContraindications) ? serviceContraindications : [serviceContraindications];
                                conflicts = conditionsArray.filter(function (c) { return contraindicationsArray.includes(c); });
                                if (conflicts.length > 0) {
                                    conflictNames = conflicts.map(function (c) { return c.replace('_', ' ').toUpperCase(); }).join(', ');
                                    serviceName = ((_d = service.name) === null || _d === void 0 ? void 0 : _d.en) || ((_e = service.name) === null || _e === void 0 ? void 0 : _e.vi) || 'Service';
                                    throw new payload_1.APIError("\u26D4 SAFETY ALERT: Service \"".concat(serviceName, "\" is CONTRAINDICATED for this patient due to: ").concat(conflictNames, ". Proceeding could be dangerous."), 400);
                                }
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, serviceIds_1 = serviceIds;
                _f.label = 16;
            case 16:
                if (!(_i < serviceIds_1.length)) return [3 /*break*/, 19];
                serviceId = serviceIds_1[_i];
                return [5 /*yield**/, _loop_1(serviceId)];
            case 17:
                _f.sent();
                _f.label = 18;
            case 18:
                _i++;
                return [3 /*break*/, 16];
            case 19: return [3 /*break*/, 21];
            case 20:
                error_1 = _f.sent();
                if (error_1 instanceof payload_1.APIError)
                    throw error_1;
                console.error('Error checking contraindications:', error_1);
                return [3 /*break*/, 21];
            case 21: return [2 /*return*/, data];
        }
    });
}); };
exports.checkContraindications = checkContraindications;
