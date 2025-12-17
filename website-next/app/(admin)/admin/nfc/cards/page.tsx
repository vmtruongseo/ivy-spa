import React from 'react'
import { getPayloadClient } from '@/lib/payload'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { Lock, Unlock, Ban } from 'lucide-react'

export default async function NFCCardsPage() {
  const payload = await getPayloadClient()
  const cards = await payload.find({
    collection: 'nfc-cards',
    sort: '-updatedAt',
    depth: 1, // To get customer details
  })

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">NFC Cards</h1>
        {/* Card issuance is usually done via Writer or specific flow, not manual creation here */}
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>UID</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Last Used</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cards.docs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                  No cards found.
                </TableCell>
              </TableRow>
            ) : (
              cards.docs.map((card) => (
                <TableRow key={card.id}>
                  <TableCell className="font-mono text-xs">{card.uid}</TableCell>
                  <TableCell className="capitalize">{card.type}</TableCell>
                  <TableCell>
                    {typeof card.customer === 'object' && card.customer ? (
                      <div className="flex flex-col">
                        <span className="font-medium">{(card.customer as any).fullName || (card.customer as any).email}</span>
                        <span className="text-xs text-gray-500">{(card.customer as any).email}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={
                      card.status === 'active' ? 'default' : 
                      card.status === 'locked' ? 'secondary' : 'destructive'
                    }>
                      {card.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {card.balance ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(card.balance) : '-'}
                  </TableCell>
                  <TableCell>
                    {card.lastUsedAt ? format(new Date(card.lastUsedAt), 'MMM d, HH:mm') : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {/* Actions would need client components */}
                      <Button variant="ghost" size="icon" title="Lock/Unlock">
                        {card.status === 'locked' ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
