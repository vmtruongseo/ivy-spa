export const NFC_PERMISSIONS = {
  CARDS_READ: 'nfc:cards:read',
  CARDS_WRITE: 'nfc:cards:write', // Issue, Link, Unlink
  CARDS_DELETE: 'nfc:cards:delete',
  INVENTORY_MANAGE: 'nfc:inventory:manage', // Add physical cards
  TEMPLATES_MANAGE: 'nfc:templates:manage', // Design cards
  LOGS_READ: 'nfc:logs:read',
} as const;
