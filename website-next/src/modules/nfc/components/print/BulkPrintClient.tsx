'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CardPrintService } from '@/modules/nfc/services/CardPrintService'
import { getTemplates } from '@/modules/nfc/actions/templateActions'
import { toast } from 'sonner'
import { Loader2, Printer, Search, UserPlus, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { lookupCustomer } from '@/modules/crm/actions/customerLookup'

export function BulkPrintClient() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('')
  const [templates, setTemplates] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    getTemplates().then(setTemplates)
  }, [])

  const handleAddCustomer = async () => {
      if (searchQuery.length < 3) return;
      const res = await lookupCustomer(searchQuery, 'phone');
      if (res.success && res.customer) {
          const customer = res.customer as any; // Cast to any to avoid ID type issues
          if (!customers.find(c => c.id === customer.id)) {
              setCustomers([...customers, customer]);
              setSearchQuery('');
              toast.success('Customer added to print list');
          } else {
              toast.info('Customer already in list');
          }
      } else {
          toast.error('Customer not found');
      }
  }

  const handleRemoveCustomer = (id: string) => {
      setCustomers(customers.filter(c => c.id !== id));
  }

  const handlePrint = async () => {
    if (!selectedTemplateId) {
        toast.error('Please select a template')
        return
    }
    if (customers.length === 0) {
        toast.error('Please add at least one customer')
        return
    }

    setIsGenerating(true)
    try {
        const template = templates.find(t => t.id === selectedTemplateId);
        if (!template) throw new Error('Template not found');

        const blob = await CardPrintService.generatePDF({
            template: template as any,
            customers: customers
        })

        // Trigger Download
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `IVY_Cards_Batch_${new Date().toISOString().split('T')[0]}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)

        toast.success('PDF Generated Successfully')
    } catch (error) {
        console.error(error)
        toast.error('Failed to generate PDF')
    } finally {
        setIsGenerating(false)
    }
  }

  return (
    <div className="container mx-auto py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Bulk Card Printing</h1>
        <p className="text-muted-foreground">Generate print-ready PDFs for multiple customers.</p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Print Configuration</CardTitle>
            <CardDescription>Select a template and add customers.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-2">
                <label className="text-sm font-medium">Select Template</label>
                <Select onValueChange={setSelectedTemplateId}>
                    <SelectTrigger>
                        <SelectValue placeholder="Choose a design..." />
                    </SelectTrigger>
                    <SelectContent>
                        {templates.map(t => (
                            <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">Add Customers</label>
                <div className="flex gap-2">
                    <Input 
                        placeholder="Search by phone..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddCustomer()}
                    />
                    <Button variant="outline" onClick={handleAddCustomer}>
                        <UserPlus className="w-4 h-4" />
                    </Button>
                </div>
                
                <div className="border rounded-md p-2 max-h-40 overflow-y-auto space-y-1">
                    {customers.length === 0 && <p className="text-sm text-muted-foreground text-center py-2">No customers added</p>}
                    {customers.map(c => (
                        <div key={c.id} className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded">
                            <span>{c.fullName || c.name} ({c.phone})</span>
                            <button onClick={() => handleRemoveCustomer(c.id)} className="text-red-500 hover:text-red-700">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border">
                <h3 className="font-medium mb-2">Summary</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Paper Size: A4</li>
                    <li>• Cards per page: 10 (2x5)</li>
                    <li>• Total Customers: {customers.length}</li>
                </ul>
            </div>

            <Button className="w-full" onClick={handlePrint} disabled={isGenerating || !selectedTemplateId || customers.length === 0}>
                {isGenerating ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating PDF...
                    </>
                ) : (
                    <>
                        <Printer className="mr-2 h-4 w-4" />
                        Download PDF
                    </>
                )}
            </Button>
        </CardContent>
      </Card>
    </div>
  )
}
