import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';
import type { User } from '@/payload-types';
import { STAFF } from '@/data/staff';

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

  // 2. Ensure Locations Exist
  const LOCATIONS = [
    { name: 'IVY Scarborough', slug: 'scarborough' },
    { name: 'IVY Woodbridge', slug: 'woodbridge' },
    { name: 'IVY Thornhill', slug: 'thornhill' },
  ];
  const locationMap: Record<string, string> = {};
  
  for (const loc of LOCATIONS) {
     const existing = await payload.find({
         collection: 'locations',
         where: { slug: { equals: loc.slug } }
     });
     if (existing.docs.length > 0) {
         locationMap[loc.slug] = existing.docs[0].id;
     } else {
         const newLoc = await payload.create({
             collection: 'locations',
             data: { 
               name: loc.name, 
               address: {
                 street: 'TBD',
                 city: 'Toronto',
                 province: 'ON',
                 country: 'Canada',
                 full: 'TBD'
               },
               phone: 'TBD', 
               email: 'info@ivyspa.com' 
             }
         });
         locationMap[loc.slug] = newLoc.id;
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
  ];

  const results = [];

  const createRichText = (text: string) => ({
    root: {
      children: [
        {
          children: [
            {
              detail: 0,
              format: 0,
              mode: "normal" as const,
              style: "",
              text: text,
              type: "text",
              version: 1
            }
          ],
          direction: "ltr" as const,
          format: "" as const,
          indent: 0,
          type: "paragraph",
          version: 1
        }
      ],
      direction: "ltr" as const,
      format: "" as const,
      indent: 0,
      type: "root",
      version: 1
    }
  });

  // Helper to map staff ID to system roles
  const getSystemRoles = (staffId: string): string[] => {
    switch (staffId) {
      case 'ivy-nguyen': return ['admin', 'branch-manager'];
      case 'thanh-phan': return ['branch-manager'];
      case 'johnny-nguyen': return ['doctor'];
      default: return ['staff', 'therapist'];
    }
  };

  // Process STAFF from data/staff.ts
  for (const staff of STAFF) {
    try {
      const email = `${staff.id.replace(/-/g, '.')}@ivyspa.com`;
      const password = 'password123';
      const roles = getSystemRoles(staff.id);
      const roleIds = roles.map(slug => roleMap[slug]).filter(Boolean);
      
      // Create/Update User
      let userId = null;
      const existingUser = await payload.find({ collection: 'users', where: { email: { equals: email } } });
      if (existingUser.docs.length > 0) {
          userId = existingUser.docs[0].id;
          await payload.update({ collection: 'users', id: userId, data: { password: password, roles: roleIds, name: staff.name } });
          results.push({ email: email, status: 'user_updated' });
      } else {
          const newUser = await payload.create({ collection: 'users', data: { email: email, password: password, roles: roleIds, name: staff.name } });
          userId = newUser.id;
          results.push({ email: email, status: 'user_created' });
      }

      // Create/Update Staff
      const existingStaff = await payload.find({ collection: 'staff', where: { email: { equals: email } } });
      
      const staffData = {
          name: staff.name,
          email: email,
          roles: roleIds,
          title: staff.title,
          bio: createRichText(staff.bio),
          imageUrl: staff.avatar,
          specialties: staff.specialties.map(s => ({ specialty: s })),
          experience: staff.experience,
          education: staff.education || '',
          languages: staff.languages.map(l => ({ language: l })),
          certifications: (staff.certifications || []).map(c => ({ certification: c })),
          achievements: (staff.achievements || []).map(a => ({ achievement: a })),
          order: staff.displayOrder,
          location: staff.locations.length > 0 ? locationMap[staff.locations[0]] : null,
      };

      if (existingStaff.docs.length > 0) {
          await payload.update({ collection: 'staff', id: existingStaff.docs[0].id, data: staffData });
          results.push({ email: email, status: 'staff_updated' });
      } else {
          await payload.create({ collection: 'staff', data: staffData });
          results.push({ email: email, status: 'staff_created' });
      }

    } catch (e) {
        console.error(e);
        results.push({ email: staff.name, error: (e as Error).message });
    }
  }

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
