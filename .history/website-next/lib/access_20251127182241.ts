import { Access, FieldAccess } from 'payload';
import { User } from '@/payload-types';

const getRoleSlugs = (user: User): string[] => {
  if (!user || !user.roles) return [];
  return (user.roles as any[]).map((role: any) => {
    if (typeof role === 'string') return role;
    return role.slug;
  }).filter(Boolean);
};

export const isAdmin: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);
  return roles.includes('super-admin') || roles.includes('admin') || roles.includes('super-manager');
};

export const isBranchManager: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);
  return roles.includes('branch-manager');
};

export const isAuthenticated: Access = ({ req: { user } }) => {
  return Boolean(user);
};

export const hasLocationAccess: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);
  
  // Super Admins can access everything
  if (roles.includes('super-admin') || roles.includes('admin') || roles.includes('super-manager')) return true;

  // Branch Managers and Staff are scoped to their location
  if (user.location) {
    return {
      location: {
        equals: user.location,
      },
    };
  }

  // If no location assigned, deny access (fail safe)
  return false;
};

export const isSelfOrAdmin: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);
  
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  return {
    id: {
      equals: user.id,
    },
  };
};

export const isSelfOrHasLocationAccess: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);

  // Super Admins
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  // Branch Managers / Staff -> Location Scope
  if (user.location && (roles.includes('branch-manager') || roles.includes('receptionist') || roles.includes('staff') || roles.includes('doctor') || roles.includes('nurse'))) {
    return {
      location: {
        equals: user.location,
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

export const isSelfCustomer: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);
  
  // Staff/Admin can read all (or we could scope to location, but Customers are global usually)
  if (roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse', 'receptionist'].includes(r))) return true;

  // Customer can read their own record
  return {
    user: {
      equals: user.id,
    },
  };
};

export const canReadOrders: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);

  // Super Admin / Admin
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  // Branch Managers / Staff -> Location Scope
  if (user.location && roles.some(r => ['branch-manager', 'receptionist', 'staff', 'doctor', 'nurse'].includes(r))) {
    return {
      location: {
        equals: user.location,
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

export const canReadBeautyJourneys: Access = ({ req: { user } }) => {
  // Public access to public journeys
  const publicAccess = {
    isPublic: {
      equals: true,
    },
  };

  if (!user) return publicAccess;

  const roles = getRoleSlugs(user);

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

export const canReadNotifications: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);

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

export const canManageOwnSubscriptions: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  return {
    user: {
      equals: user.id,
    },
  } as any;
};

export const canReadMedicalRecords: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);

  // Staff/Admin can read all
  if (roles.some(r => ['super-admin', 'admin', 'branch-manager', 'staff', 'doctor', 'nurse', 'receptionist'].includes(r))) return true;

  // Customer -> Own Data
  return {
    'customer.user': {
      equals: user.id,
    },
  } as any;
};

export const canReadUsers: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);

  // Super Admin / Admin
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  // Staff/Managers can read all Customers (Global CRM)
  // And anyone in their location (Staff/Colleagues)
  if (roles.some(r => ['branch-manager', 'receptionist', 'doctor', 'nurse', 'staff'].includes(r))) {
    return {
      or: [
        {
          roles: {
            contains: 'customer',
          },
        },
        {
          location: {
            equals: user.location,
          },
        },
        {
          id: {
            equals: user.id,
          },
        },
      ],
    } as any;
  }

  // Customers can only read themselves
  return {
    id: {
      equals: user.id,
    },
  };
};

export const canReadRosters: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  if (roles.includes('branch-manager')) {
    return {
      location: {
        equals: user.location,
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

export const canReadStockMovements: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);
  if (roles.includes('super-admin') || roles.includes('admin')) return true;

  if (roles.includes('branch-manager') && user.location) {
    return {
      or: [
        {
          fromLocation: {
            equals: user.location,
          },
        },
        {
          toLocation: {
            equals: user.location,
          },
        },
        {
          location: { // For adjustments/inbound/outbound if they use a single location field
             equals: user.location
          }
        }
      ],
    } as any;
  }

  return false;
};

export const isStaff: Access = ({ req: { user } }) => {
  if (!user) return false;
  const roles = getRoleSlugs(user);
  const staffRoles = ['super-admin', 'admin', 'branch-manager', 'receptionist', 'doctor', 'nurse', 'therapist', 'staff'];
  return roles.some(role => staffRoles.includes(role));
};
