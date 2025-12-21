import { getPayloadClient } from '@/lib/payload';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    console.log("Fetching FAQs...");
    try {
        const { searchParams } = new URL(req.url);
        const locale = searchParams.get('locale') || 'en';

        const payload = await getPayloadClient();
        const { docs } = await payload.find({
            collection: 'faqs',
            limit: 100,
            sort: 'order',
            locale: locale as 'en' | 'vi',
            fallbackLocale: 'en',
        });

        const serializeLexical = (node: any): string => {
            if (!node) return '';
            if (typeof node === 'string') return node;

            if (node.text) return node.text;

            if (node.children && Array.isArray(node.children)) {
                return node.children.map((child: any) => serializeLexical(child)).join('');
            }
            return '';
        };

        const sanitizedDocs = docs.map((doc: any) => {
            let answerHtml = 'Content available in app';

            // Handle Rich Text (Lexical)
            if (doc.answer && typeof doc.answer === 'object' && doc.answer.root) {
                // Simple serialization for Kiosk - just extract text
                // For a more robust solution, we'd use a proper Lexical to HTML converter
                answerHtml = serializeLexical(doc.answer.root);
            } else if (typeof doc.answer === 'string') {
                answerHtml = doc.answer;
            }

            return {
                id: doc.id,
                question: doc.question,
                answer: answerHtml,
                category: doc.category
            };
        });

        return NextResponse.json(sanitizedDocs);
    } catch (error) {
        console.error('Error fetching FAQs:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
