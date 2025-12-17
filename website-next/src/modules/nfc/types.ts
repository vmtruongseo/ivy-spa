export interface NFCCardData {
    customerId: string;
    cardId: string;
    packageId?: number;
    issueDate: number; // Unix timestamp
    expiryDate: number; // Unix timestamp
    shortLink?: string;
    type?: 'customer' | 'staff' | 'gift_card';
}

export interface NFCWriteOptions {
    includeCustomerName?: boolean;
    includePackageName?: boolean;
    includeShortLink?: boolean;
    lockAfterWrite?: boolean;
    customFormat?: 'CUSTOM' | 'TEXT' | 'URI' | 'SMART_POSTER';
}

export interface NFCWriteResult {
    success: boolean;
    error?: string;
    warnings?: string[];
    cardData?: NFCCardData;
    result?: {
        memoryUsage: {
            used: number;
            total: number;
            percentage: number;
        };
    };
}

export interface NFCCapabilities {
    isSupported: boolean;
    canRead: boolean;
    canWrite: boolean;
    supportedFormats: string[];
    errorMessage?: string;
    permissionState?: PermissionState;
}

export interface CanvasElement {
    id: string;
    type: 'text' | 'image' | 'qrcode' | 'shape' | 'qr';
    x: number;
    y: number;
    width: number;
    height: number;
    rotation?: number;
    content?: string;
    style?: Record<string, any>;
    zIndex?: number;
    // Dynamic fields
    isDynamic?: boolean;
    dataField?: string;
    text?: string;
    visible?: boolean;
    locked?: boolean;
}

export interface NFCTemplate {
    id: string;
    name: string;
    description?: string;
    width: number;
    height: number;
    elements: CanvasElement[];
    background?: string;
    backgroundImage?: string;
    createdAt: string;
    updatedAt: string;
    isDefault?: boolean;
    dimensions?: {
        width: number;
        height: number;
    };
}

