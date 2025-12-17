import jsPDF from 'jspdf'
import QRCode from 'qrcode'
import { NFCTemplate, CanvasElement } from '../types'

interface PrintOptions {
  template: NFCTemplate
  customers: any[] // Replace with Customer type
}

export class CardPrintService {
  static async generatePDF({ template, customers }: PrintOptions): Promise<Blob> {
    // A4 Size in mm
    const pageWidth = 210
    const pageHeight = 297
    
    // Card Size (CR80)
    const cardWidth = 85.6
    const cardHeight = 53.98
    
    // Margins and Spacing
    const marginX = 10
    const marginY = 10
    const gapX = 5
    const gapY = 5
    
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    })
    
    // Calculate grid
    const cols = Math.floor((pageWidth - 2 * marginX) / (cardWidth + gapX))
    const rows = Math.floor((pageHeight - 2 * marginY) / (cardHeight + gapY))
    const cardsPerPage = cols * rows
    
    for (let i = 0; i < customers.length; i++) {
      const customer = customers[i]
      const pageIndex = Math.floor(i / cardsPerPage)
      const cardIndexOnPage = i % cardsPerPage
      
      if (i > 0 && cardIndexOnPage === 0) {
        doc.addPage()
      }
      
      const col = cardIndexOnPage % cols
      const row = Math.floor(cardIndexOnPage / cols)
      
      const x = marginX + col * (cardWidth + gapX)
      const y = marginY + row * (cardHeight + gapY)
      
      // Draw Card Boundary (Crop marks)
      doc.setDrawColor(200, 200, 200)
      doc.rect(x, y, cardWidth, cardHeight)
      
      // Render Elements
      for (const el of template.elements) {
        const templateWidth = template.dimensions?.width || 1016
        const templateHeight = template.dimensions?.height || 648

        await this.renderElement(doc, el, customer, x, y, cardWidth, cardHeight, templateWidth, templateHeight)
      }
    }
    
    return doc.output('blob')
  }
  
  private static async renderElement(
    doc: jsPDF, 
    el: CanvasElement, 
    customer: any, 
    offsetX: number, 
    offsetY: number,
    cardWidthMm: number,
    cardHeightMm: number,
    canvasWidthPx: number,
    canvasHeightPx: number
  ) {
    // Convert pixels to mm based on canvas dimensions vs card physical dimensions
    const scaleX = cardWidthMm / canvasWidthPx
    const scaleY = cardHeightMm / canvasHeightPx
    
    const elX = offsetX + el.x * scaleX
    const elY = offsetY + el.y * scaleY
    
    if (el.type === 'text') {
      let text = el.text || ''
      if (el.isDynamic && el.dataField) {
         // Substitute data
         if (el.dataField === 'customerName') text = customer.fullName || ''
         if (el.dataField === 'customerCode') text = customer.code || ''
      }
      
      doc.setFontSize((el.style?.fontSize || 12) * 0.3527) // px to pt approx
      doc.setTextColor(el.style?.fill || '#000000')
      doc.text(text, elX, elY + (el.style?.fontSize || 12) * scaleY) // Adjust baseline
    }
    
    if (el.type === 'qr' || (el.type === 'image' && el.dataField === 'qrCode')) {
        // Generate QR
        const qrData = customer.code || 'IVY-0000'
        const qrDataUrl = await QRCode.toDataURL(qrData)
        const w = el.width * scaleX
        const h = el.height * scaleY
        doc.addImage(qrDataUrl, 'PNG', elX, elY, w, h)
    }
    
    // TODO: Handle static images (need to fetch blob/base64)
  }
}

