'use client'

import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { getCustomers } from '@/modules/crm/actions/customerActions'
import { getTemplates } from '@/modules/nfc/actions/templateActions'
import { PrintService } from '@/modules/nfc/services/client/PrintService'
import { Loader2, Printer } from 'lucide-react'

export function BulkPrintPage() {
    const [customers, setCustomers] = useState<any[]>([])
    const [templates, setTemplates] = useState<any[]>([])
    const [selectedCustomers, setSelectedCustomers] = useState<string[]>([])
    const [selectedTemplate, setSelectedTemplate] = useState<string>('')
    const [loading, setLoading] = useState(true)
    const [printing, setPrinting] = useState(false)
    const { toast } = useToast()

    useEffect(() => {
        const loadData = async () => {
            try {
                const [customersData, templatesData] = await Promise.all([
                    getCustomers({ limit: 100 }),
                    getTemplates()
                ])
                setCustomers(customersData.docs)
                setTemplates(templatesData)
            } catch (error) {
                console.error('Failed to load data:', error)
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: "Failed to load customers or templates",
                })
            } finally {
                setLoading(false)
            }
        }

        loadData()
    }, [toast])

    const handleCustomerToggle = (id: string) => {
        setSelectedCustomers(prev =>
            prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
        )
    }

    const handleSelectAll = () => {
        if (selectedCustomers.length === customers.length) {
            setSelectedCustomers([])
        } else {
            setSelectedCustomers(customers.map(c => c.id))
        }
    }

    const handlePrint = async () => {
        if (!selectedTemplate) return

        setPrinting(true)
        try {
            const template = templates.find(t => t.id === selectedTemplate)
            if (!template) throw new Error('Template not found')

            const cardsToPrint = customers
                .filter(c => selectedCustomers.includes(c.id))
                .map(c => ({
                    uid: 'PENDING', // In a real scenario, we might pre-assign UIDs or leave blank
                    customerName: c.fullName,
                    customerId: c.id,
                    // Add other fields needed for the template
                }))

            const pdfBlob = await PrintService.generateBatchPDF(cardsToPrint, template)
            
            // Create object URL and open in new tab
            const url = URL.createObjectURL(pdfBlob)
            window.open(url, '_blank')

            toast({
                title: "Success",
                description: `Generated PDF for ${cardsToPrint.length} cards`,
            })
        } catch (error: any) {
            console.error('Print error:', error)
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to generate print file",
            })
        } finally {
            setPrinting(false)
        }
    }

    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Bulk Print NFC Cards</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Print Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Select Template</label>
                        <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a template" />
                            </SelectTrigger>
                            <SelectContent>
                                {templates.map(t => (
                                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium">Select Customers</label>
                            <Button variant="ghost" size="sm" onClick={handleSelectAll}>
                                {selectedCustomers.length === customers.length ? 'Deselect All' : 'Select All'}
                            </Button>
                        </div>
                        <div className="border rounded-md h-64 overflow-y-auto p-4 space-y-2">
                            {customers.map(customer => (
                                <div key={customer.id} className="flex items-center space-x-2">
                                    <Checkbox 
                                        id={customer.id} 
                                        checked={selectedCustomers.includes(customer.id)}
                                        onCheckedChange={() => handleCustomerToggle(customer.id)}
                                    />
                                    <label
                                        htmlFor={customer.id}
                                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                    >
                                        {customer.fullName} <span className="text-muted-foreground text-xs">({customer.phone})</span>
                                    </label>
                                </div>
                            ))}
                        </div>
                        <div className="text-sm text-muted-foreground text-right">
                            {selectedCustomers.length} selected
                        </div>
                    </div>

                    <Button 
                        className="w-full" 
                        onClick={handlePrint} 
                        disabled={printing || selectedCustomers.length === 0 || !selectedTemplate}
                    >
                        {printing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Printer className="mr-2 h-4 w-4" />}
                        Generate Print PDF
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}

