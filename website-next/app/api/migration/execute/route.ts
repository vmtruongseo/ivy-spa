import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { MangoMintAdapter } from '@/src/modules/migration/adapters/MangoMintAdapter';

export const dynamic = 'force-dynamic';
export const maxDuration = 300; // 5 minutes for large imports

export async function POST(req: NextRequest) {
    const encoder = new TextEncoder();

    const stream = new TransformStream();
    const writer = stream.writable.getWriter();

    const sendLog = async (message: string, progress?: number) => {
        const data = JSON.stringify({ log: message, progress }) + '\n';
        await writer.write(encoder.encode(data));
    };

    const sendError = async (message: string) => {
        const data = JSON.stringify({ error: message }) + '\n';
        await writer.write(encoder.encode(data));
    };

    // Process in background
    (async () => {
        try {
            const formData = await req.formData();
            const clientsFile = formData.get('clients') as File | null;
            const salesFile = formData.get('sales') as File | null;
            const source = formData.get('source') as string || 'mangomint';

            if (!clientsFile && !salesFile) {
                await sendError('No files provided');
                await writer.close();
                return;
            }

            const payload = await getPayloadClient();
            const adapter = new MangoMintAdapter();
            const customerMap = new Map<string, { id: string, phone?: string, email?: string }>();

            // Process Clients
            if (clientsFile) {
                await sendLog('Processing clients file...', 5);
                const text = await clientsFile.text();
                const records = await adapter.parseClients(text);
                await sendLog(`Found ${records.length} client records.`, 10);

                let processed = 0;
                let created = 0;
                let skipped = 0;

                for (const row of records) {
                    processed++;
                    if (processed % 20 === 0) {
                        const progress = 10 + Math.floor((processed / records.length) * 35);
                        await sendLog(`Processing client ${processed}/${records.length}...`, progress);
                    }

                    try {
                        const data = await adapter.transformCustomer(row);

                        if (!data.phone && !data.email) {
                            skipped++;
                            continue;
                        }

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
                            customerMap.set(data.fullName, {
                                id: String(existing.id),
                                phone: existing.phone,
                                email: existing.email
                            });
                            skipped++;
                        } else {
                            const newCustomer = await payload.create({
                                collection: 'customers',
                                data,
                            });
                            customerMap.set(data.fullName, {
                                id: String(newCustomer.id),
                                phone: newCustomer.phone || undefined,
                                email: newCustomer.email || undefined
                            });
                            created++;
                        }
                    } catch (err: any) {
                        await sendLog(`Error processing client: ${err.message}`);
                    }
                }

                await sendLog(`Clients done: ${created} created, ${skipped} skipped.`, 45);
            }

            // Process Sales
            if (salesFile) {
                await sendLog('Processing sales file...', 50);
                const text = await salesFile.text();
                const records = await adapter.parseSales(text);
                await sendLog(`Found ${records.length} sales records.`, 55);

                // Get/create placeholder service
                let placeholderServiceId = '';
                const services = await payload.find({
                    collection: 'services',
                    where: { slug: { equals: 'imported-service' } },
                    limit: 1,
                });
                if (services.docs.length > 0) {
                    placeholderServiceId = String(services.docs[0].id);
                } else {
                    const newService = await payload.create({
                        collection: 'services',
                        data: {
                            name: 'Imported Service',
                            slug: 'imported-service',
                            price: 0,
                            duration: 15,
                            classification: 'wellness',
                        } as any,
                    });
                    placeholderServiceId = String(newService.id);
                }

                // Get default payment method
                let defaultPaymentMethodId = '';
                const methods = await payload.find({ collection: 'payment-methods', limit: 1 });
                if (methods.docs.length > 0) defaultPaymentMethodId = String(methods.docs[0].id);

                // Get default location
                let defaultLocationId = '';
                const locations = await payload.find({ collection: 'locations', limit: 1 });
                if (locations.docs.length > 0) defaultLocationId = String(locations.docs[0].id);

                let processed = 0;
                let created = 0;
                let failed = 0;

                for (const row of records) {
                    processed++;
                    if (processed % 20 === 0) {
                        const progress = 55 + Math.floor((processed / records.length) * 40);
                        await sendLog(`Processing sale ${processed}/${records.length}...`, progress);
                    }

                    try {
                        const data = await adapter.transformOrder(row, customerMap);

                        data.items = data.items.map((item: any) => {
                            if (item._needsPlaceholderId) {
                                delete item._needsPlaceholderId;
                                item.service = placeholderServiceId;
                            }
                            return item;
                        });

                        if (!data.paymentMethod && defaultPaymentMethodId) data.paymentMethod = defaultPaymentMethodId;
                        if (!data.location && defaultLocationId) data.location = defaultLocationId;

                        await payload.create({
                            collection: 'orders',
                            data,
                        });
                        created++;
                    } catch (err: any) {
                        failed++;
                    }
                }

                await sendLog(`Sales done: ${created} created, ${failed} failed.`, 95);
            }

            await sendLog('Migration complete!', 100);
        } catch (error: any) {
            await sendError(`Critical error: ${error.message}`);
        } finally {
            await writer.close();
        }
    })();

    return new Response(stream.readable, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Transfer-Encoding': 'chunked',
        },
    });
}
