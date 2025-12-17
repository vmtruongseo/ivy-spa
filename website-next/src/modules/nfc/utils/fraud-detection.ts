import { differenceInMinutes } from 'date-fns';

interface ScanLog {
    timestamp: Date;
    locationId: string;
}

// In-memory store for velocity checks (Note: In production, use Redis or Database)
// Map<CardToken, ScanLog[]>
const scanHistory = new Map<string, ScanLog[]>();

const VELOCITY_LIMIT = 3; // Max 3 scans
const VELOCITY_WINDOW = 1; // Per 1 minute

export const checkVelocity = (cardToken: string, locationId: string): { allowed: boolean; reason?: string } => {
    const now = new Date();
    const history = scanHistory.get(cardToken) || [];

    // Filter logs within the window
    const recentLogs = history.filter(log => 
        differenceInMinutes(now, log.timestamp) < VELOCITY_WINDOW
    );

    if (recentLogs.length >= VELOCITY_LIMIT) {
        return { allowed: false, reason: 'Velocity limit exceeded' };
    }

    // Update history
    recentLogs.push({ timestamp: now, locationId });
    scanHistory.set(cardToken, recentLogs);

    return { allowed: true };
};

export const detectLocationMismatch = (cardToken: string, newLocationId: string): { suspicious: boolean; reason?: string } => {
    const history = scanHistory.get(cardToken);
    if (!history || history.length === 0) return { suspicious: false };

    const lastLog = history[history.length - 1];
    
    // Simple check: If location changed within 5 minutes, flag it
    // (Assuming physical travel takes time)
    if (lastLog.locationId !== newLocationId) {
        const minutesSinceLastScan = differenceInMinutes(new Date(), lastLog.timestamp);
        if (minutesSinceLastScan < 5) {
            return { 
                suspicious: true, 
                reason: `Impossible travel: ${lastLog.locationId} to ${newLocationId} in ${minutesSinceLastScan} mins` 
            };
        }
    }

    return { suspicious: false };
};

