import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getPayload } from 'payload';
import config from '@payload-config';
import { searchEngine } from '@/modules/search/core/SearchEngine';
import { z } from 'zod';

const SearchSchema = z.object({
  q: z.string().min(1).max(100),
  context: z.enum(['public', 'admin']).default('public'),
  type: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
});

export const GET = async (req: NextRequest) => {
  try {
    // 1. Parse & Validate Input
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q');
    const contextParam = searchParams.get('context');
    const type = searchParams.get('type');
    const page = searchParams.get('page');
    const limit = searchParams.get('limit');

    const validation = SearchSchema.safeParse({ 
      q, 
      context: contextParam || 'public',
      type: type || undefined,
      page: page || 1,
      limit: limit || 10
    });

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: validation.error.format() },
        { status: 400 }
      );
    }

    const { q: query, context, type: filterType, page: pageNum, limit: limitNum } = validation.data;

    // 2. Authenticate
    const payload = await getPayload({ config });
    const { user } = await payload.auth({ headers: await headers() });

    // 3. Security Check: Admin context requires user
    if (context === 'admin' && !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 4. Execute Search
    const results = await searchEngine.execute(query, user, context, {
      type: filterType,
      page: pageNum,
      limit: limitNum
    });

    return NextResponse.json({ results });

  } catch (error) {
    console.error('Search API Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
};
