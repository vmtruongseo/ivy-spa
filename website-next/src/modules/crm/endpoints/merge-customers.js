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
exports.mergeCustomersHandler = void 0;
var mergeCustomersHandler = function (req) { return __awaiter(void 0, void 0, void 0, function () {
    var payload, user, roles, allowedRoles, body, sourceId, targetId_1, sourceCustomer, targetCustomer, collectionsToUpdate, results, _loop_1, _i, collectionsToUpdate_1, slug, updateData, error_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                payload = req.payload, user = req.user;
                if (!user) {
                    return [2 /*return*/, Response.json({ error: 'Unauthorized' }, { status: 401 })];
                }
                roles = user.roles || [];
                allowedRoles = ['super-admin', 'admin', 'branch-manager'];
                if (!roles.some(function (r) { return allowedRoles.includes(r); })) {
                    return [2 /*return*/, Response.json({ error: 'Forbidden' }, { status: 403 })];
                }
                _a.label = 1;
            case 1:
                _a.trys.push([1, 12, , 13]);
                if (!req.json) {
                    return [2 /*return*/, Response.json({ error: 'Invalid request body' }, { status: 400 })];
                }
                return [4 /*yield*/, req.json()];
            case 2:
                body = _a.sent();
                sourceId = body.sourceId, targetId_1 = body.targetId;
                if (!sourceId || !targetId_1) {
                    return [2 /*return*/, Response.json({ error: 'Missing sourceId or targetId' }, { status: 400 })];
                }
                if (sourceId === targetId_1) {
                    return [2 /*return*/, Response.json({ error: 'Source and Target cannot be the same' }, { status: 400 })];
                }
                return [4 /*yield*/, payload.findByID({
                        collection: 'customers',
                        id: sourceId,
                    })];
            case 3:
                sourceCustomer = _a.sent();
                return [4 /*yield*/, payload.findByID({
                        collection: 'customers',
                        id: targetId_1,
                    })];
            case 4:
                targetCustomer = _a.sent();
                if (!sourceCustomer || !targetCustomer) {
                    return [2 /*return*/, Response.json({ error: 'Customer not found' }, { status: 404 })];
                }
                collectionsToUpdate = [
                    'bookings',
                    'orders',
                    'beauty-journeys',
                    'reviews',
                    'signed-consents',
                    'treatment-records',
                    'treatment-courses'
                ];
                results = {};
                _loop_1 = function (slug) {
                    var records, updatePromises, err_1;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                _b.trys.push([0, 5, , 6]);
                                return [4 /*yield*/, payload.find({
                                        collection: slug,
                                        where: {
                                            customer: {
                                                equals: sourceId
                                            }
                                        },
                                        limit: 1000, // Process in batches if needed, but 1000 is reasonable for duplicates
                                    })];
                            case 1:
                                records = _b.sent();
                                if (!(records.totalDocs > 0)) return [3 /*break*/, 3];
                                updatePromises = records.docs.map(function (doc) {
                                    return payload.update({
                                        collection: slug,
                                        id: doc.id,
                                        data: {
                                            customer: targetId_1
                                        }
                                    });
                                });
                                return [4 /*yield*/, Promise.all(updatePromises)];
                            case 2:
                                _b.sent();
                                results[slug] = records.totalDocs;
                                return [3 /*break*/, 4];
                            case 3:
                                results[slug] = 0;
                                _b.label = 4;
                            case 4: return [3 /*break*/, 6];
                            case 5:
                                err_1 = _b.sent();
                                console.warn("Failed to update collection ".concat(slug, ":"), err_1);
                                return [3 /*break*/, 6];
                            case 6: return [2 /*return*/];
                        }
                    });
                };
                _i = 0, collectionsToUpdate_1 = collectionsToUpdate;
                _a.label = 5;
            case 5:
                if (!(_i < collectionsToUpdate_1.length)) return [3 /*break*/, 8];
                slug = collectionsToUpdate_1[_i];
                return [5 /*yield**/, _loop_1(slug)];
            case 6:
                _a.sent();
                _a.label = 7;
            case 7:
                _i++;
                return [3 /*break*/, 5];
            case 8:
                updateData = {};
                if (!targetCustomer.email && sourceCustomer.email)
                    updateData.email = sourceCustomer.email;
                if (!targetCustomer.dob && sourceCustomer.dob)
                    updateData.dob = sourceCustomer.dob;
                if (!targetCustomer.address && sourceCustomer.address)
                    updateData.address = sourceCustomer.address;
                if (!targetCustomer.gender && sourceCustomer.gender)
                    updateData.gender = sourceCustomer.gender;
                // Merge notes
                if (sourceCustomer.notes) {
                    updateData.notes = (targetCustomer.notes || '') + '\n\n[Merged from duplicate]: ' + sourceCustomer.notes;
                }
                // Merge Loyalty Points
                if (sourceCustomer.loyaltyPoints) {
                    updateData.loyaltyPoints = (targetCustomer.loyaltyPoints || 0) + sourceCustomer.loyaltyPoints;
                }
                if (!(Object.keys(updateData).length > 0)) return [3 /*break*/, 10];
                return [4 /*yield*/, payload.update({
                        collection: 'customers',
                        id: targetId_1,
                        data: updateData
                    })];
            case 9:
                _a.sent();
                _a.label = 10;
            case 10: 
            // 4. Delete Source Customer
            return [4 /*yield*/, payload.delete({
                    collection: 'customers',
                    id: sourceId
                })];
            case 11:
                // 4. Delete Source Customer
                _a.sent();
                return [2 /*return*/, Response.json({
                        success: true,
                        message: 'Customers merged successfully',
                        reassigned: results,
                        mergedFields: Object.keys(updateData)
                    })];
            case 12:
                error_1 = _a.sent();
                console.error('Merge error:', error_1);
                return [2 /*return*/, Response.json({ error: error_1.message }, { status: 500 })];
            case 13: return [2 /*return*/];
        }
    });
}); };
exports.mergeCustomersHandler = mergeCustomersHandler;
