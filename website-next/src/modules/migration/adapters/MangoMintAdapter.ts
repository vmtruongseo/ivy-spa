import { MigrationAdapter, MangoMintClientRow, MangoMintSaleRow } from '../types';
import { parse } from 'csv-parse/sync';

export class MangoMintAdapter implements MigrationAdapter {
    name = 'MangoMint';
    sourceType = 'mangomint' as const;

    async validate(file: File | Blob | Buffer): Promise<boolean> {
        // Simple validation could be checking file extension or headers
        // For now, we assume if the user selects MangoMint, they provide correct files.
        return true;
    }

    async parseClients(fileContent: string): Promise<any[]> {
        const records = parse(fileContent, {
            columns: true,
            skip_empty_lines: true,
            bom: true, // Handle Excel BOM
            relax_column_count: true, // Allow jagged rows
        }) as MangoMintClientRow[];

        return records;
    }

    async parseSales(fileContent: string): Promise<any[]> {
        const records = parse(fileContent, {
            columns: true,
            skip_empty_lines: true,
            bom: true,
            relax_column_count: true,
        }) as MangoMintSaleRow[];

        return records;
    }

    async transformCustomer(row: MangoMintClientRow): Promise<any> {
        const safeDate = (dateStr: string) => {
            if (!dateStr) return null;
            const d = new Date(dateStr);
            return isNaN(d.getTime()) ? null : d.toISOString();
        };

        // Clean phone: remove non-numeric chars
        let phone = row['Phone (with country code)'] || row['Phone'];
        if (phone) {
            phone = phone.replace(/\D/g, '');
            // Ensure specific format if needed, but numeric string is usually safe for storage
        }

        return {
            fullName: `${row['First name'] || ''} ${row['Last name'] || ''}`.trim(),
            email: row['Email'] || undefined, // undefined to avoid unique constraint violation if empty string
            phone: phone || undefined,
            dob: safeDate(row['Birthday']),
            address: row['Address 1'],
            city: row['City'],
            gender: row['Gender']?.toLowerCase() as 'male' | 'female' | 'other' | undefined, // Type cast for now, validation happens at create
            notes: row['Notes'],
            // We explicitly map these for reference, though they might not be in the Schema yet
            // They could go into specific custom fields or metadata
            totalSpent: parseFloat(row['Total amount spent'] || '0'),
        };
    }

    async transformOrder(row: MangoMintSaleRow, customerMap?: Map<string, string | { id: string, phone?: string, email?: string }>): Promise<any> {
        const clientName = row['Client'];
        const mapValue = customerMap?.get(clientName);

        let customerData: { id: string, phone?: string, email?: string } | undefined;
        if (typeof mapValue === 'string') {
            customerData = { id: mapValue };
        } else {
            customerData = mapValue;
        }

        const safeFloat = (str: string) => {
            const cleaned = str.replace(/[^0-9.-]+/g, ""); // Remove currency symbols
            return parseFloat(cleaned) || 0;
        }

        const total = safeFloat(row['Total']);

        // Dummy item to satisfy schema
        const items = [{
            type: 'service', // Default to service or product
            // We need a valid ID here. This is a problem. 
            // We will need to INSERT a placeholder product/service first and use its ID.
            // For now, we'll leave it to the executor to fill the 'product'/'service' ID.
            // Or we can return a special structure the executor handles.
            quantity: 1,
            price: total,
            // We'll mark it so the executor knows to inject the placeholder ID
            _needsPlaceholderId: true
        }];

        return {
            customer: customerData?.id, // Might be undefined if not found
            customerInfo: {
                fullName: clientName || 'Guest',
                phone: customerData?.phone || '0000000000',
                email: customerData?.email,
            },
            total: total,
            status: 'completed', // Imported sales are historical
            source: 'import',
            items: items,
            createdAt: row['Date'] ? new Date(row['Date']).toISOString() : new Date().toISOString(),
            location: null, // Executor should map this
            updatedAt: new Date().toISOString(),
            paymentMethod: null // Executor should map this
        };
    }
}
