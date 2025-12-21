
import { getPayloadClient } from '../src/lib/payload';

async function debugPageData() {
    const payload = await getPayloadClient();
    // ID from user logs
    const pageId = '693874243333b33103d2de4d';

    try {
        const page = await payload.findByID({
            collection: 'pages',
            id: pageId,
            depth: 10,
        });

        console.log('Page Title:', page.title);

        if (page.layout) {
            console.log('Layout Blocks Found:', page.layout.length);
            page.layout.forEach((block: any, i: number) => {
                if (block.blockType === 'section') {
                    console.log(`[Block ${i}] Section Block Found`);
                    console.log('Layout:', block.layout);
                    console.log('Columns:', block.columns?.length);
                    block.columns?.forEach((col: any, colIndex: number) => {
                        console.log(`  Column ${colIndex} Content:`, col.content ? col.content.length : 0);
                        if (col.content) {
                            col.content.forEach((innerBlock: any) => {
                                console.log(`    - Inner Block: ${innerBlock.blockType}`);
                            });
                        }
                    });
                }
            });
        }

        process.exit(0);
    } catch (err) {
        console.error('Error fetching page:', err);
        process.exit(1);
    }
}

debugPageData();
