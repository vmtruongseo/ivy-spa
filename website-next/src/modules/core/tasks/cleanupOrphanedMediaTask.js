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
exports.cleanupOrphanedMediaTask = void 0;
exports.cleanupOrphanedMediaTask = {
    slug: 'cleanup-orphaned-media', // Cast to any until types are generated
    handler: function (args) { return __awaiter(void 0, void 0, void 0, function () {
        var payload, allMedia, allMediaIds, usedMediaIds_1, addId_1, products, services, blogs, staff, orphanedIds, markedCount, _loop_1, _i, orphanedIds_1, id, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    payload = args.payload;
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, 12, , 13]);
                    return [4 /*yield*/, payload.find({
                            collection: 'media',
                            limit: 5000, // Adjust limit as needed
                            pagination: false,
                            depth: 0,
                        })];
                case 2:
                    allMedia = _a.sent();
                    allMediaIds = new Set(allMedia.docs.map(function (doc) { return doc.id; }));
                    usedMediaIds_1 = new Set();
                    addId_1 = function (id) {
                        if (!id)
                            return;
                        usedMediaIds_1.add(typeof id === 'object' ? id.id : id);
                    };
                    return [4 /*yield*/, payload.find({
                            collection: 'products',
                            limit: 5000,
                            pagination: false,
                            depth: 0,
                        })];
                case 3:
                    products = _a.sent();
                    products.docs.forEach(function (doc) {
                        addId_1(doc.image);
                        if (doc.images) {
                            doc.images.forEach(function (item) {
                                addId_1(item.image);
                            });
                        }
                    });
                    return [4 /*yield*/, payload.find({
                            collection: 'services',
                            limit: 5000,
                            pagination: false,
                            depth: 0,
                        })];
                case 4:
                    services = _a.sent();
                    services.docs.forEach(function (doc) {
                        addId_1(doc.image);
                    });
                    return [4 /*yield*/, payload.find({
                            collection: 'blogs',
                            limit: 5000,
                            pagination: false,
                            depth: 0,
                        })];
                case 5:
                    blogs = _a.sent();
                    blogs.docs.forEach(function (doc) {
                        addId_1(doc.image);
                    });
                    return [4 /*yield*/, payload.find({
                            collection: 'staff',
                            limit: 5000,
                            pagination: false,
                            depth: 0,
                        })];
                case 6:
                    staff = _a.sent();
                    staff.docs.forEach(function (doc) {
                        addId_1(doc.image);
                    });
                    orphanedIds = Array.from(allMediaIds).filter(function (id) { return !usedMediaIds_1.has(id); });
                    if (!(orphanedIds.length > 0)) return [3 /*break*/, 11];
                    markedCount = 0;
                    _loop_1 = function (id) {
                        var mediaDoc;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    mediaDoc = allMedia.docs.find(function (d) { return d.id === id; });
                                    if (!(mediaDoc && !mediaDoc.markedForDeletion)) return [3 /*break*/, 2];
                                    return [4 /*yield*/, payload.update({
                                            collection: 'media',
                                            id: id,
                                            data: {
                                                markedForDeletion: true,
                                                markedForDeletionAt: new Date().toISOString(),
                                            }
                                        })];
                                case 1:
                                    _b.sent();
                                    markedCount++;
                                    _b.label = 2;
                                case 2: return [2 /*return*/];
                            }
                        });
                    };
                    _i = 0, orphanedIds_1 = orphanedIds;
                    _a.label = 7;
                case 7:
                    if (!(_i < orphanedIds_1.length)) return [3 /*break*/, 10];
                    id = orphanedIds_1[_i];
                    return [5 /*yield**/, _loop_1(id)];
                case 8:
                    _a.sent();
                    _a.label = 9;
                case 9:
                    _i++;
                    return [3 /*break*/, 7];
                case 10: return [2 /*return*/, {
                        output: {
                            message: "Scan complete. Found ".concat(orphanedIds.length, " orphans. Marked ").concat(markedCount, " new items for deletion."),
                            orphanedCount: orphanedIds.length,
                            markedCount: markedCount,
                        }
                    }];
                case 11: return [2 /*return*/, {
                        output: {
                            message: 'Scan complete. No orphans found.',
                            orphanedCount: 0,
                        },
                    }];
                case 12:
                    error_1 = _a.sent();
                    throw new Error("Failed to cleanup orphaned media: ".concat(error_1.message));
                case 13: return [2 /*return*/];
            }
        });
    }); },
};
