import { User } from '@/payload-types';

export const checkPermission = (user: User | null | undefined, permission: string): boolean => {
  if (!user || !user.roles) return false;

  const roles = user.roles as any[];

  // Check for Super Admin role slug (bypass)
  const isSuperAdmin = roles.some(r => (typeof r === 'string' ? r === 'super-admin' : r.slug === 'super-admin'));
  if (isSuperAdmin) return true;

  // Check permissions
  return roles.some(role => {
    if (typeof role === 'string') return false; // Can't check permissions on ID
    return role.permissions?.includes(permission);
  });
};
