import React from 'react'
import { CardRequestList } from '@/modules/nfc/components/issuance/CardRequestList'

export const dynamic = 'force-dynamic'

export default function NFCRequestsPage() {
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Card Requests</h1>
        <p className="text-muted-foreground">
          Manage and approve NFC card issuance requests.
        </p>
      </div>
      <CardRequestList />
    </div>
  )
}
