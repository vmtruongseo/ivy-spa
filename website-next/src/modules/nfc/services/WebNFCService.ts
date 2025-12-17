import { NFCCardData, NFCWriteOptions, NFCWriteResult, NFCCapabilities } from '../types';

export class WebNFCService {
    private ndefReader: any = null;
    private isInitialized = false;

    /**
     * Check NFC capabilities of the device
     */
    async checkCapabilities(): Promise<NFCCapabilities> {
        try {
            if (typeof window === 'undefined') {
                return {
                    isSupported: false,
                    canRead: false,
                    canWrite: false,
                    supportedFormats: [],
                    errorMessage: 'Server-side rendering not supported',
                    permissionState: undefined
                };
            }

            if (!('NDEFReader' in window)) {
                return {
                    isSupported: false,
                    canRead: false,
                    canWrite: false,
                    supportedFormats: [],
                    errorMessage: 'Web NFC API is not supported on this browser',
                    permissionState: undefined
                };
            }

            let permission: PermissionStatus | undefined = undefined;
            try {
                // @ts-ignore
                permission = await navigator.permissions.query({ name: 'nfc' as PermissionName });
            } catch (e) {
                permission = undefined;
            }

            if (permission?.state === 'denied') {
                return {
                    isSupported: true,
                    canRead: false,
                    canWrite: false, 
                    supportedFormats: [],
                    errorMessage: 'NFC access denied',
                    permissionState: permission.state
                };
            }

            return {
                isSupported: true,
                canRead: true,
                canWrite: true,
                supportedFormats: ['TEXT', 'URI', 'SMART_POSTER', 'NDEF'],
                errorMessage: undefined,
                permissionState: permission?.state
            };

        } catch (error) {
            console.error('Error checking NFC capabilities:', error);
            return {
                isSupported: false,
                canRead: false,
                canWrite: false,
                supportedFormats: [],
                errorMessage: 'Unable to check NFC capabilities: ' + (error as Error).message,
                permissionState: undefined
            };
        }
    }

    /**
     * Initialize NFC reader
     */
    async initialize(): Promise<void> {
        try {
            if (typeof window === 'undefined' || !('NDEFReader' in window)) {
                throw new Error('Web NFC API not supported');
            }

            // @ts-ignore
            this.ndefReader = new window.NDEFReader();
            this.isInitialized = true;

        } catch (error) {
            console.error('Error initializing NFC reader:', error);
            throw new Error('Unable to initialize NFC reader: ' + (error as Error).message);
        }
    }

    /**
     * Read NFC card
     */
    async readCard(timeout: number = 10000): Promise<NFCCardData> {
        if (!this.isInitialized) {
            await this.initialize();
        }

        return new Promise((resolve, reject) => {
            const timeoutId = setTimeout(() => {
                this.stop();
                reject(new Error('Timeout: No NFC card found within time limit'));
            }, timeout);

            this.ndefReader.onreading = (event: any) => {
                clearTimeout(timeoutId);
                this.stop();
                try {
                    const record = event.message.records[0];
                    if (record.recordType === 'text') {
                        const decoder = new TextDecoder();
                        const data = decoder.decode(record.data);
                        const cardData = JSON.parse(data);
                        resolve(cardData);
                    } else if (record.recordType === 'url') {
                        const decoder = new TextDecoder();
                        const url = decoder.decode(record.data);
                        const urlParams = new URLSearchParams(url.split('?')[1] || '');
                        const cardData: NFCCardData = {
                            customerId: urlParams.get('customerId') || urlParams.get('studentId') || '',
                            cardId: urlParams.get('cardId') || '',
                            packageId: urlParams.get('packageId') ? parseInt(urlParams.get('packageId')!) : undefined,
                            issueDate: parseInt(urlParams.get('issueDate') || '0'),
                            expiryDate: parseInt(urlParams.get('expiryDate') || '0'),
                            shortLink: url
                        };
                        resolve(cardData);
                    } else {
                        reject(new Error('Unsupported NFC card format'));
                    }
                } catch (error) {
                    let msg = 'Unable to read NFC card data: ';
                    if (error && typeof error === 'object' && 'message' in error) {
                        msg += (error as Error).message;
                    } else if (typeof error === 'string') {
                        msg += error;
                    } else {
                        msg += '[Unknown cause]';
                    }
                    reject(new Error(msg));
                }
            };

            this.ndefReader.onerror = (error: any) => {
                clearTimeout(timeoutId);
                this.stop();
                let msg = 'NFC read error: ';
                if (error && typeof error === 'object' && 'message' in error) {
                    msg += error.message;
                } else if (typeof error === 'string') {
                    msg += error;
                } else {
                    msg += '[Unknown cause]';
                }
                reject(new Error(msg));
            };

            this.ndefReader.scan().catch((error: any) => {
                clearTimeout(timeoutId);
                let msg = 'Unable to start NFC scan: ';
                if (error && typeof error === 'object' && 'message' in error) {
                    msg += error.message;
                } else if (typeof error === 'string') {
                    msg += error;
                } else {
                    msg += '[Unknown cause]';
                }
                reject(new Error(msg));
            });
        });
    }

    /**
     * Write NFC card
     */
    async writeCard(
        cardData: NFCCardData, 
        options: NFCWriteOptions = {}
    ): Promise<NFCWriteResult> {
        if (!this.isInitialized) {
            await this.initialize();
        }

        try {
            let records: any[] = [];
            const warnings: string[] = [];

            switch (options.customFormat || 'CUSTOM') {
                case 'CUSTOM':
                    const customData = JSON.stringify(cardData);
                    records.push({
                        recordType: 'text',
                        data: customData
                    });
                    break;

                case 'TEXT':
                    const textData = `IVY Spa Card\nCustomer: ${cardData.customerId}\nCard: ${cardData.cardId}`;
                    records.push({
                        recordType: 'text',
                        data: textData
                    });
                    break;

                case 'URI':
                    const baseUrl = 'https://ivyspa.vn/card';
                    const params = new URLSearchParams({
                        customerId: cardData.customerId,
                        cardId: cardData.cardId,
                        issueDate: cardData.issueDate.toString(),
                        expiryDate: cardData.expiryDate.toString()
                    });
                    if (cardData.packageId) {
                        params.set('packageId', cardData.packageId.toString());
                    }
                    
                    const url = `${baseUrl}?${params.toString()}`;
                    records.push({
                        recordType: 'url',
                        data: url
                    });
                    cardData.shortLink = url;
                    break;

                case 'SMART_POSTER':
                    records.push({
                        recordType: 'smart-poster',
                        data: {
                            url: cardData.shortLink || `https://ivyspa.vn/card/${cardData.cardId}`,
                            title: `IVY Spa - ${cardData.customerId}`,
                            action: 'open'
                        }
                    });
                    break;
            }

            const totalSize = JSON.stringify(records).length;
            if (totalSize > 8192) {
                warnings.push('Data exceeds NTAG216 memory limit (8KB)');
            } else if (totalSize > 924) {
                warnings.push('Data exceeds NTAG213 memory limit (924 bytes)');
            }

            await this.ndefReader.write({
                records: records
            });

            return {
                success: true,
                warnings: warnings.length > 0 ? warnings : undefined,
                cardData,
                result: {
                    memoryUsage: {
                        used: totalSize,
                        total: 8192,
                        percentage: Math.round((totalSize / 8192) * 100)
                    }
                }
            };

        } catch (error) {
            console.error('Error writing NFC card:', error);
            return {
                success: false,
                error: 'Unable to write NFC card: ' + (error as Error).message
            };
        }
    }

    async stop(): Promise<void> {
        if (this.ndefReader) {
            try {
                // @ts-ignore
                await this.ndefReader.stop();
            } catch (error) {
                console.warn('Error stopping NFC reader:', error);
            }
        }
    }
}

export const webNFCService = new WebNFCService();

