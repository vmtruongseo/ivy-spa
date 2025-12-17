// Web NFC API Service for NFC Card Management
// Handles reading/writing NFC cards with browser support detection

// Polyfill types for Web NFC
type NDEFRecordInit = any;
type NDEFMessageInit = any;
type NDEFRecord = any;

export interface NFCCapabilities {
    isSupported: boolean;
    canRead: boolean;
    canWrite: boolean;
    supportedFormats: string[];
    errorMessage?: string;
    permissionState?: PermissionState; // 'granted' | 'denied' | 'prompt'
}

export interface NFCWriteOptions {
    overwrite?: boolean;
    signal?: AbortSignal;
}

export interface NFCReadResult {
    serialNumber: string;
    records: NDEFRecord[];
}

export class WebNFCService {
    private static instance: WebNFCService;
    private ndef: any = null; // NDEFReader instance
    private isScanning = false;

    public static getInstance(): WebNFCService {
        if (!WebNFCService.instance) {
            WebNFCService.instance = new WebNFCService();
        }
        return WebNFCService.instance;
    }

    public static isSupported(): boolean {
        return typeof window !== 'undefined' && 'NDEFReader' in window;
    }

    /**
     * Check device NFC capabilities
     */
    async checkCapabilities(): Promise<NFCCapabilities> {
        if (typeof window === 'undefined') return { isSupported: false, canRead: false, canWrite: false, supportedFormats: [] };

        try {
            if (!('NDEFReader' in window)) {
                return {
                    isSupported: false,
                    canRead: false,
                    canWrite: false,
                    supportedFormats: [],
                    errorMessage: 'Web NFC API not supported in this browser',
                    permissionState: undefined
                };
            }

            // Check permissions if available
            let permission: PermissionStatus | undefined = undefined;
            try {
                // @ts-ignore
                permission = await navigator.permissions.query({ name: 'nfc' });
            } catch (e) {
                // Ignore if permission query fails
            }

            if (permission?.state === 'denied') {
                return {
                    isSupported: true,
                    canRead: false,
                    canWrite: false, 
                    supportedFormats: [],
                    errorMessage: 'NFC permission denied',
                    permissionState: permission.state
                };
            }

            return {
                isSupported: true,
                canRead: true,
                canWrite: true,
                supportedFormats: ['TEXT', 'URI', 'MIME', 'NDEF'],
                errorMessage: undefined,
                permissionState: permission?.state
            };

        } catch (error: any) {
            console.error('Error checking NFC capabilities:', error);
            return {
                isSupported: false,
                canRead: false,
                canWrite: false,
                supportedFormats: [],
                errorMessage: 'Failed to check NFC capabilities: ' + error.message,
                permissionState: undefined
            };
        }
    }

    /**
     * Initialize NFC reader
     */
    async initialize(): Promise<void> {
        if (typeof window === 'undefined' || !('NDEFReader' in window)) {
            throw new Error('Web NFC API not supported');
        }
        // @ts-ignore
        this.ndef = new window.NDEFReader();
    }

    /**
     * Scan for a single tag and return its UID
     */
    async scanUID(signal?: AbortSignal): Promise<string> {
        if (!this.ndef) await this.initialize();
        
        return new Promise((resolve, reject) => {
            const controller = new AbortController();
            const combinedSignal = signal || controller.signal;

            const handleReading = (event: any) => {
                const { serialNumber } = event;
                // Stop scanning after first read
                controller.abort(); 
                resolve(serialNumber);
            };

            const handleError = (error: any) => {
                reject(error);
            };

            this.scan(
                (message, serialNumber) => handleReading({ message, serialNumber }),
                handleError,
                combinedSignal
            ).catch(reject);
        });
    }

    /**
     * Scan for NFC tags
     */
    async scan(
        onReading: (message: any, serialNumber: string) => void, 
        onError: (error: any) => void,
        signal?: AbortSignal
    ): Promise<void> {
        if (!this.ndef) await this.initialize();

        try {
            await this.ndef.scan({ signal });
            this.isScanning = true;

            this.ndef.onreading = (event: any) => {
                onReading(event.message, event.serialNumber);
            };

            this.ndef.onreadingerror = (event: any) => {
                onError(event);
            };

        } catch (error) {
            this.isScanning = false;
            throw error;
        }
    }

    /**
     * Write data to NFC tag
     */
    async write(message: NDEFMessageInit, options?: NFCWriteOptions): Promise<void> {
        if (!this.ndef) await this.initialize();

        try {
            await this.ndef.write(message, options);
        } catch (error) {
            console.error('NFC Write Error:', error);
            throw error;
        }
    }

    /**
     * Make a record read-only (Permanent Lock)
     * Warning: This is irreversible!
     */
    async makeReadOnly(options?: NFCWriteOptions): Promise<void> {
        if (!this.ndef) await this.initialize();
        
        try {
            await this.ndef.makeReadOnly(options);
        } catch (error) {
            console.error('NFC Lock Error:', error);
            throw error;
        }
    }
}

export const webNFCService = new WebNFCService();

