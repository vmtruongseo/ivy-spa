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
    var _ = { label: 0, sent: function () { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function () { return this; }), g;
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
exports.sendBookingEmailTask = void 0;
exports.sendBookingEmailTask = {
    slug: 'sendBookingEmail',
    inputSchema: [
        {
            name: 'bookingId',
            type: 'text',
            required: true,
        },
        {
            name: 'type',
            type: 'select',
            options: [
                { label: 'Confirmation', value: 'confirmation' },
                { label: 'Aftercare', value: 'aftercare' },
                { label: 'Review', value: 'review' },
                { label: 'Consent Copy', value: 'consent-copy' },
            ],
            required: true,
        },
    ],
    handler: function (_a) {
        return __awaiter(void 0, [_a], void 0, function (_b) {
            var _c, bookingId, type, booking, settings, e_1, error_1;
            var _d, _e, _f, _g;
            var input = _b.input, req = _b.req;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        _c = input, bookingId = _c.bookingId, type = _c.type;
                        _h.label = 1;
                    case 1:
                        _h.trys.push([1, 15, , 16]);
                        return [4 /*yield*/, req.payload.findByID({
                            collection: 'bookings',
                            id: bookingId,
                        })];
                    case 2:
                        booking = _h.sent();
                        if (!booking || !((_d = booking.customer) === null || _d === void 0 ? void 0 : _d.email)) {
                            return [2 /*return*/, { output: { sent: false, reason: 'Booking or email not found' } }];
                        }
                        settings = void 0;
                        _h.label = 3;
                    case 3:
                        _h.trys.push([3, 5, , 6]);
                        return [4 /*yield*/, req.payload.findGlobal({
                            slug: 'notification-settings',
                        })];
                    case 4:
                        settings = _h.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        e_1 = _h.sent();
                        settings = {
                            bookingConfirmation: { enabled: true },
                            afterCare: { enabled: true },
                            serviceReview: { enabled: true }
                        };
                        return [3 /*break*/, 6];
                    case 6:
                        if (!(type === 'confirmation')) return [3 /*break*/, 9];
                        if (((_e = settings === null || settings === void 0 ? void 0 : settings.bookingConfirmation) === null || _e === void 0 ? void 0 : _e.enabled) === false) {
                            return [2 /*return*/, { output: { sent: false, reason: 'Confirmation disabled in settings' } }];
                        }
                        return [4 /*yield*/, sendConfirmationEmail(booking, req, settings)];
                    case 7:
                        _h.sent();
                        // Update sent status
                        return [4 /*yield*/, req.payload.update({
                            collection: 'bookings',
                            id: booking.id,
                            data: { preTreatmentSent: true }, // Assuming confirmation includes pre-treatment
                        })];
                    case 8:
                        // Update sent status
                        _h.sent();
                        return [3 /*break*/, 14];
                    case 9:
                        if (!(type === 'aftercare')) return [3 /*break*/, 12];
                        if (((_f = settings === null || settings === void 0 ? void 0 : settings.afterCare) === null || _f === void 0 ? void 0 : _f.enabled) === false) {
                            return [2 /*return*/, { output: { sent: false, reason: 'Aftercare disabled in settings' } }];
                        }
                        return [4 /*yield*/, sendAftercareEmail(booking, req, settings)];
                    case 10:
                        _h.sent();
                        // Update sent status
                        return [4 /*yield*/, req.payload.update({
                            collection: 'bookings',
                            id: booking.id,
                            data: { aftercareSent: true },
                        })];
                    case 11:
                        // Update sent status
                        _h.sent();
                        return [3 /*break*/, 14];
                    case 12:
                        if (!(type === 'review')) return [3 /*break*/, 14];
                        if (((_g = settings === null || settings === void 0 ? void 0 : settings.serviceReview) === null || _g === void 0 ? void 0 : _g.enabled) === false) {
                            return [2 /*return*/, { output: { sent: false, reason: 'Review request disabled in settings' } }];
                        }
                        return [4 /*yield*/, sendReviewEmail(booking, req, settings)];
                    case 13:
                        _j.sent();
                        // Update sent status
                        return [4 /*yield*/, req.payload.update({
                            collection: 'bookings',
                            id: booking.id,
                            data: { reviewSent: true },
                        })];
                    case 14:
                        // Update sent status
                        _j.sent();
                        return [3 /*break*/, 17];
                    case 15:
                        if (!(type === 'consent-copy')) return [3 /*break*/, 17];
                        if (((_h = settings === null || settings === void 0 ? void 0 : settings.consentFormCopy) === null || _h === void 0 ? void 0 : _h.enabled) === false) {
                            return [2 /*return*/, { output: { sent: false, reason: 'Consent copy disabled in settings' } }];
                        }
                        return [4 /*yield*/, sendConsentCopyEmail(input, req, settings)];
                    case 16:
                        _j.sent();
                        _j.label = 17;
                    case 17: return [2 /*return*/, { output: { sent: true, type: type } }];
                    case 18:
                        error_1 = _j.sent();
                        throw new Error("Failed to send email: ".concat(error_1.message));
                    case 19: return [2 /*return*/];
                }
            });
        });
    },
};
// --- Helper Functions ---
// Helper to send push notification if user is subscribed
function sendPushNotification(req, userId, title, body, url) {
    return __awaiter(this, void 0, void 0, function () {
        var error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, req.payload.create({
                        collection: 'notifications',
                        data: {
                            title: title,
                            body: body,
                            type: 'transactional',
                            targetType: 'user',
                            targetUsers: [userId],
                            status: 'sent',
                            sentAt: new Date().toISOString(),
                            link: url
                        },
                    })];
                case 1:
                    _a.sent();
                    return [3 /*break*/, 3];
                case 2:
                    error_2 = _a.sent();
                    req.payload.logger.error("Failed to send push notification to user ".concat(userId, ": ").concat(error_2));
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    });
}
// Helper to extract text from Lexical JSON
function extractTextFromLexical(content) {
    if (!content || !content.root || !content.root.children)
        return '';
    return content.root.children.map(function (child) {
        if (child.children) {
            return child.children.map(function (c) { return c.text; }).join('');
        }
        return '';
    }).join('\n');
}
function getInstructions(req, type, serviceIds) {
    return __awaiter(this, void 0, void 0, function () {
        var mappedType, instructions;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    mappedType = type === 'after-care' ? 'post-treatment' : type;
                    return [4 /*yield*/, req.payload.find({
                        collection: 'instructions',
                        where: {
                            and: [
                                { type: { equals: mappedType } },
                                { relatedServices: { in: serviceIds } },
                            ],
                        },
                    })];
                case 1:
                    instructions = (_a.sent()).docs;
                    return [2 /*return*/, instructions];
            }
        });
    });
}
function sendConfirmationEmail(booking, req, settings) {
    return __awaiter(this, void 0, void 0, function () {
        var instructionsHtml, serviceIds, instructions, subject, userId;
        var _a, _b, _c, _d;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0:
                    instructionsHtml = '';
                    if (!(((_a = settings === null || settings === void 0 ? void 0 : settings.preTreatment) === null || _a === void 0 ? void 0 : _a.enabled) !== false)) return [3 /*break*/, 2];
                    serviceIds = Array.isArray(booking.service)
                        ? booking.service.map(function (s) { return typeof s === 'string' ? s : s.id; })
                        : [typeof booking.service === 'string' ? booking.service : booking.service.id];
                    return [4 /*yield*/, getInstructions(req, 'pre-treatment', serviceIds)];
                case 1:
                    instructions = _e.sent();
                    if (instructions.length > 0) {
                        instructionsHtml = "\n          <h3>Pre-Treatment Instructions</h3>\n          <p>Please follow these instructions before your appointment:</p>\n          <ul>\n          ".concat(instructions.map(function (inst) { return "<li><strong>".concat(inst.title, "</strong>: ").concat(extractTextFromLexical(inst.content), "</li>"); }).join(''), "\n          </ul>\n      ");
                    }
                    _e.label = 2;
                case 2:
                    subject = ((_b = settings === null || settings === void 0 ? void 0 : settings.bookingConfirmation) === null || _b === void 0 ? void 0 : _b.subject) || "Booking Confirmed - IVY Beauty & Spa";
                    return [4 /*yield*/, req.payload.sendEmail({
                        to: booking.customer.email,
                        subject: subject,
                        html: "\n      <h1>Your appointment is confirmed!</h1>\n      <p>Dear ".concat(booking.customer.name, ",</p>\n      <p>We look forward to seeing you on <strong>").concat(new Date(booking.startTime).toLocaleString(), "</strong>.</p>\n      ").concat(instructionsHtml, "\n      <p>Location: ").concat(((_c = booking.location) === null || _c === void 0 ? void 0 : _c.name) || 'IVY Beauty & Spa', "</p>\n      <p>See you soon!</p>\n    "),
                    })];
                case 3:
                    _e.sent();
                    req.payload.logger.info("Confirmation email sent to ".concat(booking.customer.email));
                    if (!((_d = booking.customer) === null || _d === void 0 ? void 0 : _d.user)) return [3 /*break*/, 5];
                    userId = typeof booking.customer.user === 'object' ? booking.customer.user.id : booking.customer.user;
                    return [4 /*yield*/, sendPushNotification(req, userId, 'Booking Confirmed ✅', "Your appointment is confirmed for ".concat(new Date(booking.startTime).toLocaleString()))];
                case 4:
                    _e.sent();
                    _e.label = 5;
                case 5: return [2 /*return*/];
            }
        });
    });
}
function sendAftercareEmail(booking, req, settings) {
    return __awaiter(this, void 0, void 0, function () {
        var serviceIds, instructions, instructionsHtml, subject, userId;
        var _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    serviceIds = Array.isArray(booking.service)
                        ? booking.service.map(function (s) { return typeof s === 'string' ? s : s.id; })
                        : [typeof booking.service === 'string' ? booking.service : booking.service.id];
                    return [4 /*yield*/, getInstructions(req, 'after-care', serviceIds)];
                case 1:
                    instructions = _c.sent();
                    if (instructions.length === 0)
                        return [2 /*return*/];
                    instructionsHtml = '';
                    instructionsHtml = "\n    <h3>Aftercare Instructions</h3>\n    <p>To ensure the best results, please follow these guidelines:</p>\n    ".concat(instructions.map(function (inst) { return "\n      <div style=\"margin-bottom: 20px; padding: 15px; background-color: #f9f9f9; border-radius: 8px;\">\n        <h4 style=\"color: #0ABAB5; margin-top: 0;\">".concat(inst.title, "</h4>\n        <div>").concat(extractTextFromLexical(inst.content), "</div>\n      </div>\n    "); }).join(''), "\n  ");
                    subject = ((_a = settings === null || settings === void 0 ? void 0 : settings.afterCare) === null || _a === void 0 ? void 0 : _a.subject) || "Aftercare Instructions - IVY Beauty & Spa";
                    return [4 /*yield*/, req.payload.sendEmail({
                        to: booking.customer.email,
                        subject: subject,
                        html: "\n      <h1>Thank you for visiting IVY Beauty & Spa!</h1>\n      <p>Dear ".concat(booking.customer.name, ",</p>\n      <p>We hope you enjoyed your treatment. Here are your personalized aftercare instructions:</p>\n      ").concat(instructionsHtml, "\n      <p>If you have any questions or concerns, please contact us immediately.</p>\n    "),
                    })];
                case 2:
                    _c.sent();
                    req.payload.logger.info("Aftercare email sent to ".concat(booking.customer.email));
                    if (!((_b = booking.customer) === null || _b === void 0 ? void 0 : _b.user)) return [3 /*break*/, 4];
                    userId = typeof booking.customer.user === 'object' ? booking.customer.user.id : booking.customer.user;
                    return [4 /*yield*/, sendPushNotification(req, userId, 'Aftercare Instructions 🌿', "We've sent aftercare instructions to your email.")];
                case 3:
                    _c.sent();
                    _c.label = 4;
                case 4: return [2 /*return*/];
            }
        });
    });
}
function sendReviewEmail(booking, req, settings) {
    return __awaiter(this, void 0, void 0, function () {
        var subject, reviewLink, html, userId;
        var _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    subject = ((_a = settings === null || settings === void 0 ? void 0 : settings.serviceReview) === null || _a === void 0 ? void 0 : _a.subject) || 'How was your experience at IVY Beauty & Spa?';
                    reviewLink = "".concat(process.env.NEXT_PUBLIC_SERVER_URL, "/reviews/new?bookingId=").concat(booking.id);
                    html = "\n    <div style=\"font-family: sans-serif; color: #333;\">\n      <h1>We value your feedback!</h1>\n      <p>Hi ".concat(booking.customer.name, ",</p>\n      <p>Thank you for visiting IVY Beauty & Spa. We hope you enjoyed your service.</p>\n      <p>Please take a moment to rate your experience:</p>\n      <p>\n        <a href=\"").concat(reviewLink, "\" style=\"background-color: #0ABAB5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;\">Leave a Review</a>\n      </p>\n      <p>Best regards,<br>IVY Beauty & Spa Team</p>\n    </div>\n  ");
                    return [4 /*yield*/, req.payload.sendEmail({
                        to: booking.customer.email,
                        subject: subject,
                        html: html,
                    })];
                case 1:
                    _c.sent();
                    // Update booking to mark review sent
                    return [4 /*yield*/, req.payload.update({
                        collection: 'bookings',
                        id: booking.id,
                        data: { reviewSent: true },
                    })];
                case 2:
                    // Update booking to mark review sent
                    _c.sent();
                    if (!((_b = booking.customer) === null || _b === void 0 ? void 0 : _b.user)) return [3 /*break*/, 4];
                    userId = typeof booking.customer.user === 'object' ? booking.customer.user.id : booking.customer.user;
                    return [4 /*yield*/, sendPushNotification(req, userId, 'Rate Your Experience ⭐', "How was your visit? Tap to leave a review.", reviewLink)];
                case 3:
                    _c.sent();
                    _c.label = 4;
                case 4: return [2 /*return*/];
            }
        });
    });
}
