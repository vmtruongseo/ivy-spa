import { CollectionConfig } from 'payload';
import { isAdmin, isBranchManager, hasPermission } from '@/lib/access';
import { Access } from 'payload';
import { SALES_PERMISSIONS } from '../permissions';

console.error('!!! TIP RECORDS MODULE LOADED !!!');

const canReadOwnTips: Access = async ({ req }) => {
  const { user, payload } = req;
  // @ts-ignore
  const authHeader = req.headers.get ? req.headers.get('authorization') : req.headers['authorization'];
  console.error('TipRecords Access: Auth Header:', authHeader);

  if (!user) {
    console.error('TipRecords Access: No user found in request');
    return false;
  }
  
  console.error('TipRecords Access Check Start:', { userId: user.id, email: user.email, roles: user.roles });

  // Check for explicit permission
  // @ts-ignore
  const hasExplicitPermission = await hasPermission(SALES_PERMISSIONS.TIPS_READ)({ req: { user, payload } });
  console.error('TipRecords Access: hasExplicitPermission:', hasExplicitPermission);
  
  if (hasExplicitPermission) return true;

  // @ts-ignore
  const admin = await isAdmin({ req: { user, payload } });
  // @ts-ignore
  const manager = await isBranchManager({ req: { user, payload } });

  console.error('TipRecords Access: admin:', admin, 'manager:', manager);

  if (admin || manager) return true;

  try {
    const staff = await payload.find({
      collection: 'staff',
      where: {
        email: {
          equals: user.email,
        },
      },
      limit: 1,
      overrideAccess: true,
    });

    console.error('TipRecords Access: Staff lookup result:', staff.docs.length > 0 ? 'Found' : 'Not Found');

    if (staff.docs.length > 0) {
      return {
        staff: {
          equals: staff.docs[0].id,
        },
      } as any;
    } else {
      console.error('TipRecords Access: No staff found, returning empty result');
      // If no staff record found, return empty result instead of 403
      // This prevents the UI from crashing/showing error for users who are logged in but not linked to staff
      return {
        id: {
          equals: '000000000000000000000000',
        },
      } as any;
    }
  } catch (error) {
    console.error('Error in canReadOwnTips access control:', error);
    // Return empty result on error
    return {
      id: {
        equals: '000000000000000000000000',
      },
    } as any;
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
