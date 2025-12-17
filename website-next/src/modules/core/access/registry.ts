import { SALES_PERMISSIONS } from '../../sales/permissions';
import { EMR_PERMISSIONS } from '../../emr/permissions';
import { SERVICE_OPS_PERMISSIONS } from '../../service-ops/permissions';
import { CRM_PERMISSIONS } from '../../crm/permissions';
import { CONTENT_PERMISSIONS } from '../../content/permissions';
import { MARKETING_PERMISSIONS } from '../../marketing/permissions';
import { SUPPORT_PERMISSIONS } from '../../support/permissions';
import { ANALYTICS_PERMISSIONS } from '../../analytics/permissions';
import { NFC_PERMISSIONS } from '../../nfc/permissions';

// Flattened list for validation
export const ALL_PERMISSIONS = [
  ...Object.values(SALES_PERMISSIONS),
  ...Object.values(EMR_PERMISSIONS),
  ...Object.values(SERVICE_OPS_PERMISSIONS),
  ...Object.values(CRM_PERMISSIONS),
  ...Object.values(CONTENT_PERMISSIONS),
  ...Object.values(MARKETING_PERMISSIONS),
  ...Object.values(SUPPORT_PERMISSIONS),
  ...Object.values(ANALYTICS_PERMISSIONS),
  ...Object.values(NFC_PERMISSIONS),
];

// Grouped for UI Matrix
export const PERMISSION_GROUPS = [
  {
    label: 'Sales & POS',
    module: 'sales',
    permissions: Object.values(SALES_PERMISSIONS)
  },
  {
    label: 'Electronic Medical Records',
    module: 'emr',
    permissions: Object.values(EMR_PERMISSIONS)
  },
  {
    label: 'Service Operations',
    module: 'service-ops',
    permissions: Object.values(SERVICE_OPS_PERMISSIONS)
  },
  {
    label: 'CRM',
    module: 'crm',
    permissions: Object.values(CRM_PERMISSIONS)
  },
  {
    label: 'Content Management',
    module: 'content',
    permissions: Object.values(CONTENT_PERMISSIONS)
  },
  {
    label: 'Marketing',
    module: 'marketing',
    permissions: Object.values(MARKETING_PERMISSIONS)
  },
  {
    label: 'Support',
    module: 'support',
    permissions: Object.values(SUPPORT_PERMISSIONS)
  },
  {
    label: 'Analytics & Finance',
    module: 'analytics',
    permissions: Object.values(ANALYTICS_PERMISSIONS)
  },
  {
    label: 'NFC Management',
    module: 'nfc',
    permissions: Object.values(NFC_PERMISSIONS)
  },
];
