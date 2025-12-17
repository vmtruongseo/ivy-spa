import { linkCard, getCardByUid } from '../actions/cardActions'

// Mock dependencies
const mockPayload = {
  find: jest.fn(),
  findByID: jest.fn(),
  update: jest.fn(),
  create: jest.fn(),
}

jest.mock('@/lib/payload', () => ({
  getPayloadClient: jest.fn(() => Promise.resolve(mockPayload)),
}))

jest.mock('next/cache', () => ({
  revalidatePath: jest.fn(),
}))

describe('cardActions', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('getCardByUid', () => {
    it('should return card if found', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [{ id: 'card-1', uid: 'UID123' }]
      })

      const result = await getCardByUid('UID123')
      expect(result).toEqual({ id: 'card-1', uid: 'UID123' })
      expect(mockPayload.find).toHaveBeenCalledWith(expect.objectContaining({
        where: { uid: { equals: 'UID123' } }
      }))
    })

    it('should return null if not found', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const result = await getCardByUid('UID_NOT_FOUND')
      expect(result).toBeNull()
    })
  })

  describe('linkCard', () => {
    it('should create new card if not exists', async () => {
      // Mock getCardByUid to return null (via find)
      mockPayload.find.mockResolvedValue({ docs: [] })
      
      await linkCard('cust-1', 'UID_NEW', 'token-123', 'customer')

      expect(mockPayload.create).toHaveBeenCalledWith(expect.objectContaining({
        collection: 'nfc-cards',
        data: expect.objectContaining({
          uid: 'UID_NEW',
          customer: { relationTo: 'customers', value: 'cust-1' }
        })
      }))
    })

    it('should update existing card', async () => {
      // Mock getCardByUid to return existing card
      mockPayload.find.mockResolvedValue({ 
        docs: [{ id: 'existing-card-id', uid: 'UID_EXIST' }] 
      })

      await linkCard('staff-1', 'UID_EXIST', 'token-123', 'staff')

      expect(mockPayload.update).toHaveBeenCalledWith(expect.objectContaining({
        collection: 'nfc-cards',
        id: 'existing-card-id',
        data: expect.objectContaining({
          customer: { relationTo: 'staff', value: 'staff-1' }
        })
      }))
    })
  })
})
