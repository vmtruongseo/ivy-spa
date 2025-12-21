import React from 'react'
import { CardUsageLogs } from '@/modules/nfc/components/usage/CardUsageLogs'

export const dynamic = 'force-dynamic'

export default function UsagePage() {
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-2xl font-bold mb-6">NFC Usage Logs</h1>
      <CardUsageLogs />
    </div>
  )
}
