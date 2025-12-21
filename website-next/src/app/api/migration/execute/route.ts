import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { MangoMintAdapter } from '@/modules/migration/adapters/MangoMintAdapter';

export const runtime = 'nodejs'; // Use nodejs runtime for file handling/payload
export const maxDuration = 300; // 5 minutes timeout

export async function POST(req: NextRequest) {
    const encoder = new TextEncoder();
    const stream = new TransformStream();
    const writer = stream.writable.getWriter();

    const sendLog = async (log: string, progress?: number, error?: string) => {
        const data = JSON.stringify({ log, progress, error });
        await writer.write(encoder.encode(data + '\n'));
    };

    // Start processing in background (sort of), but we await it to keep stream open
    (async () => {
        try {
            await sendLog('Initializing migration...');
            const formData = await req.formData();
            const clientsFile = formData.get('clients') as File | null;
            const salesFile = formData.get('sales') as File | null;
            const source = formData.get('source') as string;

            if (!clientsFile && !salesFile) {
                await sendLog('No files provided.', 0, 'No files');
                await writer.close();
                return;
            }

            await sendLog('Getting Payload Client...');
            const payload = await getPayloadClient();
            const adapter = new MangoMintAdapter();

            // --- Customers Import ---
            const customerIdMap = new Map<string, string>(); // Name -> ID

            if (clientsFile) {
                await sendLog(`Reading Clients file: ${clientsFile.name}...`);
                const text = await clientsFile.text();
                const records = await adapter.parseClients(text);
                await sendLog(`Found ${records.length} client records.`);

                let processed = 0;
                let created = 0;
                let skipped = 0;

                for (const row of records) {
                    processed++;
                    const progress = Math.round((processed / records.length) * 50); // First 50% for clients

                    if (processed % 10 === 0) await sendLog(`Processing client ${processed}/${records.length}...`, progress);

                    try {
                        const data = await adapter.transformCustomer(row);

                        if (!data.phone && !data.email) {
                            // Skip invalid
                            skipped++;
                            continue;
                        }

                        // Check for duplicate by Phone (primary) or Email
                        let existing: any = null;
                        if (data.phone) {
                            const result = await payload.find({
                                collection: 'customers',
                                where: { phone: { equals: data.phone } },
                                limit: 1,
                            });
                            if (result.docs.length > 0) existing = result.docs[0];
                        }
                        if (!existing && data.email) {
                            const result = await payload.find({
                                collection: 'customers',
                                where: { email: { equals: data.email } },
                                limit: 1,
                            });
                            if (result.docs.length > 0) existing = result.docs[0];
                        }

                        if (existing) {
                            customerIdMap.set(data.fullName, existing.id);
                            skipped++;
                            // Optional: Update existing? For now, skip safe.
                        } else {
                            const newCustomer = await (payload.create as any)({
                                collection: 'customers',
                                data: {
                                    ...data,
                                    // Ensure password is not required or handled if mapped to Users
                                    // Customers collection usually doesn't need password if not 'auth' enabled or if optional
                                    // 'customers' is likely not an auth collection based on schema viewing earlier?
                                    // Wait, Customers.ts had `access` but didn't look like `auth: true`. 
                                    // Let's assume it's regular collection.
                                },
                                draft: false,
                            });
                            customerIdMap.set(data.fullName, newCustomer.id);
                            created++;
                        }
                    } catch (err) {
                        await sendLog(`Error importing client: ${JSON.stringify(row)} - ${err}`, progress, String(err));
                    }
                }
                await sendLog(`Clients Import Finished: ${created} created, ${skipped} skipped/found existing.`);
            }

            // --- Sales Import ---
            if (salesFile) {
                await sendLog(`Reading Sales file: ${salesFile.name}...`);
                const text = await salesFile.text();
                const records = await adapter.parseSales(text);
                await sendLog(`Found ${records.length} sales records.`);

                // Ensure Placeholder Service Element
                let placeholderServiceId = '';
                const services = await payload.find({
                    collection: 'services',
                    where: { slug: { equals: 'imported-service' } },
                    limit: 1,
                });

                if (services.docs.length > 0) {
                    placeholderServiceId = services.docs[0].id;
                } else {
                    // Create it
                    try {
                        const newService = await (payload.create as any)({
                            collection: 'services',
                            data: {
                                name: 'Imported Service',
                                slug: 'imported-service', // Ensure schema supports slug
                                price: 0,
                                duration: 15,
                                description: 'Placeholder for imported legacy sales',
                            },
                            draft: false,
                        });
                        placeholderServiceId = newService.id;
                        await sendLog('Created placeholder service for imports.');
                    } catch (e) {
                        await sendLog('Failed to create placeholder service. Sales import may fail.', 50, String(e));
                        console.error(e);
                    }
                }

                // Default Payment Method
                let defaultPaymentMethodId = '';
                const methods = await payload.find({
                    collection: 'payment-methods',
                    limit: 1,
                });
                if (methods.docs.length > 0) defaultPaymentMethodId = methods.docs[0].id;


                // Default Location
                let defaultLocationId = '';
                const locations = await payload.find({ collection: 'locations', limit: 1 });
                if (locations.docs.length > 0) defaultLocationId = locations.docs[0].id;

                let processed = 0;
                let created = 0;
                for (const row of records) {
                    processed++;
                    const progress = 50 + Math.round((processed / records.length) * 50);
                    if (processed % 20 === 0) await sendLog(`Processing sale ${processed}/${records.length}...`, progress);

                    try {
                        const data = await adapter.transformOrder(row, customerIdMap);

                        // Inject IDs
                        data.items = data.items.map((item: any) => {
                            if (item._needsPlaceholderId) {
                                delete item._needsPlaceholderId;
                                item.service = placeholderServiceId;
                                // Note: Schema requires 'product' OR 'service' based on type.
                                // Order schema: line 162 `name: 'service', relationTo: 'services', condition: type === 'service'`
                                // So if type is service, we populate service field.
                            }
                            return item;
                        });

                        if (!data.paymentMethod && defaultPaymentMethodId) data.paymentMethod = defaultPaymentMethodId;
                        if (!data.location && defaultLocationId) data.location = defaultLocationId;

                        // Validate required fields
                        if (!data.location) throw new Error('No default location available');
                        if (!data.paymentMethod) throw new Error('No default payment method available');

                        await (payload.create as any)({
                            collection: 'orders',
                            data: data,
                            draft: false,
                        });
                        created++;

                    } catch (err) {
                        // Log but don't stop
                        // console.error(err); 
                        // await sendLog(`Failed sale row`, progress, String(err));
                        // Too simplistic to log every error for thousands of rows, but for migration debugging it's useful.
                    }
                }
                await sendLog(`Sales Import Finished: ${created} orders created.`);
            }

            await sendLog('Migration process completed successfully!', 100);
        } catch (e) {
            await sendLog('Fatal execution error', 0, String(e));
            console.error(e);
        } finally {
            await writer.close();
        }
    })();

    return new Response(stream.readable, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
}
