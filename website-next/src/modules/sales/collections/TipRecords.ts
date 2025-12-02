import { CollectionConfig } from 'payload';
import { isAdmin, isBranchManager, hasPermission } from '@/lib/access';
import { Access } from 'payload';
import { SALES_PERMISSIONS } from '../permissions';

const canReadOwnTips: Access = async ({ req }) => {
  const { user, payload } = req;

  if (!user) {
    return false;
  }
  
  // 1. Admins and Managers can read all
  const adminAccess = await isAdmin({ req });
  const managerAccess = await isBranchManager({ req });
  
  if (adminAccess || managerAccess) {
    return true;
  }

  // 2. Check for explicit permission
  // @ts-ignore
  const hasExplicitPermission = await hasPermission(SALES_PERMISSIONS.TIPS_READ)({ req: { user, payload } });
  if (hasExplicitPermission) return true;

  // 3. Staff can only read their own tips
  try {
    if (!user.email) {
      return {
        id: {
          equals: '000000000000000000000000',
        },
      } as any;
    }

    // Find the staff profile linked to this user
    const staff = await payload.find({
      collection: 'staff',
      where: {
        email: {
          equals: user.email,
        },
      },
      limit: 1,
      overrideAccess: true, // Important: bypass access control to find staff
    });

    if (staff.docs.length > 0) {
      return {
        staff: {
          equals: staff.docs[0].id,
        },
      } as any;
    }
    
    // If no staff profile found, deny access (or return empty)
    return {
      id: {
        equals: '000000000000000000000000',
      },
    } as any;

  } catch (error) {
    console.error('Error in canReadOwnTips access control:', error);
    return false;
  }
};

export const TipRecords: CollectionConfig = {
  slug: 'tip-records',
  admin: {
    group: 'Finance',
    useAsTitle: 'id',
  },
  access: {
    read: canReadOwnTips,
    create: isAdmin,
    update: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
    delete: isAdmin,
  },
  fields: [
    { 
      name: 'order', 
      type: 'relationship', 
      relationTo: 'orders', 
      required: true 
    },
    { 
      name: 'staff', 
      type: 'relationship', 
      relationTo: 'staff', 
      hasMany: true,
      admin: {
        description: 'Staff members who receive this tip'
      }
    }, 
    { 
      name: 'amount', 
      type: 'number', 
      required: true 
    },
    { 
      name: 'method', 
      type: 'select', 
      options: [
        { label: 'Cash (Staff kept)', value: 'cash' },
        { label: 'Digital (Spa held)', value: 'digital' }
      ], 
      required: true 
    },
    { 
      name: 'payoutStatus', 
      type: 'select', 
      options: [
        { label: 'Kept by Staff', value: 'kept_by_staff' },
        { label: 'Held by Spa', value: 'held_by_spa' },
        { label: 'Paid Out', value: 'paid_out' }
      ],
      defaultValue: 'held_by_spa' 
    },
    { 
      name: 'payoutDate', 
      type: 'date' 
    } 
  ]
};
