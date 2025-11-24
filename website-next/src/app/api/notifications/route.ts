import { getPayload } from 'payload';
import configPromise from '@payload-config';
import { NextResponse } from 'next/server';
import { headers } from 'next/headers';

export async function GET(req: Request) {
  const payload = await getPayload({ config: configPromise });
  const headersList = await headers();
  const { user } = await payload.auth({ headers: headersList });

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Fetch recent notifications
    // Note: Querying inside JSON 'target' field depends on the DB adapter.
    // For MongoDB, we can use dot notation.
    
    const result = await payload.find({
      collection: 'notifications',
      where: {
        and: [
          {
            status: {
              equals: 'sent',
            },
          },
          {
            or: [
              {
                'target.broadcast': {
                  equals: true,
                },
              },
              {
                'target.userIds': {
                  contains: user.id,
                },
              },
              // Check for roles if user has roles
              ...(user.roles ? user.roles.map(role => ({
                'target.roles': {
                  contains: role,
                }
              })) : [])
            ],
          },
        ],
      },
      sort: '-sentAt',
      limit: 20,
    });

    return NextResponse.json({ notifications: result.docs });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
