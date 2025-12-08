export const CRM_PERMISSIONS = {
  CUSTOMERS_READ: 'crm:customers:read',
  CUSTOMERS_CREATE: 'crm:customers:create',
  CUSTOMERS_UPDATE: 'crm:customers:update',
  CUSTOMERS_DELETE: 'crm:customers:delete',
  CUSTOMERS_VIEW_SENSITIVE: 'crm:customers:view_sensitive', // Phone, Email
  MEMBERSHIPS_READ: 'crm:memberships:read',
  MEMBERSHIPS_MANAGE: 'crm:memberships:manage',
  BEAUTY_JOURNEYS_READ: 'crm:beauty_journeys:read',
  BEAUTY_JOURNEYS_MANAGE: 'crm:beauty_journeys:manage',
} as const;
