/**
 * Facebook OAuth Callback API Route
 * Handles access token verification and user session
 *
 * Created: 2025-12-16
 * @module marketing/connect/facebook
 */
import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

export async function POST(req: NextRequest) {
  try {
    const { accessToken } = await req.json();
    if (!accessToken) {
      return NextResponse.json({ error: 'Missing access token' }, { status: 400 });
    }

    // Verify access token with Facebook Graph API
    const response = await fetch(`https://graph.facebook.com/me?fields=id,name,email&access_token=${accessToken}`);
    const facebookUser = await response.json();

    if (facebookUser.error) {
      return NextResponse.json({ error: 'Invalid access token' }, { status: 401 });
    }

    // Get user from session or create/link account
    const payload = await getPayloadClient();

    // Find existing user by email
    let user;
    try {
      const users = await payload.find({
        collection: 'customers',
        where: { email: { equals: facebookUser.email } },
        limit: 1,
      });
      user = users.docs[0];
    } catch (e) {
      // Collection might not exist yet
    }

    if (!user) {
      // Create new customer
      try {
        user = await payload.create({
          collection: 'customers',
          data: {
            fullName: facebookUser.name,
            email: facebookUser.email,
            phone: 'N/A', // Facebook login doesn't provide phone
            // Add other fields as needed
          },
          draft: false,
        });
      } catch (e) {
        return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
      }
    }

    // TODO: Link Facebook account to user session
    // For now, just return success
    return NextResponse.json({ success: true, userId: user.id });
  } catch (error) {
    console.error('Facebook OAuth error:', error);
    return NextResponse.json({ error: 'OAuth error', details: error }, { status: 500 });
  }
}
