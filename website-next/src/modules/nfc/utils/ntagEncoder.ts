// NTAG Optimized Data Structure for NFC Cards
// Supports NTAG213 (144 bytes), NTAG215 (504 bytes), NTAG216 (888 bytes)

type NDEFRecordInit = any;

export type NTAGType = 'NTAG213' | 'NTAG215' | 'NTAG216';

export const NTAG_CAPACITY = {
    'NTAG213': 144,
    'NTAG215': 504,
    'NTAG216': 888
};

export interface NFCDataStructure {
    // Core identification (minimal space usage)
    uid: string;             // Card UID
    token: string;           // Security Token (JWT)
    
    // Optional extended data (space permitting)
    customerName?: string;   // Max 30 chars
    customerEmail?: string;  // Max 50 chars
    
    // URL for business card access
    url?: string;            // Full URL
}

export interface NFCWriteOptions {
    // Data compression options
    useCompression: boolean;     // Enable data compression
    includeCustomerName: boolean; // Include full name
    includeCustomerEmail: boolean; // Include email
    
    // Security options
    lockCard: boolean;           // Lock card after writing (prevents overwrite)
    encryptData: boolean;        // Simple encryption for sensitive data
    
    // Format options
    ndefFormat: 'TEXT' | 'URI' | 'MIME';
    encoding: 'UTF8' | 'UTF16';
    
    chipType: NTAGType;
}

export interface NFCMemoryUsage {
    totalBytes: number;      // Total user memory
    ndefHeaderBytes: number; // ~8 bytes for NDEF header
    payloadBytes: number;    // Actual data payload
    remainingBytes: number;  // Free space left
    utilizationPercent: number; // Memory usage percentage
    isOverCapacity: boolean;
}

export class NTAGEncoder {
    
    static readonly COMPRESSION_THRESHOLD = 200; // Compress if data > 200 bytes
    
    /**
     * Calculate memory usage for given data structure
     */
    static calculateMemoryUsage(data: NFCDataStructure, options: NFCWriteOptions): NFCMemoryUsage {
        let payloadSize = 0;
        const capacity = NTAG_CAPACITY[options.chipType];
        
        // Core data
        // If using URI record, the payload is the URL length + overhead
        if (options.ndefFormat === 'URI' && data.url) {
            // URI Record overhead: 1 byte header + 1 byte type length + 1 byte payload length + 1 byte type + 1 byte identifier code = ~5 bytes
            // Plus the URL string length (minus protocol prefix if matched)
            payloadSize += data.url.length + 5;
        } else if (options.ndefFormat === 'MIME') {
            // JSON payload
            const jsonPayload = {
                uid: data.uid,
                t: data.token, // Short key for token
                ...(options.includeCustomerName && data.customerName ? { n: data.customerName } : {}),
                ...(options.includeCustomerEmail && data.customerEmail ? { e: data.customerEmail } : {})
            };
            const jsonString = JSON.stringify(jsonPayload);
            payloadSize += jsonString.length + 10; // MIME header overhead
        } else {
            // TEXT record
            // Just dumping data as text
            const text = `UID:${data.uid}\nTOKEN:${data.token}`;
            payloadSize += text.length + 7; // Text header overhead
        }
        
        // NDEF Message overhead (TLV wrapper)
        const ndefHeaderSize = 4; // T, L fields
        const totalPayload = payloadSize + ndefHeaderSize;
        
        return {
            totalBytes: capacity,
            ndefHeaderBytes: ndefHeaderSize,
            payloadBytes: payloadSize,
            remainingBytes: capacity - totalPayload,
            utilizationPercent: Math.round((totalPayload / capacity) * 100),
            isOverCapacity: totalPayload > capacity
        };
    }
    
    /**
     * Encode data structure to NDEF message format (Mock implementation for logic)
     * In a real Web NFC context, we construct NDEFMessage objects directly.
     * This helper prepares the data for that construction.
     */
    static prepareNDEFData(data: NFCDataStructure, options: NFCWriteOptions): NDEFRecordInit[] {
        const records: NDEFRecordInit[] = [];
        
        if (options.ndefFormat === 'URI' && data.url) {
            records.push({
                recordType: 'url',
                data: data.url
            });
        } else if (options.ndefFormat === 'MIME') {
            const jsonPayload = {
                uid: data.uid,
                t: data.token,
                ...(options.includeCustomerName && data.customerName ? { n: data.customerName } : {}),
                ...(options.includeCustomerEmail && data.customerEmail ? { e: data.customerEmail } : {})
            };
            records.push({
                recordType: 'mime',
                mediaType: 'application/json',
                data: JSON.stringify(jsonPayload)
            });
        } else {
            // TEXT
            const text = `UID:${data.uid}\nTOKEN:${data.token}`;
            records.push({
                recordType: 'text',
                data: text
            });
        }
        
        return records;
    }
}

