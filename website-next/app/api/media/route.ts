import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

export const dynamic = 'force-dynamic';

// GET /api/media - List media items
export async function GET(req: NextRequest) {
    try {
        const payload = await getPayloadClient();
        const { searchParams } = new URL(req.url);

        const limit = parseInt(searchParams.get('limit') || '12');
        const page = parseInt(searchParams.get('page') || '1');
        const sort = searchParams.get('sort') || '-createdAt';

        // Parse where query if present
        let where = {};
        const whereParam = searchParams.get('where');
        if (whereParam) {
            try {
                where = JSON.parse(whereParam);
            } catch {
                // Try URL-encoded object format from qs
                // For simplicity, handle basic 'or' queries for filename/alt search
            }
        }

        // Handle search from qs-serialized params
        const orFilename = searchParams.get('where[or][0][filename][like]');
        const orAlt = searchParams.get('where[or][1][alt][like]');
        if (orFilename || orAlt) {
            where = {
                or: [
                    ...(orFilename ? [{ filename: { like: orFilename } }] : []),
                    ...(orAlt ? [{ alt: { like: orAlt } }] : []),
                ],
            };
        }

        const result = await payload.find({
            collection: 'media',
            limit,
            page,
            sort,
            where: Object.keys(where).length > 0 ? where : undefined,
        });

        return NextResponse.json(result);
    } catch (error: any) {
        console.error('Error fetching media:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch media' },
            { status: 500 }
        );
    }
}

// POST /api/media - Upload new media
export async function POST(req: NextRequest) {
    try {
        const payload = await getPayloadClient();
        const formData = await req.formData();

        const file = formData.get('file') as File;
        const alt = formData.get('alt') as string || 'uploaded-image';

        if (!file) {
            return NextResponse.json(
                { error: 'No file provided' },
                { status: 400 }
            );
        }

        // Convert File to Buffer for Payload
        const buffer = Buffer.from(await file.arrayBuffer());

        const result = await payload.create({
            collection: 'media',
            data: {
                alt,
            },
            file: {
                data: buffer,
                mimetype: file.type,
                name: file.name,
                size: file.size,
            },
        });

        return NextResponse.json(result);
    } catch (error: any) {
        console.error('Error uploading media:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to upload media' },
            { status: 500 }
        );
    }
}
