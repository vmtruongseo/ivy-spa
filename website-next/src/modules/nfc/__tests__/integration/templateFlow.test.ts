import { createTemplate, updateTemplate, getTemplates } from '../../actions/templateActions'

// Mock Payload Client
const mockPayload = {
  create: jest.fn(),
  update: jest.fn(),
  find: jest.fn(),
}

jest.mock('@/lib/payload', () => ({
  getPayloadClient: jest.fn(() => Promise.resolve(mockPayload)),
}))

jest.mock('next/cache', () => ({
  revalidatePath: jest.fn(),
}))

describe('Integration: Template Management Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should create, update and retrieve templates', async () => {
    // 1. Create Template
    const newTemplateData = {
      name: 'Gold Member V1',
      elements: [],
      isDefault: false,
    }

    const createdTemplate = {
      id: 'template-123',
      ...newTemplateData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    mockPayload.create.mockResolvedValue(createdTemplate)

    const createResult = await createTemplate(newTemplateData)

    expect(mockPayload.create).toHaveBeenCalledWith({
      collection: 'nfc-templates',
      data: newTemplateData,
    })
    expect(createResult).toEqual(createdTemplate)

    // 2. Update Template
    const updateData = {
      elements: [{ id: 'el-1', type: 'text', x: 0, y: 0, width: 100, height: 20 }],
    }

    mockPayload.update.mockResolvedValue({
      ...createdTemplate,
      ...updateData,
      updatedAt: new Date().toISOString(),
    })

    const updateResult = await updateTemplate('template-123', updateData)

    expect(mockPayload.update).toHaveBeenCalledWith({
      collection: 'nfc-templates',
      id: 'template-123',
      data: updateData,
    })
    expect(updateResult).toEqual({ success: true })

    // 3. Get Templates
    mockPayload.find.mockResolvedValue({
      docs: [createdTemplate],
      totalDocs: 1,
      limit: 100,
      totalPages: 1,
      page: 1,
      pagingCounter: 1,
      hasPrevPage: false,
      hasNextPage: false,
      prevPage: null,
      nextPage: null,
    })

    const templates = await getTemplates()

    expect(mockPayload.find).toHaveBeenCalledWith({
      collection: 'nfc-templates',
      sort: '-updatedAt',
      limit: 100,
    })
    expect(templates).toHaveLength(1)
    expect(templates[0].id).toBe('template-123')
  })
})
