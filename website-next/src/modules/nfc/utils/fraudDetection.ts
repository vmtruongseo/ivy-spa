import { differenceInMinutes, distanceInKm } from './geoUtils'
import { getPayloadClient } from '@/lib/payload'

interface TransactionLog {
    uid: string
    timestamp: number
    location?: { lat: number; lng: number }
}

// Mock database of recent transactions (in-memory for now, should be Redis or DB)
const recentTransactions: Record<string, TransactionLog[]> = {}

export class FraudDetection {
    // Defaults
    private static DEFAULT_VELOCITY_LIMIT_MINUTES = 5
    private static DEFAULT_MAX_TRANSACTIONS_PER_WINDOW = 3
    private static DEFAULT_MAX_SPEED_KMH = 800

    private static async getSettings() {
        try {
            const payload = await getPayloadClient()
            const settings = await payload.findGlobal({
                slug: 'nfc-settings',
            })
            return settings?.fraudDetection || {}
        } catch (error) {
            console.error('Failed to fetch NFC settings', error)
            return {}
        }
    }

    /**
     * Check for velocity violations (too many transactions in short time)
     */
    static async checkVelocity(uid: string): Promise<boolean> {
        const settings = await this.getSettings()
        
        if (settings.enabled === false) return true

        const limitMinutes = settings.velocityLimitMinutes || this.DEFAULT_VELOCITY_LIMIT_MINUTES
        const maxTx = settings.maxTransactionsPerWindow || this.DEFAULT_MAX_TRANSACTIONS_PER_WINDOW

        const now = new Date()
        const history = recentTransactions[uid] || []
        
        // Filter transactions within the window
        const recent = history.filter(tx => 
            differenceInMinutes(new Date(tx.timestamp), now) < limitMinutes
        )

        if (recent.length >= maxTx) {
            return false // Fraud detected
        }

        return true
    }

    /**
     * Check for impossible travel (location mismatch)
     */
    static async checkLocation(uid: string, currentLocation: { lat: number; lng: number }): Promise<boolean> {
        const settings = await this.getSettings()
        
        if (settings.enabled === false) return true

        const maxSpeed = settings.maxSpeedKmh || this.DEFAULT_MAX_SPEED_KMH

        const history = recentTransactions[uid] || []
        if (history.length === 0) return true

        // Find last transaction with location
        const lastTxWithLocation = [...history].reverse().find(tx => tx.location)
        
        if (!lastTxWithLocation || !lastTxWithLocation.location) return true

        const timeDiffHours = (Date.now() - lastTxWithLocation.timestamp) / (1000 * 60 * 60)
        
        if (timeDiffHours === 0) return true // Same time (should be caught by velocity)

        const dist = distanceInKm(lastTxWithLocation.location.lat, lastTxWithLocation.location.lng, currentLocation.lat, currentLocation.lng)
        const speed = dist / timeDiffHours

        if (speed > maxSpeed) {
            return false // Impossible travel
        }

        return true
    }

    /**
     * Record a transaction
     */
    static recordTransaction(uid: string, location?: { lat: number; lng: number }) {
        if (!recentTransactions[uid]) {
            recentTransactions[uid] = []
        }
        recentTransactions[uid].push({
            uid,
            timestamp: Date.now(),
            location
        })
        
        // Keep only last 10
        if (recentTransactions[uid].length > 10) {
            recentTransactions[uid].shift()
        }
    }
}


