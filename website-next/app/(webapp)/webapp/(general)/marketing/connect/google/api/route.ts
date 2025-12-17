/**
 * Google OAuth Callback API Route
 * Handles credential verification and user session
 *
 * Created: 2025-12-16
 * @module marketing/connect/google
 */
import { NextRequest, NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';

export async function POST(req: NextRequest) {
  try {
    const { credential } = await req.json();
    if (!credential) {
      return NextResponse.json({ error: 'Missing credential' }, { status: 400 });
    }

    // Verify credential with Google API
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`);
    const googleUser = await response.json();

    if (googleUser.error) {
      return NextResponse.json({ error: 'Invalid credential' }, { status: 401 });
    }

    // Get user from session or create/link account
    const payload = await getPayloadClient();

    // Find existing user by email
    let user;
    try {
      const users = await payload.find({
        collection: 'customers',
        where: { email: { equals: googleUser.email } },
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
            fullName: googleUser.name,
            email: googleUser.email,
            phone: 'N/A', // Google login doesn't provide phone
            // Add other fields as needed
          },
          draft: false,
        });
      } catch (e) {
        return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
      }
    }

    // TODO: Link Google account to user session
    // For now, just return success
    return NextResponse.json({ success: true, userId: user.id });
  } catch (error) {
    console.error('Google OAuth error:', error);
    return NextResponse.json({ error: 'OAuth error', details: error }, { status: 500 });
  }
}
