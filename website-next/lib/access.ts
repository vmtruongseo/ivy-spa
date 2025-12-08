import { Access, FieldAccess, Payload } from 'payload';
import { User } from '@/payload-types';

const getRoleSlugs = async (user: User, payload: Payload): Promise<string[]> => {
  if (!user || !user.roles) return [];
  
  let roles = user.roles as any[];
  
  // If roles are IDs (strings), fetch the full role objects
  if (roles.length > 0 && typeof roles[0] === 'string') {
    try {
      const foundRoles = await payload.find({
        collection: 'roles',
        where: {
          id: {
            in: roles,
          },
        },
        pagination: false,
        overrideAccess: true,
      });
      roles = foundRoles.docs;
    } catch (error) {
      console.error('Error fetching roles in access control:', error);
      return [];
    }
  }

  return roles.map((role: any) => {
    if (typeof role === 'string') return ''; // Should not happen after fetch
    return role.slug;
  }).filter(Boolean);
};

const getUserPermissions = async (user: User, payload: Payload): Promise<string[]> => {
  if (!user || !user.roles) return [];
  
  let roles = user.roles as any[];
  
  // If roles are IDs (strings), fetch the full role objects
  if (roles.length > 0 && typeof roles[0] === 'string') {
    try {
      const foundRoles = await payload.find({
        collection: 'roles',
        where: {
          id: {
            in: roles,
          },
        },
        pagination: false,
        overrideAccess: true,
      });
      roles = foundRoles.docs;
    } catch (error) {
      console.error('Error fetching roles in access control:', error);
      return [];
    }
  }

  const permissions = new Set<string>();
  roles.forEach((role: any) => {
    if (role.permissions && Array.isArray(role.permissions)) {
      role.permissions.forEach((p: string) => permissions.add(p));
    }
  });

  return Array.from(permissions);
};

export const hasPermission = (permission: string): Access => async ({ req: { user, payload } }) => {
  if (!user) return false;
  
  // Super Admin bypass
  const roles = await getRoleSlugs(user, payload);
  if (roles.includes('super-admin') || roles.includes('admin') || roles.includes('super-manager')) return true;

  const permissions = await getUserPermissions(user, payload);
  return permissions.includes(permission);
};

export const isAdmin: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);
  return roles.includes('super-admin') || roles.includes('admin') || roles.includes('super-manager');
};

export const isBranchManager: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);
  return roles.includes('branch-manager');
};

export const isAdminOrManager: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);
  return roles.includes('super-admin') || roles.includes('admin') || roles.includes('super-manager') || roles.includes('branch-manager');
};

export const isMedicalStaff: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);
  return roles.includes('doctor') || roles.includes('nurse') || roles.includes('therapist');
};

export const isAuthenticated: Access = ({ req: { user } }) => {
  return Boolean(user);
};

export const hasLocationAccess: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);
  
  // Super Admins can access everything
  if (roles.includes('super-admin') || roles.includes('admin') || roles.includes('super-manager')) return true;

  // Branch Managers and Staff are scoped to their location
  if (user.location) {
    return {
      location: {
        equals: typeof user.location === 'string' ? user.location : user.location.id,
      },
    };
  }

  // If no location assigned, deny access (fail safe)
  return false;
};

export const isSelfOrAdmin: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);
  
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  return {
    id: {
      equals: user.id,
    },
  };
};

export const isSelfOrHasLocationAccess: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);

  // Super Admins
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  // Branch Managers / Staff -> Location Scope
  if (user.location && (roles.includes('branch-manager') || roles.includes('receptionist') || roles.includes('staff') || roles.includes('doctor') || roles.includes('nurse'))) {
    return {
      location: {
        equals: typeof user.location === 'string' ? user.location : user.location.id,
      },
    } as any;
  }

  // Customers -> Own Data
  return {
    'customer.user': {
      equals: user.id,
    },
  } as any;
};

export const isSelfCustomer: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);
  
  // Staff/Admin can read all (or we could scope to location, but Customers are global usually)
  if (roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse', 'receptionist'].includes(r))) return true;

  // Customer can read their own record
  return {
    user: {
      equals: user.id,
    },
  };
};

export const canReadOrders: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);

  // Super Admin / Admin
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  // Branch Managers / Staff -> Location Scope
  if (user.location && roles.some(r => ['branch-manager', 'receptionist', 'staff', 'doctor', 'nurse'].includes(r))) {
    return {
      location: {
        equals: typeof user.location === 'string' ? user.location : user.location.id,
      },
    } as any;
  }

  // Customers -> Own Data
  // Check both customerInfo.user (Group) and customer.user (Relationship)
  return {
    or: [
      {
        'customerInfo.user': {
          equals: user.id,
        },
      },
      {
        'customer.user': {
          equals: user.id,
        },
      },
    ],
  } as any;
};

export const canReadBeautyJourneys: Access = async ({ req: { user, payload } }) => {
  // Public access to public journeys
  const publicAccess = {
    isPublic: {
      equals: true,
    },
  };

  if (!user) return publicAccess;

  const roles = await getRoleSlugs(user, payload);

  // Staff/Admin can read all
  if (roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse', 'receptionist'].includes(r))) return true;

  // Customer can read their own journeys OR public ones
  return {
    or: [
      publicAccess,
      {
        'customer.user': {
          equals: user.id,
        },
      },
    ],
  } as any;
};

export const canReadNotifications: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);

  // Admin can read all
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  return {
    or: [
      {
        targetType: {
          equals: 'broadcast',
        },
      },
      {
        and: [
          { targetType: { equals: 'role' } },
          { targetRoles: { in: roles } },
        ],
      },
      {
        and: [
          { targetType: { equals: 'user' } },
          { targetUsers: { equals: user.id } }, // 'equals' checks if array contains value
        ],
      },
    ],
  } as any;
};

export const canManageOwnSubscriptions: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  return {
    user: {
      equals: user.id,
    },
  } as any;
};

export const canReadMedicalRecords: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);

  // Staff/Admin can read all
  if (roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse', 'receptionist'].includes(r))) return true;

  // Customer -> Own Data
  return {
    'customer.user': {
      equals: user.id,
    },
  } as any;
};

export const canReadUsers: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);

  // Super Admin / Admin
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  // Staff/Managers can read all Customers (Global CRM)
  // And anyone in their location (Staff/Colleagues)
  if (roles.some(r => ['branch-manager', 'receptionist', 'doctor', 'nurse', 'staff'].includes(r))) {
    const orConditions: any[] = [
      {
        roles: {
          contains: 'customer',
        },
      },
      {
        id: {
          equals: user.id,
        },
      },
    ];

    if (user.location) {
      orConditions.push({
        location: {
          equals: typeof user.location === 'string' ? user.location : user.location.id,
        },
      });
    }

    return {
      or: orConditions,
    } as any;
  }

  // Customers can only read themselves
  return {
    id: {
      equals: user.id,
    },
  };
};

export const canReadRosters: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  if (roles.includes('branch-manager')) {
    if (!user.location) return false;
    return {
      location: {
        equals: typeof user.location === 'string' ? user.location : user.location.id,
      },
    } as any;
  }

  // Staff can see their own rosters
  return {
    staff: {
      equals: user.id,
    },
  } as any;
};

export const canReadStockMovements: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  if (roles.includes('branch-manager') && user.location) {
    const locationId = typeof user.location === 'string' ? user.location : user.location.id;
    return {
      or: [
        {
          fromLocation: {
            equals: locationId,
          },
        },
        {
          toLocation: {
            equals: locationId,
          },
        },
        {
          location: { // For adjustments/inbound/outbound if they use a single location field
             equals: locationId
          }
        }
      ],
    } as any;
  }

  return false;
};

export const isStaff: Access = async ({ req: { user, payload } }) => {
  if (!user) return false;
  const roles = await getRoleSlugs(user, payload);
  const staffRoles = ['super-admin', 'admin', 'branch-manager', 'receptionist', 'doctor', 'nurse', 'therapist', 'staff'];
  return roles.some(role => staffRoles.includes(role));
};
