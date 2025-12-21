import React from 'react'
import { InventoryList } from '@/modules/nfc/components/inventory/InventoryList'

// Disable static generation for this page since it uses client-only NFC hooks
export const dynamic = 'force-dynamic'

export default function InventoryPage() {
  return (
    <div className="container mx-auto py-6">
      <InventoryList />
    </div>
  )
}
