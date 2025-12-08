import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { executeCampaign } from '@/modules/marketing/actions/executeCampaign';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await getPayloadClient();
    const { user } = await payload.auth({ headers: await headers() });
    const { id } = await params;

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check permissions (Admin or Manager)
    const roles = (user.roles as string[]) || [];
    if (!roles.some(r => ['admin', 'manager', 'super-admin'].includes(r))) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Trigger execution (async, don't wait for full completion if it's long)
    // But for now, we await it to see errors in response
    await executeCampaign(id);

    return NextResponse.json({ success: true, message: 'Campaign execution started' });

  } catch (error) {
    console.error('Error sending campaign:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
