"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChannelFactory = void 0;
var ZaloAdapter_1 = require("./ZaloAdapter");
var FacebookAdapter_1 = require("./FacebookAdapter");
var SMSAdapter_1 = require("./SMSAdapter");
var WhatsAppAdapter_1 = require("./WhatsAppAdapter");
var WebWidgetAdapter_1 = require("./WebWidgetAdapter");
var ChannelFactory = /** @class */ (function () {
    function ChannelFactory() {
    }
    ChannelFactory.getAdapter = function (source) {
        switch (source) {
            case 'zalo':
                return new ZaloAdapter_1.ZaloAdapter();
            case 'facebook':
                return new FacebookAdapter_1.FacebookAdapter();
            case 'sms':
                return new SMSAdapter_1.SMSAdapter();
            case 'whatsapp':
                return new WhatsAppAdapter_1.WhatsAppAdapter();
            case 'web':
            case 'web_widget':
                return new WebWidgetAdapter_1.WebWidgetAdapter();
            default:
                throw new Error("Adapter for source \"".concat(source, "\" not implemented"));
        }
    };
    return ChannelFactory;
}());
exports.ChannelFactory = ChannelFactory;
