import { getPayload } from 'payload';
import config from '../payload.config';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const STAFF_LIST = [
  { name: 'Tammy', title: 'Manager', schedule: 'Contact for availability' },
  { name: 'Rosy', title: 'Senior Therapist', schedule: 'Contact for availability' },
  { name: 'Tina', title: 'Therapist', schedule: 'Mon, Tue' },
  { name: 'Tran', title: 'Therapist', schedule: 'Mon, Tue, Fri, Sat, Sun' },
  { name: 'Uyen', title: 'Therapist', schedule: 'Contact for availability' },
  { name: 'Linh', title: 'Therapist', schedule: 'Tue, Wed, Thu, Fri, Sat, Sun' },
  { name: 'Tracy', title: 'Therapist', schedule: 'Thu' },
  { name: 'Tiffany Nguyen', title: 'Therapist', schedule: 'Mon, Wed, Thu, Fri' },
  { name: 'Clary', title: 'Therapist', schedule: 'Contact for availability' },
  { name: 'Tiffany Phan', title: 'Therapist', schedule: 'Contact for availability' },
  { name: 'Ivy', title: 'Therapist', schedule: 'Wed, Fri' },
  { name: 'Trang', title: 'Therapist', schedule: 'Wed' },
];

async function updateStaff() {
  const payload = await getPayload({ config });

  console.log('Starting Staff update...');

  // 1. Get existing staff to avoid duplicates or update them
  const existingStaff = await payload.find({
    collection: 'staff',
    limit: 100,
  });

  console.log(`Found ${existingStaff.totalDocs} existing staff members.`);

  // 2. Process each staff member
  for (const staffData of STAFF_LIST) {
    const existing = existingStaff.docs.find(
      (s) => s.name.toLowerCase() === staffData.name.toLowerCase()
    );

    if (existing) {
      console.log(`Updating staff: ${staffData.name}`);
      await payload.update({
        collection: 'staff',
        id: existing.id,
        data: {
          title: { en: staffData.title, vi: staffData.title }, // Assuming same title for now
          workingSchedule: { en: staffData.schedule, vi: staffData.schedule },
          // Ensure roles are set (required field)
          roles: existing.roles || [], 
        },
      });
    } else {
      console.log(`Creating staff: ${staffData.name}`);
      // We need a default role. Let's find a 'staff' role or create one.
      // For now, we'll assume a role ID or just skip if roles are strictly required and we don't have IDs.
      // But 'roles' is a relationship. We need an ID.
      
      // Let's fetch roles first
      const roles = await payload.find({
        collection: 'roles',
        where: {
            name: {
                equals: 'Staff'
            }
        }
      });
      
      let roleId = null;
      if (roles.docs.length > 0) {
          roleId = roles.docs[0].id;
      } else {
          // Create Staff role if not exists
          const newRole = await payload.create({
              collection: 'roles',
              data: {
                  name: 'Staff',
                  permissions: [] // Empty permissions for now
              }
          });
          roleId = newRole.id;
      }

      // Try creating with specific locale context
      await payload.create({
        collection: 'staff',
        data: {
          name: staffData.name,
          title: staffData.title,
          workingSchedule: staffData.schedule,
          roles: [roleId],
          email: `${staffData.name.toLowerCase().replace(' ', '.')}@ivybeauty.ca`,
        },
        req: {
            locale: 'en'
        } as any
      });
      
      // Then update the 'vi' locale
      const createdStaff = await payload.find({
          collection: 'staff',
          where: {
              name: {
                  equals: staffData.name
              }
          }
      });
      
      if (createdStaff.docs.length > 0) {
          await payload.update({
              collection: 'staff',
              id: createdStaff.docs[0].id,
              data: {
                  name: staffData.name,
                  title: staffData.title,
                  workingSchedule: staffData.schedule,
              },
              req: {
                  locale: 'vi'
              } as any
          });
      }
    }
  }

  console.log('Staff update complete.');
  process.exit(0);
}

updateStaff();
