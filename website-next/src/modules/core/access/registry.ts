import { SALES_PERMISSIONS } from '../../sales/permissions';
import { EMR_PERMISSIONS } from '../../emr/permissions';
import { SERVICE_OPS_PERMISSIONS } from '../../service-ops/permissions';
import { CRM_PERMISSIONS } from '../../crm/permissions';

// Flattened list for validation
export const ALL_PERMISSIONS = [
  ...Object.values(SALES_PERMISSIONS),
  ...Object.values(EMR_PERMISSIONS),
  ...Object.values(SERVICE_OPS_PERMISSIONS),
  ...Object.values(CRM_PERMISSIONS),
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
];
