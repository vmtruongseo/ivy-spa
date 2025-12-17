import React from 'react'
import { NFCInventoryList } from '@/modules/nfc/components/admin/NFCInventoryList'
import { getPayloadClient } from '@/lib/payload'

export default async function NFCInventoryPage() {
  const payload = await getPayloadClient()
  
  // Fetch cards that are considered "inventory" (e.g. no customer assigned)
  // Note: This query depends on how 'customer' field is stored (null or undefined)
  const inventoryCards = await payload.find({
    collection: 'nfc-cards',
    where: {
      customer: {
        exists: false
      }
    },
    sort: '-createdAt',
  })

  // Transform Payload docs to component props
  const initialData = inventoryCards.docs.map(doc => ({
    id: doc.id,
    uid: doc.uid,
    type: doc.type as 'member' | 'staff' | 'gift_card',
    status: doc.status as 'active' | 'locked' | 'lost',
    customer: undefined,
    balance: doc.balance || 0,
    lastUsedAt: doc.lastUsedAt || undefined,
    createdAt: doc.createdAt,
  }))

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Card Inventory</h1>
          <p className="text-muted-foreground">Manage physical NFC cards and inventory.</p>
        </div>
      </div>

      <NFCInventoryList initialData={initialData} />
    </div>
  )
}
