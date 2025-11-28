import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';
import type { User } from '@/payload-types';

export async function GET() {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ message: 'Not allowed in production' }, { status: 403 });
  }

  const payload = await getPayloadClient();

  // 1. Ensure Roles Exist
  const ROLES = [
    { name: 'Admin', slug: 'admin' },
    { name: 'Super Manager', slug: 'super-manager' },
    { name: 'Branch Manager', slug: 'branch-manager' },
    { name: 'Receptionist', slug: 'receptionist' },
    { name: 'Doctor', slug: 'doctor' },
    { name: 'Nurse', slug: 'nurse' },
    { name: 'Therapist', slug: 'therapist' },
    { name: 'Staff', slug: 'staff' },
    { name: 'Customer', slug: 'customer' },
  ];

  const roleMap: Record<string, string> = {};

  for (const role of ROLES) {
    const existingRole = await payload.find({
      collection: 'roles',
      where: { slug: { equals: role.slug } },
    });

    if (existingRole.docs.length > 0) {
      roleMap[role.slug] = existingRole.docs[0].id;
    } else {
      const newRole = await payload.create({
        collection: 'roles',
        data: role,
      });
      roleMap[role.slug] = newRole.id;
    }
  }

  const DEMO_USERS: Array<{
    email: string;
    password: string;
    name: string;
    roles: string[]; // Use slugs here, we will map to IDs
    title?: string;
  }> = [
    {
      email: 'admin@ivyspa.com',
      password: 'password123',
      name: 'Demo Admin',
      roles: ['admin'],
      title: 'Administrator',
    },
    {
      email: 'super-manager@ivyspa.com',
      password: 'password123',
      name: 'Demo Super Manager',
      roles: ['super-manager'],
      title: 'General Manager',
    },
    {
      email: 'manager@ivyspa.com',
      password: 'password123',
      name: 'Demo Manager',
      roles: ['branch-manager'],
      title: 'Branch Manager',
    },
    {
      email: 'reception@ivyspa.com',
      password: 'password123',
      name: 'Demo Receptionist',
      roles: ['receptionist'],
      title: 'Front Desk Coordinator',
    },
    {
      email: 'doctor@ivyspa.com',
      password: 'password123',
      name: 'Demo Doctor',
      roles: ['doctor'],
      title: 'Senior Dermatologist',
    },
    {
      email: 'nurse@ivyspa.com',
      password: 'password123',
      name: 'Demo Nurse',
      roles: ['nurse'],
      title: 'Registered Nurse',
    },
    {
      email: 'therapist@ivyspa.com',
      password: 'password123',
      name: 'Demo Therapist',
      roles: ['therapist'],
      title: 'Senior Therapist',
    },
    {
      email: 'staff@ivyspa.com',
      password: 'password123',
      name: 'Demo Staff',
      roles: ['staff'],
      title: 'Spa Associate',
    },
    {
      email: 'customer@ivyspa.com',
      password: 'password123',
      name: 'Demo Customer',
      roles: ['customer'],
    },
    {
      email: 'staff.a@ivyspa.com',
      password: 'password123',
      name: 'Staff A (Therapist)',
      roles: ['staff', 'therapist'],
      title: 'Therapist',
    },
    {
      email: 'staff.b@ivyspa.com',
      password: 'password123',
      name: 'Staff B (Nurse)',
      roles: ['staff', 'nurse'],
      title: 'Nurse',
    },
  ];

  const results = [];

  for (const user of DEMO_USERS) {
    try {
      // Map role slugs to IDs
      const roleIds = user.roles.map(slug => roleMap[slug]).filter(Boolean);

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
            roles: roleIds,
            name: user.name,
          },
        });
        results.push({ email: user.email, status: 'updated' });
      } else {
        await payload.create({
          collection: 'users',
          data: {
              ...user,
              roles: roleIds,
          },
        });
        results.push({ email: user.email, status: 'created' });
      }

      // Sync with Staff Collection if applicable
      const isStaffRole = user.roles.some(r => ['staff', 'therapist', 'nurse', 'doctor', 'branch-manager'].includes(r));
      if (isStaffRole) {
        const existingStaff = await payload.find({
          collection: 'staff',
          where: { email: { equals: user.email } },
        });

        if (existingStaff.docs.length === 0) {
          await payload.create({
            collection: 'staff',
            data: {
              name: user.name,
              email: user.email,
              roles: roleIds,
              title: user.title,
              // role: user.roles.join(', '), // Removed in favor of roles relationship
              // We need to map role slugs to IDs for the relationship
              // For seeding, we might skip this or fetch role IDs if critical
              // roles: [], // Placeholder or fetch IDs
              // Add default values for required fields if any
            },
          });
          results.push({ email: user.email, status: 'staff_created' });
        }
      }

    } catch (error) {
      console.error(`Failed to create user ${user.email}:`, error);
      results.push({ email: user.email, status: 'error', error: error });
    }
  }

  return NextResponse.json({ results });
}
