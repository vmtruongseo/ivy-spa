
import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { contentBlocks } from '@/modules/content/blocks/registry';
import { SectionBlock } from '@/components/blocks/SectionBlock'; // Import from frontend to compare? No, registry uses backend block.

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // 1. Inspect Registry State
        // We import 'contentBlocks' directly from the module that defined it.
        const sectionBlock: any = contentBlocks.find((b: any) => b.slug === 'section');
        let sectionConfigStatus = 'Not Found';
        let allowedBlocksCount = 0;

        // Check duplication
        const duplicateMap = contentBlocks.reduce((acc: any, b: any) => {
            acc[b.slug] = (acc[b.slug] || 0) + 1;
            return acc;
        }, {});
        const duplicates = Object.keys(duplicateMap).filter(slug => duplicateMap[slug] > 1);

        if (sectionBlock) {
            const cols = sectionBlock.fields.find((f: any) => f.name === 'columns');
            const content = cols?.fields?.find((f: any) => f.name === 'content');
            if (content) {
                sectionConfigStatus = 'Found';
                allowedBlocksCount = content.blocks?.length || 0;
            }
        }

        return NextResponse.json({
            registry: {
                totalBlocks: contentBlocks.length,
                duplicates,
                sectionBlockFound: !!sectionBlock,
                allowedNestedBlocks: allowedBlocksCount,
                status: sectionConfigStatus
            }
        });

    } catch (error) {
        return NextResponse.json({ error: String(error), stack: (error as Error).stack }, { status: 500 });
    }
}
