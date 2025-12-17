import { NFCCards } from '../collections/NFCCards'
import { NFCTemplates } from '../collections/NFCTemplates'
import { NFCLogs } from '../collections/NFCLogs'
import { NFCCardRequests } from '../collections/NFCCardRequests'
import { NFCShortLinks } from '../collections/NFCShortLinks'
import { NFC_PERMISSIONS } from '../permissions'

// Mock User types
type MockUser = {
  id: string
  email: string
  roles: Array<{
    slug: string
    permissions: string[]
  }>
}

const createMockUser = (roles: string[], permissions: string[] = []): MockUser => ({
  id: 'user-1',
  email: 'test@example.com',
  roles: roles.map(r => ({
    slug: r,
    permissions: permissions
  }))
})

// Helper to run access check
const checkAccess = async (
  collection: any,
  operation: 'read' | 'create' | 'update' | 'delete',
  user: MockUser | null
) => {
  const accessFn = collection.access?.[operation]
  if (!accessFn) return true // Default to true if not defined (Payload default is usually true for admin, but we want to test our restrictions)
  
  // Mock Payload Request
  const req = {
    user,
    payload: {} as any // We don't need payload for hasPermission if roles are fully populated
  }

  return await accessFn({ req })
}

describe('NFC Module RBAC', () => {
  const adminUser = createMockUser(['admin'])
  const managerWithNFC = createMockUser(['branch-manager'], [
    NFC_PERMISSIONS.CARDS_READ,
    NFC_PERMISSIONS.CARDS_WRITE,
    NFC_PERMISSIONS.CARDS_DELETE,
    NFC_PERMISSIONS.TEMPLATES_MANAGE,
    NFC_PERMISSIONS.LOGS_READ
  ])
  const staffWithRead = createMockUser(['staff'], [NFC_PERMISSIONS.CARDS_READ])
  const staffNoAccess = createMockUser(['staff'], [])
  const anonymous = null

  describe('NFCCards Collection', () => {
    it('should allow admin full access', async () => {
      expect(await checkAccess(NFCCards, 'read', adminUser)).toBe(true)
      expect(await checkAccess(NFCCards, 'create', adminUser)).toBe(true)
      expect(await checkAccess(NFCCards, 'update', adminUser)).toBe(true)
      expect(await checkAccess(NFCCards, 'delete', adminUser)).toBe(true)
    })

    it('should allow manager with permissions', async () => {
      expect(await checkAccess(NFCCards, 'read', managerWithNFC)).toBe(true)
      expect(await checkAccess(NFCCards, 'create', managerWithNFC)).toBe(true)
      expect(await checkAccess(NFCCards, 'update', managerWithNFC)).toBe(true)
      expect(await checkAccess(NFCCards, 'delete', managerWithNFC)).toBe(true)
    })

    it('should allow staff with read permission to read only', async () => {
      expect(await checkAccess(NFCCards, 'read', staffWithRead)).toBe(true)
      expect(await checkAccess(NFCCards, 'create', staffWithRead)).toBe(false)
      expect(await checkAccess(NFCCards, 'update', staffWithRead)).toBe(false)
      expect(await checkAccess(NFCCards, 'delete', staffWithRead)).toBe(false)
    })

    it('should deny staff without permissions', async () => {
      expect(await checkAccess(NFCCards, 'read', staffNoAccess)).toBe(false)
      expect(await checkAccess(NFCCards, 'create', staffNoAccess)).toBe(false)
    })

    it('should deny anonymous', async () => {
      expect(await checkAccess(NFCCards, 'read', anonymous)).toBe(false)
    })
  })

  describe('NFCTemplates Collection', () => {
    it('should require TEMPLATES_MANAGE permission', async () => {
      expect(await checkAccess(NFCTemplates, 'read', managerWithNFC)).toBe(true)
      expect(await checkAccess(NFCTemplates, 'create', managerWithNFC)).toBe(true)
      
      // Staff with only CARDS_READ should fail
      expect(await checkAccess(NFCTemplates, 'read', staffWithRead)).toBe(false)
    })
  })

  describe('NFCLogs Collection', () => {
    it('should be immutable (no create/update/delete via API)', async () => {
      expect(await checkAccess(NFCLogs, 'create', adminUser)).toBe(false)
      expect(await checkAccess(NFCLogs, 'update', adminUser)).toBe(false)
      expect(await checkAccess(NFCLogs, 'delete', adminUser)).toBe(false)
    })

    it('should allow reading with LOGS_READ', async () => {
      expect(await checkAccess(NFCLogs, 'read', managerWithNFC)).toBe(true)
      expect(await checkAccess(NFCLogs, 'read', staffWithRead)).toBe(false)
    })
  })

  describe('NFCShortLinks Collection', () => {
    it('should be publicly readable (for redirects)', async () => {
      expect(await checkAccess(NFCShortLinks, 'read', anonymous)).toBe(true)
    })

    it('should require CARDS_WRITE to manage', async () => {
      expect(await checkAccess(NFCShortLinks, 'create', managerWithNFC)).toBe(true)
      expect(await checkAccess(NFCShortLinks, 'create', staffWithRead)).toBe(false)
    })
  })
})
