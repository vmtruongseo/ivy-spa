
export type SecurityEventType = 
    | 'fraud_attempt' 
    | 'suspicious_activity' 
    | 'unauthorized_access'
    | 'card_cloning' 
    | 'velocity_violation' 
    | 'location_anomaly'
    | 'amount_anomaly' 
    | 'time_anomaly'
    | 'multiple_failures'
    | 'blacklist_hit';

export type SecurityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface SecurityEvent {
    id: string;
    type: SecurityEventType;
    level: SecurityLevel;
    cardNumber?: string;
    userId?: string;
    location?: string;
    amount?: number;
    timestamp: string;
    description: string;
    metadata: any;
    status: 'pending' | 'investigating' | 'resolved' | 'false_positive';
    riskScore: number;
}

export interface TransactionPattern {
    userId: string;
    cardNumber: string;
    averageAmount: number;
    frequentLocations: string[];
    typicalTimeRanges: Array<{ start: string; end: string }>;
    lastActivity: string;
    riskScore: number;
}

export class NFCSecurity {
    
    /**
     * Analyze a transaction for potential fraud or anomalies
     */
    static analyzeTransaction(transaction: any, history: any[], pattern?: TransactionPattern): { riskScore: number; flags: string[] } {
        let riskScore = 0
        const flags: string[] = []

        // Basic checks
        if (!transaction.cardNumber) {
            riskScore += 100
            flags.push('missing_card_number')
        }

        // Velocity check (too many transactions in short time)
        const recentTx = history.filter(h => 
            Date.now() - new Date(h.timestamp).getTime() < 5 * 60 * 1000
        )
        if (recentTx.length > 3) {
            riskScore += 30
            flags.push('velocity_violation')
        }

        // Pattern checks
        if (pattern) {
            // Amount anomaly
            if (transaction.amount > pattern.averageAmount * 3) {
                riskScore += 40
                flags.push('amount_anomaly')
            }
            
            // Location anomaly
            if (transaction.location && !pattern.frequentLocations.includes(transaction.location)) {
                riskScore += 20
                flags.push('location_anomaly')
            }
        }

        return { riskScore, flags }
    }

    /**
     * Validate card status and expiry
     */
    static validateCard(card: any): { valid: boolean; error?: string } {
        if (!card) return { valid: false, error: 'Card not found' }
        if (card.status !== 'active') return { valid: false, error: `Card is ${card.status}` }
        if (card.expiryDate && new Date(card.expiryDate) < new Date()) return { valid: false, error: 'Card expired' }
        
        return { valid: true }
    }

    /**
     * Generate SHA-256 hash (Browser compatible)
     */
    static async generateHash(data: string): Promise<string> {
        const encoder = new TextEncoder();
        const dataBuffer = encoder.encode(data);
        const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    /**
     * Generate a random token (Browser compatible)
     */
    static generateToken(): string {
        return crypto.randomUUID();
    }
}

