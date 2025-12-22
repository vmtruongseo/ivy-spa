
import { getPayloadClient } from '../src/lib/payload';
import { MangoMintAdapter } from '../src/modules/migration/adapters/MangoMintAdapter';
import path from 'path';
import fs from 'fs';

async function migrateMangoMint() {
    console.log('🚀 Starting Mango Mint Data Migration...');

    const payload = await getPayloadClient();
    const adapter = new MangoMintAdapter();

    // Define paths
    // Note: Adjust relative path to match where the script is run from (scripts root)
    // User path: c:\Khach hang\IVY spa\Brief_Information\mango_mint_data\Client Export.csv
    // Workspace root: c:\Khach hang\IVY spa\website-next
    // So distinct path: ../../Brief_Information/mango_mint_data/

    // We'll use process.cwd() since we're running from the project root
    const projectRoot = process.cwd();
    // The previous assumption was relative to script file, but running from root makes this easier
    const importBaseDir = path.resolve(projectRoot, '../Brief_Information/mango_mint_data');

    const clientsPath = path.join(importBaseDir, 'Client Export.csv');
    const salesPath = path.join(importBaseDir, 'Sales Export.csv');

    console.log(`📂 Looking for files in: ${importBaseDir}`);

    const customerMap = new Map<string, { id: string, phone?: string, email?: string }>(); // Name -> Data

    // --- Customers Import ---
    if (fs.existsSync(clientsPath)) {
        console.log(`📖 Reading Clients file...`);
        const text = fs.readFileSync(clientsPath, 'utf-8');
        // Remove BOM if present (adapter handles it but good to be safe)
        const records = await adapter.parseClients(text);
        console.log(`✅ Found ${records.length} client records.`);

        let processed = 0;
        let created = 0;
        let skipped = 0;

        for (const row of records) {
            processed++;
            if (processed % 50 === 0) console.log(`   Processing client ${processed}/${records.length}...`);

            try {
                const data = await adapter.transformCustomer(row);

                if (!data.phone && !data.email) {
                    skipped++;
                    continue;
                }

                let existing: any = null;
                // Check by Phone
                if (data.phone) {
                    const result = await payload.find({
                        collection: 'customers',
                        where: { phone: { equals: data.phone } },
                        limit: 1,
                    });
                    if (result.docs.length > 0) existing = result.docs[0];
                }
                // Check by Email
                if (!existing && data.email) {
                    const result = await payload.find({
                        collection: 'customers',
                        where: { email: { equals: data.email } },
                        limit: 1,
                    });
                    if (result.docs.length > 0) existing = result.docs[0];
                }

                if (existing) {
                    customerMap.set(data.fullName, {
                        id: String(existing.id),
                        phone: existing.phone,
                        email: existing.email
                    });
                    skipped++;
                } else {
                    const newCustomer = await payload.create({
                        collection: 'customers',
                        data: {
                            ...data,
                        },
                    });
                    customerMap.set(data.fullName, {
                        id: String(newCustomer.id),
                        phone: newCustomer.phone,
                        email: newCustomer.email
                    });
                    created++;
                }
            } catch (err) {
                console.warn(`Original Error importing client row ${processed}:`, err);
            }
        }
        console.log(`🎉 Clients Import Finished: ${created} created, ${skipped} skipped/found existing.`);
    } else {
        console.warn(`⚠️ Client file not found at: ${clientsPath}`);
    }

    // --- Sales Import ---
    if (fs.existsSync(salesPath)) {
        console.log(`📖 Reading Sales file...`);
        const text = fs.readFileSync(salesPath, 'utf-8');
        const records = await adapter.parseSales(text);
        console.log(`✅ Found ${records.length} sales records.`);

        // Ensure Placeholder Service
        let placeholderServiceId = '';
        const services = await payload.find({
            collection: 'services',
            where: { slug: { equals: 'imported-service' } },
            limit: 1,
        });

        if (services.docs.length > 0) {
            placeholderServiceId = String(services.docs[0].id);
        } else {
            console.log('Creating placeholder service...');
            try {
                const newService = await payload.create({
                    collection: 'services',
                    data: {
                        name: 'Imported Service',
                        slug: 'imported-service',
                        price: 0,
                        duration: 15,
                        description: {
                            root: {
                                type: 'root',
                                children: [{
                                    type: 'paragraph',
                                    children: [{
                                        type: 'text',
                                        detail: 0,
                                        format: 0,
                                        mode: 'normal',
                                        style: '',
                                        text: 'Placeholder for imported legacy sales',
                                        version: 1
                                    }],
                                    direction: 'ltr',
                                    format: '',
                                    indent: 0,
                                    textFormat: 0,
                                    version: 1
                                }],
                                direction: 'ltr',
                                format: '',
                                indent: 0,
                                version: 1
                            }
                        },

                    },
                });
                placeholderServiceId = String(newService.id);
            } catch (e) {
                console.error('Failed to create placeholder service:', e);
            }
        }

        // Default Payment Method
        let defaultPaymentMethodId = '';
        const methods = await payload.find({
            collection: 'payment-methods',
            limit: 1,
        });
        if (methods.docs.length > 0) defaultPaymentMethodId = String(methods.docs[0].id);
        else {
            // Create a default cash method if none exists
            try {
                const pm = await payload.create({
                    collection: 'payment-methods',
                    data: {
                        name: 'Cash (Imported)',
                        type: 'cash',
                        isActive: true
                    }
                });
                defaultPaymentMethodId = String(pm.id);
            } catch (e) { console.error("Could not create default payment method", e); }
        }

        // Default Location
        let defaultLocationId = '';
        const locations = await payload.find({ collection: 'locations', limit: 1 });
        if (locations.docs.length > 0) defaultLocationId = String(locations.docs[0].id);
        else {
            // Create default location
            try {
                const loc = await payload.create({
                    collection: 'locations',
                    data: {
                        name: 'Main Branch',
                        slug: 'main',
                        address: 'Imported Address',
                        phone: '0000000000',
                        email: 'info@ivyspa.com',
                        isActive: true
                    }
                });
                defaultLocationId = String(loc.id);
            } catch (e) { console.error("Could not create default location", e); }
        }

        let processed = 0;
        let created = 0;
        let failed = 0;

        for (const row of records) {
            processed++;
            if (processed % 50 === 0) console.log(`   Processing sale ${processed}/${records.length}...`);

            try {
                const data = await adapter.transformOrder(row, customerMap);

                // Inject IDs
                data.items = data.items.map((item: any) => {
                    if (item._needsPlaceholderId) {
                        delete item._needsPlaceholderId;
                        item.service = placeholderServiceId;
                    }
                    return item;
                });

                if (!data.paymentMethod && defaultPaymentMethodId) data.paymentMethod = defaultPaymentMethodId;
                if (!data.location && defaultLocationId) data.location = defaultLocationId;

                // Basic validation
                if (!data.items[0]?.service) {
                    console.warn(`Skipping sale ${processed}: No service ID (placeholder creation likely failed). PlaceholderID: '${placeholderServiceId}'`);
                    failed++;
                    continue;
                }

                await payload.create({
                    collection: 'orders',
                    data: data,
                });
                created++;

            } catch (err: any) {
                console.warn(`Error importing sale row ${processed}:`);
                if (err.data && err.data.errors) {
                    console.warn(JSON.stringify(err.data.errors, null, 2));
                } else {
                    console.warn(err);
                }
                failed++;
            }
        }
        console.log(`🎉 Sales Import Finished: ${created} orders created, ${failed} failed.`);
    } else {
        console.warn(`⚠️ Sales file not found at: ${salesPath}`);
    }

    console.log('✅ Migration process completed.');
    process.exit(0);
}

migrateMangoMint();
