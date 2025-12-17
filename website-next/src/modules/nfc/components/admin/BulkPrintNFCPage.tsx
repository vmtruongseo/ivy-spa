'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from 'sonner'
import { Loader2, Printer } from 'lucide-react'
import { PrintService } from '../../services/client/PrintService'
import { NFCInventoryList } from './NFCInventoryList'
import { getCards } from '../../actions/cardActions'

// Mock types
interface NFCTemplate {
    id: string
    name: string
    design: any // JSON design data
}

interface BulkPrintNFCPageProps {
    templates?: NFCTemplate[]
}

export function BulkPrintNFCPage({ templates = [] }: BulkPrintNFCPageProps) {
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>('')
    const [isGenerating, setIsGenerating] = useState(false)
    const [selectedCards, setSelectedCards] = useState<string[]>([])
    const [cards, setCards] = useState<any[]>([])

    useEffect(() => {
        const loadCards = async () => {
            const result = await getCards({ limit: 100 }) // Fetch more for bulk print
            setCards(result.docs)
        }
        loadCards()
    }, [])

    const handlePrint = async () => {
        if (!selectedTemplateId) {
            toast.error('Please select a template')
            return
        }

        if (selectedCards.length === 0) {
            toast.error('Please select at least one card to print')
            return
        }

        setIsGenerating(true)
        try {
            const template = templates.find(t => t.id === selectedTemplateId)
            if (!template) throw new Error('Template not found')

            const cardsToPrint = cards
                .filter(c => selectedCards.includes(c.id))
                .map(c => ({
                    id: c.id,
                    qrCode: `https://ivyspa.vn/card/${c.uid}`,
                    customerName: typeof c.customer === 'object' ? c.customer.fullName : 'Unassigned',
                    uid: c.uid
                }))

            await PrintService.generatePDF(cardsToPrint, template.design)
            
            toast.success('PDF generated successfully')
        } catch (error) {
            console.error('Print error:', error)
            toast.error('Failed to generate PDF')
        } finally {
            setIsGenerating(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Bulk Print Cards</h2>
                    <p className="text-muted-foreground">
                        Select a template and cards to generate a print-ready PDF.
                    </p>
                </div>
                <Button onClick={handlePrint} disabled={isGenerating}>
                    {isGenerating ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                        <Printer className="w-4 h-4 mr-2" />
                    )}
                    Generate PDF
                </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-1">
                    <CardHeader>
                        <CardTitle>Print Settings</CardTitle>
                        <CardDescription>
                            Configure print output
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Template</label>
                            <Select 
                                value={selectedTemplateId} 
                                onValueChange={setSelectedTemplateId}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a template" />
                                </SelectTrigger>
                                <SelectContent>
                                    {templates.map(template => (
                                        <SelectItem key={template.id} value={template.id}>
                                            {template.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Paper Size</label>
                            <Select defaultValue="a4">
                                <SelectTrigger>
                                    <SelectValue placeholder="Select paper size" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="a4">A4 (210 x 297 mm)</SelectItem>
                                    <SelectItem value="letter">Letter (8.5 x 11 in)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Select Cards</CardTitle>
                        <CardDescription>
                            Choose cards from inventory to print
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <NFCInventoryList 
                            initialData={cards}
                            selectable={true}
                            selectedIds={selectedCards}
                            onSelectionChange={setSelectedCards}
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

