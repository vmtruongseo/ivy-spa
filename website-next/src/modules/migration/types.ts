export interface ImportResult {
    success: number;
    failed: number;
    errors: Array<{ row: number; error: string; data?: any }>;
    total: number;
}

export interface MigrationAdapter {
    name: string;
    sourceType: 'mangomint' | 'vagaro' | 'other';
    validate: (file: File | Blob | Buffer) => Promise<boolean>;
    parseClients: (fileContent: string) => Promise<any[]>;
    parseSales: (fileContent: string) => Promise<any[]>;
    transformCustomer: (row: any) => Promise<any>; // Returns payload for payload.create
    transformOrder: (row: any, customerIdMap?: Map<string, string | { id: string, phone?: string, email?: string }>) => Promise<any>;
}

export type MangoMintClientRow = {
    'First name': string;
    'Last name': string;
    'Email': string;
    'Phone': string;
    'Phone (with country code)': string;
    'Birthday': string;
    'Address 1': string;
    'City': string;
    'Gender': string;
    'Notes': string;
    'First appointment date': string;
    'Last appointment date': string;
    'Total amount spent': string;
};

export type MangoMintSaleRow = {
    'Date': string;
    'Client': string;
    'Location': string;
    'Total': string;
    'Status': string;
    'Type': string; // Sale, Refund?
};
