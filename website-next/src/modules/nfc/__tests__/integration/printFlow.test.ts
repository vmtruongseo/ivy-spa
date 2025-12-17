import { CardPrintService } from '../../services/CardPrintService'
import { NFCTemplate } from '../../types'

// Mock jsPDF
const mockJsPDFInstance = {
  addPage: jest.fn(),
  rect: jest.fn(),
  text: jest.fn(),
  setFontSize: jest.fn(),
  setTextColor: jest.fn(),
  addImage: jest.fn(),
  setDrawColor: jest.fn(),
  output: jest.fn().mockReturnValue(new Blob(['mock-pdf'], { type: 'application/pdf' })),
}

jest.mock('jspdf', () => {
  return jest.fn(() => mockJsPDFInstance)
})

// Mock QRCode
jest.mock('qrcode', () => ({
  toDataURL: jest.fn().mockResolvedValue('data:image/png;base64,mockqr'),
}))

describe('Integration: Bulk Printing Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should generate PDF for selected customers using template', async () => {
    const mockTemplate: NFCTemplate = {
      id: 'temp-1',
      name: 'Standard',
      width: 1016,
      height: 648,
      elements: [
        {
          id: 'el-1',
          type: 'text',
          x: 10,
          y: 10,
          width: 100,
          height: 20,
          text: 'Name: ',
          isDynamic: true,
          dataField: 'customerName',
        },
        {
          id: 'el-2',
          type: 'qr',
          x: 50,
          y: 50,
          width: 50,
          height: 50,
          dataField: 'qrCode',
        },
      ],
      isDefault: true,
      createdAt: '',
      updatedAt: '',
    }

    const mockCustomers = [
      { id: 'c1', fullName: 'Alice', code: 'A001' },
      { id: 'c2', fullName: 'Bob', code: 'B002' },
    ]

    const pdfBlob = await CardPrintService.generatePDF({
      template: mockTemplate,
      customers: mockCustomers,
    })

    // Verify jsPDF was instantiated
    expect(require('jspdf')).toHaveBeenCalled()

    // Verify pages were added (or not, depending on count)
    // 2 customers fit on one page, so addPage might not be called if logic handles first page implicitly
    // The logic says: if (i > 0 && cardIndexOnPage === 0) doc.addPage()
    // Since 2 customers fit on 1 page (A4 fits ~10 cards), addPage shouldn't be called.
    expect(mockJsPDFInstance.addPage).not.toHaveBeenCalled()

    // Verify content rendering
    // Text should be called for each customer
    expect(mockJsPDFInstance.text).toHaveBeenCalledWith('Alice', expect.any(Number), expect.any(Number))
    expect(mockJsPDFInstance.text).toHaveBeenCalledWith('Bob', expect.any(Number), expect.any(Number))

    // Verify QR Code generation
    expect(require('qrcode').toDataURL).toHaveBeenCalledTimes(2)

    // Verify output
    expect(mockJsPDFInstance.output).toHaveBeenCalledWith('blob')
    expect(pdfBlob).toBeDefined()
  })
})
