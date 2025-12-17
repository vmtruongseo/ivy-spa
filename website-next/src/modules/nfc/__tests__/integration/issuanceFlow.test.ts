import { lookupCustomer } from '@/modules/crm/actions/customerLookup'
import { linkCard, verifyCardByUid } from '@/modules/nfc/actions/cardActions'

// Mock dependencies
const mockPayload = {
  find: jest.fn(),
  findByID: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
}

jest.mock('@/lib/payload', () => ({
  getPayloadClient: jest.fn(() => Promise.resolve(mockPayload)),
}))

jest.mock('next/cache', () => ({
  revalidatePath: jest.fn(),
}))

describe('Integration: Card Issuance Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should successfully issue a card to a customer and verify it', async () => {
    // 1. Search for customer by phone
    const mockCustomer = { id: 'cust-1', name: 'Test Customer', phone: '0901234567' }
    
    // Mock find customer
    mockPayload.find.mockResolvedValueOnce({
      docs: [mockCustomer]
    })
    // Mock find bookings (called inside lookupCustomer)
    mockPayload.find.mockResolvedValueOnce({
      docs: []
    })

    const searchResult = await lookupCustomer('0901234567', 'phone')
    expect(searchResult.success).toBe(true)
    expect(searchResult.customer).toEqual(mockCustomer)

    // 2. Link new card to customer
    const cardUid = 'UID-NEW-123'
    const cardToken = 'TOKEN-SECURE'
    
    // Mock check if card exists (return empty)
    mockPayload.find.mockResolvedValueOnce({ docs: [] })
    
    // Mock create card
    mockPayload.create.mockResolvedValueOnce({
      id: 'card-1',
      uid: cardUid,
      customer: mockCustomer.id,
      status: 'active'
    })

    const linkResult = await linkCard(mockCustomer.id, cardUid, cardToken)
    expect(linkResult.success).toBe(true)
    expect(linkResult.card).toBeDefined()

    // 3. Verify card scan (NFC Lookup)
    // Mock find card by UID (inside verifyCardByUid)
    mockPayload.find.mockResolvedValueOnce({
      docs: [{
        id: 'card-1',
        uid: cardUid,
        token: cardToken,
        status: 'active',
        customer: mockCustomer // Populated customer
      }]
    })
    // Mock find bookings (called inside lookupCustomer)
    mockPayload.find.mockResolvedValueOnce({
      docs: []
    })

    const nfcResult = await lookupCustomer(cardUid, 'nfc')
    expect(nfcResult.success).toBe(true)
    expect(nfcResult.customer).toEqual(mockCustomer)
  })
})
