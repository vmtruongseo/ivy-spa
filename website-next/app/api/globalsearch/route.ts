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
    
    // Try multiple auth methods to be robust
    let user = null;
    
    // Method A: Standard Payload Auth with Request
    try {
      const authResult = await payload.auth(req);
      user = authResult.user;
    } catch (e) {
      console.error('Auth Method A failed:', e);
    }

    // Method B: Explicit Header Parsing (Fallback)
    if (!user) {
      try {
        const headersList = await headers();
        const authResult = await payload.auth({ headers: headersList });
        user = authResult.user;
      } catch (e) {
        console.error('Auth Method B failed:', e);
      }
    }

    // Method C: Manual Token Verification (Last Resort)
    let methodCError = null;
    if (!user) {
      try {
        const authHeader = req.headers.get('authorization');
        if (authHeader) {
          let token = '';
          if (authHeader.startsWith('Bearer ')) {
            token = authHeader.substring(7);
          } else if (authHeader.startsWith('JWT ')) {
            token = authHeader.substring(4);
          }

          if (token) {
            // Verify token manually using payload secret
            // Note: This is a fallback if payload.auth fails for some reason
            // We need to decode it to get the user ID
            const jwt = (await import('jsonwebtoken')).default;
            const decoded = jwt.verify(token, payload.secret) as any;
            
            if (decoded && decoded.id) {
               user = await payload.findByID({
                  collection: 'users',
                  id: decoded.id,
               });
               console.log('Auth Method C (Manual) Success:', user ? user.email : 'User not found');
            }
          }
        }
      } catch (e: any) {
         console.error('Auth Method C failed:', e);
         methodCError = e.message;
      }
    }

    // 3. Security Check: Admin context requires user
    if (context === 'admin' && !user) {
      const authHeader = req.headers.get('authorization');
      return NextResponse.json(
        { 
          error: 'Unauthorized',
          debug: {
            headerReceived: !!authHeader,
            headerPrefix: authHeader ? authHeader.split(' ')[0] : null,
            tokenLength: authHeader ? authHeader.length : 0,
            envSecretSet: !!process.env.PAYLOAD_SECRET,
            payloadSecret: payload.secret ? 'Set' : 'Unset',
            methodCError: methodCError
          }
        },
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
