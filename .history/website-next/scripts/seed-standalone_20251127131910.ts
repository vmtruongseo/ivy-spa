
import { getPayloadClient } from '../src/lib/payload';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function seed() {
  console.log('Starting seed...');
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
      console.log(`Role ${role.slug} exists: ${existingRole.docs[0].id}`);
    } else {
      const newRole = await payload.create({
        collection: 'roles',
        data: role,
      });
      roleMap[role.slug] = newRole.id;
      console.log(`Created role ${role.slug}: ${newRole.id}`);
    }
  }

  const DEMO_USERS = [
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
        console.log(`Updated user ${user.email}`);
        continue;
      }

      await payload.create({
        collection: 'users',
        data: {
            ...user,
            roles: roleIds,
        },
      });
      console.log(`Created user ${user.email}`);
    } catch (error) {
      console.error(`Failed to create user ${user.email}:`, error);
    }
  }
  console.log('Seed complete.');
  process.exit(0);
}

seed();
