export interface SMSProvider {
    sendSMS(to: string, message: string): Promise<boolean>;
}

export class MockSMSProvider implements SMSProvider {
    async sendSMS(to: string, message: string): Promise<boolean> {
        console.log(`[MockSMS] Sending to ${to}: ${message}`);
        return true;
    }
}

export class TwilioSMSProvider implements SMSProvider {
    private accountSid: string;
    private authToken: string;
    private fromNumber: string;

    constructor(accountSid: string, authToken: string, fromNumber: string) {
        this.accountSid = accountSid;
        this.authToken = authToken;
        this.fromNumber = fromNumber;
    }

    async sendSMS(to: string, message: string): Promise<boolean> {
        // In a real implementation, we would use the twilio SDK here
        // const client = require('twilio')(this.accountSid, this.authToken);
        // await client.messages.create({ body: message, from: this.fromNumber, to });
        console.log(`[Twilio] Sending to ${to}: ${message}`);
        return true;
    }
}

// Factory to get the configured provider
export function getSMSProvider(): SMSProvider {
    const provider = process.env.SMS_PROVIDER || 'mock';
    
    if (provider === 'twilio') {
        return new TwilioSMSProvider(
            process.env.TWILIO_ACCOUNT_SID || '',
            process.env.TWILIO_AUTH_TOKEN || '',
            process.env.TWILIO_FROM_NUMBER || ''
        );
    }

    return new MockSMSProvider();
}
