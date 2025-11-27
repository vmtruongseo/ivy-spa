export const CRM_PERMISSIONS = {
  CUSTOMERS_READ: 'crm:customers:read',
  CUSTOMERS_CREATE: 'crm:customers:create',
  CUSTOMERS_UPDATE: 'crm:customers:update',
  CUSTOMERS_DELETE: 'crm:customers:delete',
  CUSTOMERS_VIEW_SENSITIVE: 'crm:customers:view_sensitive', // Phone, Email
} as const;
