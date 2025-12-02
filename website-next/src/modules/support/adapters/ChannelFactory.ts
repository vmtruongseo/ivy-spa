import { ChannelAdapter } from './BaseAdapter'
import { ZaloAdapter } from './ZaloAdapter'
import { FacebookAdapter } from './FacebookAdapter'
import { SMSAdapter } from './SMSAdapter'
import { WhatsAppAdapter } from './WhatsAppAdapter'
import { WebWidgetAdapter } from './WebWidgetAdapter'

export class ChannelFactory {
  static getAdapter(source: 'zalo' | 'facebook' | 'sms' | 'whatsapp' | 'web' | 'web_widget'): ChannelAdapter {
    switch (source) {
      case 'zalo':
        return new ZaloAdapter()
      case 'facebook':
        return new FacebookAdapter()
      case 'sms':
        return new SMSAdapter()
      case 'whatsapp':
        return new WhatsAppAdapter()
      case 'web':
      case 'web_widget':
        return new WebWidgetAdapter()
      default:
        throw new Error(`Adapter for source "${source}" not implemented`)
    }
  }
}
