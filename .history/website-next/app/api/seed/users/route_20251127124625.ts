import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';
import type { User } from '@/payload-types';

export async function GET() {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ message: 'Not allowed in production' }, { status: 403 });
  }

  const payload = await getPayloadClient();

  const DEMO_USERS: Array<{
    email: string;
    password: string;
    name: string;
    roles: User['roles'];
  }> = [
    {
      email: 'admin@ivyspa.com',
      password: 'password123',
      name: 'Demo Admin',
      roles: ['admin'],
    },
    {
      email: 'super-manager@ivyspa.com',
      password: 'password123',
      name: 'Demo Super Manager',
      roles: ['super-manager'],
    },
    {
      email: 'manager@ivyspa.com',
      password: 'password123',
      name: 'Demo Manager',
      roles: ['branch-manager'],
    },
    {
      email: 'reception@ivyspa.com',
      password: 'password123',
      name: 'Demo Receptionist',
      roles: ['receptionist'],
    },
    {
      email: 'doctor@ivyspa.com',
      password: 'password123',
      name: 'Demo Doctor',
      roles: ['doctor'],
    },
    {
      email: 'nurse@ivyspa.com',
      password: 'password123',
      name: 'Demo Nurse',
      roles: ['nurse'],
    },
    {
      email: 'therapist@ivyspa.com',
      password: 'password123',
      name: 'Demo Therapist',
      roles: ['therapist'],
    },
    {
      email: 'staff@ivyspa.com',
      password: 'password123',
      name: 'Demo Staff',
      roles: ['staff'],
    },
  ];

  const results = [];

  for (const user of DEMO_USERS) {
    try {
      const existing = await payload.find({
        collection: 'users',
        where: {
          email: { equals: user.email },
        },
      });

      if (existing.docs.length > 0) {
        // Update existing user to ensure roles and password are correct
        await payload.update({
          collection: 'users',
          id: existing.docs[0].id,
          data: {
            password: user.password,
            roles: user.roles,
            name: user.name,
          },
        });
        results.push({ email: user.email, status: 'updated' });
        continue;
      }

      await payload.create({
        collection: 'users',
        data: user,
      });
      results.push({ email: user.email, status: 'created' });
    } catch (error) {
      console.error(`Failed to create user ${user.email}:`, error);
      results.push({ email: user.email, status: 'error', error: error });
    }
  }

  return NextResponse.json({ results });
}
