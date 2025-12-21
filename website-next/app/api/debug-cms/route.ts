
import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { contentBlocks } from '@/modules/content/blocks/registry';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // 1. Inspect Registry State
        const sectionBlock: any = contentBlocks.find((b: any) => b.slug === 'section');
        let sectionConfigStatus = 'Not Found';
        let allowedBlocksCount = 0;

        if (sectionBlock) {
            const cols = sectionBlock.fields.find((f: any) => f.name === 'columns');
            const content = cols?.fields?.find((f: any) => f.name === 'content');
            if (content) {
                sectionConfigStatus = 'Found';
                allowedBlocksCount = content.blocks?.length || 0;
            }
        }

        // 2. Inspect Data
        const payload = await getPayloadClient();
        const result = await payload.find({
            collection: 'pages',
            where: { slug: { equals: 'contact' } },
            depth: 5,
            draft: true,
            locale: 'all', // Get all locales to see what's happening
        });

        const page = result.docs[0];

        return NextResponse.json({
            registry: {
                sectionBlockFound: !!sectionBlock,
                allowedNestedBlocks: allowedBlocksCount,
                status: sectionConfigStatus
            },
            pageData: {
                title: page?.title,
                id: page?.id,
                layoutLength: page?.layout?.length,
                // layoutBlob: page?.layout // Uncomment if needed, but might be huge
            }
        });

    } catch (error) {
        return NextResponse.json({ error: String(error), stack: (error as Error).stack }, { status: 500 });
    }
}
