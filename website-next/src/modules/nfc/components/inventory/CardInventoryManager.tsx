'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Loader2, Plus, Upload, RefreshCw } from 'lucide-react'
import { getInventoryCards, createBatchCards } from '../../actions/cardActions'

export const CardInventoryManager = () => {
  const [cards, setCards] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [importOpen, setImportOpen] = useState(false)
  const [importData, setImportData] = useState('')
  const [importing, setImporting] = useState(false)

  const loadCards = async () => {
    setLoading(true)
    try {
      const result = await getInventoryCards({ page: 1, limit: 50 })
      setCards(result.docs)
    } catch (error) {
      toast.error('Failed to load inventory')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCards()
  }, [])

  const handleImport = async () => {
    if (!importData.trim()) return

    setImporting(true)
    try {
      // Parse CSV/Text: UID,Token (optional)
      const lines = importData.split('\n').filter(l => l.trim())
      const batch = lines.map(line => {
        const [uid, token] = line.split(',').map(s => s.trim())
        return { 
          uid, 
          token: token || Math.random().toString(36).substring(2) // Generate random token if missing
        }
      })

      const results = await createBatchCards(batch)
      const successCount = results.filter(r => r.success).length
      const failCount = results.length - successCount

      if (successCount > 0) toast.success(`Successfully imported ${successCount} cards`)
      if (failCount > 0) toast.error(`Failed to import ${failCount} cards (duplicates?)`)

      setImportOpen(false)
      setImportData('')
      loadCards()
    } catch (error) {
      toast.error('Import failed')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Card Inventory</h2>
          <p className="text-muted-foreground">Manage physical card stock before issuance.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadCards} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Dialog open={importOpen} onOpenChange={setImportOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Import Cards
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import New Cards</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Card Data (UID, Token)</Label>
                  <Textarea 
                    placeholder="04:A1:B2:C3, secret_token_1&#10;04:A1:B2:C4, secret_token_2"
                    value={importData}
                    onChange={(e) => setImportData(e.target.value)}
                    rows={10}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter one card per line. Format: UID, Token (optional).
                    If token is omitted, a random one will be generated.
                  </p>
                </div>
                <Button onClick={handleImport} disabled={importing} className="w-full">
                  {importing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Import {importData.split('\n').filter(l => l.trim()).length} Cards
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inventory</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cards.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available (Locked)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {cards.filter(c => c.status === 'locked').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lost/Damaged</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {cards.filter(c => c.status === 'lost').length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inventory List</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>UID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Created At</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cards.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No cards in inventory. Import some cards to get started.
                  </TableCell>
                </TableRow>
              ) : (
                cards.map((card) => (
                  <TableRow key={card.id}>
                    <TableCell className="font-mono">{card.uid}</TableCell>
                    <TableCell>
                      <Badge variant={card.status === 'locked' ? 'secondary' : 'destructive'}>
                        {card.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="capitalize">{card.type}</TableCell>
                    <TableCell>{new Date(card.createdAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

