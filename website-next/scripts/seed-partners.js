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
var payload_1 = require("payload");
var dotenv_1 = require("dotenv");
var path_1 = require("path");
var url_1 = require("url");
var __filename = (0, url_1.fileURLToPath)(import.meta.url);
var __dirname = path_1.default.dirname(__filename);
// Load .env from project root
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../.env') });
// Dynamic import to ensure env vars are loaded first
var config = (await Promise.resolve().then(function () { return require('../payload.config'); })).default;
var PARTNERS = [
    {
        name: "Cynosure",
        website: "https://www.cynosure.com/",
        description: "Leader in medical aesthetics technology.",
        order: 1
    },
    {
        name: "HydraFacial",
        website: "https://hydrafacial.com/",
        description: "The best skin of your life.",
        order: 2
    },
    {
        name: "Image Skincare",
        website: "https://imageskincare.com/",
        description: "Professional skincare products.",
        order: 3
    },
    {
        name: "Zo Skin Health",
        website: "https://zoskinhealth.com/",
        description: "Medical-grade skincare.",
        order: 4
    },
    {
        name: "InMode",
        website: "https://inmodemd.com/",
        description: "Innovative medical technologies.",
        order: 5
    },
    {
        name: "Candela",
        website: "https://candelamedical.com/",
        description: "Science. Results. Trust.",
        order: 6
    }
];
function seed() {
    return __awaiter(this, void 0, void 0, function () {
        var payload, logoId, PLACEHOLDER_URL, response, arrayBuffer, buffer, existingMedia, mediaDoc, error_1, media, _i, PARTNERS_1, partner, existing;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, (0, payload_1.getPayload)({ config: config })];
                case 1:
                    payload = _a.sent();
                    console.log('🌱 Starting Partners seed...');
                    PLACEHOLDER_URL = 'https://placehold.co/200x100.png';
                    _a.label = 2;
                case 2:
                    _a.trys.push([2, 9, , 11]);
                    console.log("\u2B07\uFE0F Fetching placeholder logo from ".concat(PLACEHOLDER_URL, "..."));
                    return [4 /*yield*/, fetch(PLACEHOLDER_URL)];
                case 3:
                    response = _a.sent();
                    if (!response.ok)
                        throw new Error("Failed to fetch placeholder: ".concat(response.statusText));
                    return [4 /*yield*/, response.arrayBuffer()];
                case 4:
                    arrayBuffer = _a.sent();
                    buffer = Buffer.from(arrayBuffer);
                    return [4 /*yield*/, payload.find({
                            collection: 'media',
                            where: {
                                filename: {
                                    equals: 'partner-placeholder.png',
                                },
                            },
                        })];
                case 5:
                    existingMedia = _a.sent();
                    if (!(existingMedia.docs.length > 0)) return [3 /*break*/, 6];
                    logoId = existingMedia.docs[0].id;
                    console.log("\u2705 Using existing placeholder media ID: ".concat(logoId));
                    return [3 /*break*/, 8];
                case 6: return [4 /*yield*/, payload.create({
                        collection: 'media',
                        data: {
                            alt: 'Partner Placeholder Logo',
                        },
                        file: {
                            data: buffer,
                            name: 'partner-placeholder.png',
                            mimetype: 'image/png',
                            size: buffer.length,
                        },
                    })];
                case 7:
                    mediaDoc = _a.sent();
                    logoId = mediaDoc.id;
                    console.log("\u2705 Created new placeholder media ID: ".concat(logoId));
                    _a.label = 8;
                case 8: return [3 /*break*/, 11];
                case 9:
                    error_1 = _a.sent();
                    console.error('❌ Error creating placeholder media:', error_1);
                    return [4 /*yield*/, payload.find({
                            collection: 'media',
                            limit: 1,
                        })];
                case 10:
                    media = _a.sent();
                    if (media.docs.length > 0) {
                        logoId = media.docs[0].id;
                        console.log("\u26A0\uFE0F Fallback: Using existing media ID: ".concat(logoId));
                    }
                    else {
                        console.error('❌ No media found and failed to create placeholder.');
                        process.exit(1);
                    }
                    return [3 /*break*/, 11];
                case 11:
                    _i = 0, PARTNERS_1 = PARTNERS;
                    _a.label = 12;
                case 12:
                    if (!(_i < PARTNERS_1.length)) return [3 /*break*/, 17];
                    partner = PARTNERS_1[_i];
                    return [4 /*yield*/, payload.find({
                            collection: 'partners',
                            where: {
                                name: {
                                    equals: partner.name,
                                },
                            },
                        })];
                case 13:
                    existing = _a.sent();
                    if (!(existing.docs.length > 0)) return [3 /*break*/, 14];
                    console.log("  - Partner \"".concat(partner.name, "\" already exists. Skipping."));
                    return [3 /*break*/, 16];
                case 14: return [4 /*yield*/, payload.create({
                        collection: 'partners',
                        data: __assign(__assign({}, partner), { logo: logoId }),
                    })];
                case 15:
                    _a.sent();
                    console.log("  + Created Partner: ".concat(partner.name));
                    _a.label = 16;
                case 16:
                    _i++;
                    return [3 /*break*/, 12];
                case 17:
                    console.log('-----------------------------------');
                    console.log('✅ Partners seed completed!');
                    process.exit(0);
                    return [2 /*return*/];
            }
        });
    });
}
seed();
