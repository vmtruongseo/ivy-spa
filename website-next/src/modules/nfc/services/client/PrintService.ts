import jsPDF from 'jspdf'
import { NFCTemplate } from '../../types'

interface PrintOptions {
    pageSize: 'A4' | 'Letter'
    orientation: 'portrait' | 'landscape'
    cardsPerPage: number
    showCutLines: boolean
}

export class PrintService {
    
    /**
     * Alias for generateBatchPDF to match consumer expectations
     */
    static async generatePDF(
        cards: any[], 
        template: NFCTemplate, 
        options?: PrintOptions
    ): Promise<Blob> {
        return this.generateBatchPDF(cards, template, options);
    }

    /**
     * Generate a PDF for printing multiple cards
     */
    static async generateBatchPDF(
        cards: any[], 
        template: NFCTemplate, 
        options: PrintOptions = {
            pageSize: 'A4',
            orientation: 'portrait',
            cardsPerPage: 8,
            showCutLines: true
        }
    ): Promise<Blob> {
        const doc = new jsPDF({
            orientation: options.orientation,
            unit: 'mm',
            format: options.pageSize
        })

        // Card dimensions (Standard ID-1)
        const CARD_WIDTH = 85.6
        const CARD_HEIGHT = 54
        
        // Margins and spacing
        const MARGIN_X = 10
        const MARGIN_Y = 10
        const GAP_X = 5
        const GAP_Y = 5

        let x = MARGIN_X
        let y = MARGIN_Y
        let count = 0

        for (const card of cards) {
            // If page full, add new page
            if (count > 0 && count % options.cardsPerPage === 0) {
                doc.addPage()
                x = MARGIN_X
                y = MARGIN_Y
            }

            // Draw Card Border/Cut Line
            if (options.showCutLines) {
                doc.setDrawColor(200, 200, 200)
                doc.rect(x, y, CARD_WIDTH, CARD_HEIGHT)
            }

            // Placeholder for actual canvas rendering
            // In a real implementation, we would take the canvas dataURL and add it here
            // doc.addImage(card.imageData, 'PNG', x, y, CARD_WIDTH, CARD_HEIGHT)
            
            // For now, just text info
            doc.setFontSize(10)
            doc.text(`UID: ${card.uid}`, x + 5, y + 10)
            doc.text(`Name: ${card.customerName || 'N/A'}`, x + 5, y + 20)
            
            // Move to next position
            // Simple grid logic (2 columns for A4 portrait)
            if ((count + 1) % 2 === 0) {
                x = MARGIN_X
                y += CARD_HEIGHT + GAP_Y
            } else {
                x += CARD_WIDTH + GAP_X
            }
            
            count++
        }

        return doc.output('blob')
    }
}

