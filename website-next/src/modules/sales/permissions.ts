export const SALES_PERMISSIONS = {
  ORDERS_READ: 'sales:orders:read',
  ORDERS_CREATE: 'sales:orders:create',
  ORDERS_DELETE: 'sales:orders:delete',
  POS_ACCESS: 'sales:pos:access',
  DISCOUNT_CUSTOM: 'sales:discount:custom',
  REFUND_APPROVE: 'sales:refund:approve',
  TIPS_READ: 'sales:tips:read',
  TIPS_MANAGE: 'sales:tips:manage',
} as const;
