import { getPayloadClient } from "@/lib/payload"

export class SmsService {
    
    /**
     * Send an SMS message to a phone number
     * @param to Phone number (e.g., +8490...)
     * @param message Message content
     */
    static async send(to: string, message: string) {
        console.log(`[SMS MOCK] Sending to ${to}: ${message}`)
        
        // In the future, replace this with Twilio/Zalo ZNS call
        // await twilio.messages.create({ ... })

        // Log the attempt
        const payload = await getPayloadClient()
        try {
            // We might not have a 'sms-logs' collection, so we'll just log to console for now
            // or use a generic 'audit-logs' if available
            console.log(`[SMS MOCK] Logged successfully`)
        } catch (error) {
            console.error(`[SMS MOCK] Failed to log`, error)
        }

        return { success: true, provider: 'mock' }
    }

    /**
     * Send an OTP for verification
     */
    static async sendOTP(to: string, otp: string) {
        return this.send(to, `Your IVY Spa verification code is: ${otp}`)
    }

    /**
     * Send appointment reminder
     */
    static async sendAppointmentReminder(to: string, customerName: string, time: string) {
        return this.send(to, `Hi ${customerName}, reminder for your appointment at IVY Spa tomorrow at ${time}. Reply YES to confirm.`)
    }
}
