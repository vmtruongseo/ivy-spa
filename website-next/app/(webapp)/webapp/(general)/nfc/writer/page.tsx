import React from 'react'
import { CardWriter } from '@/modules/nfc/components/writer/CardWriter'

export const dynamic = 'force-dynamic'

export default function WriterPage() {
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6">NFC Writer</h1>
      <CardWriter />
    </div>
  )
}
