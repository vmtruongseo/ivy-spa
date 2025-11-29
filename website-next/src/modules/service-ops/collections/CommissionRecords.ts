import { CollectionConfig } from 'payload';
import { isAdmin, isBranchManager, hasPermission } from '@/lib/access';
import { Access } from 'payload';
import { SERVICE_OPS_PERMISSIONS } from '../permissions';

console.error('!!! COMMISSION RECORDS MODULE LOADED !!!');

const canReadOwnCommission: Access = async ({ req: { user, payload } }) => {
  if (!user) {
    console.error('CommissionRecords Access: No user found in request');
    return false;
  }
  
  console.error('CommissionRecords Access Check Start:', { userId: user.id, email: user.email, roles: user.roles });

  // Check for explicit permission
  // @ts-ignore
  const hasExplicitPermission = await hasPermission(SERVICE_OPS_PERMISSIONS.COMMISSION_READ)({ req: { user, payload } });
  console.error('CommissionRecords Access: hasExplicitPermission:', hasExplicitPermission);

  if (hasExplicitPermission) return true;

  // @ts-ignore
  const admin = await isAdmin({ req: { user, payload } });
  // @ts-ignore
  const manager = await isBranchManager({ req: { user, payload } });

  console.error('CommissionRecords Access: admin:', admin, 'manager:', manager);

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

    console.error('CommissionRecords Access: Staff lookup result:', staff.docs.length > 0 ? 'Found' : 'Not Found');

    if (staff.docs.length > 0) {
      return {
        staff: {
          equals: staff.docs[0].id,
        },
      } as any;
    } else {
      console.error('CommissionRecords Access: No staff found, returning empty result');
      // Return empty result if no staff found
      return {
        id: {
          equals: '000000000000000000000000',
        },
      } as any;
    }
  } catch (error) {
    console.error('Error in canReadOwnCommission access control:', error);
    return {
      id: {
        equals: '000000000000000000000000',
      },
    } as any;
  }
};

export const CommissionRecords: CollectionConfig = {
  slug: 'commission-records',
  admin: {
    group: 'Finance',
    useAsTitle: 'id',
  },
  access: {
    read: canReadOwnCommission,
    create: isAdmin, 
    update: async (args) => (await isAdmin(args)) || (await isBranchManager(args)),
    delete: isAdmin,
  },
  fields: [
    { 
      name: 'staff', 
      type: 'relationship', 
      relationTo: 'staff', 
      required: true 
    },
    { 
      name: 'order', 
      type: 'relationship', 
      relationTo: 'orders', 
      required: true 
    },
    { 
      name: 'orderItemIndex', 
      type: 'number',
      admin: {
        description: 'Index of the item in the order items array'
      }
    }, 
    { 
      name: 'type', 
      type: 'select', 
      options: [
        { label: 'Service', value: 'service' },
        { label: 'Product', value: 'product' },
        { label: 'Course Sale', value: 'course_sale' }
      ] 
    },
    { 
      name: 'amount', 
      type: 'number', 
      required: true 
    }, 
    { 
      name: 'rateUsed', 
      type: 'number',
      admin: {
        description: 'Commission rate used at the time of sale (%)'
      }
    }, 
    { 
      name: 'saleValue', 
      type: 'number',
      admin: {
        description: 'Value of the item sold'
      }
    }, 
    { 
      name: 'status', 
      type: 'select', 
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Paid', value: 'paid' },
        { label: 'Voided', value: 'voided' }
      ],
      defaultValue: 'pending'
    },
    { 
      name: 'payoutDate', 
      type: 'date' 
    } 
  ]
};
