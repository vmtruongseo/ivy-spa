import React from 'react'
import { BulkPrintNFCPage } from '@/modules/nfc/components/admin/BulkPrintNFCPage'
import { getPayloadClient } from '@/lib/payload'

export default async function NFCPrintPage() {
  const payload = await getPayloadClient()
  
  // Fetch templates
  const templates = await payload.find({
    collection: 'nfc-templates',
    sort: 'name',
  })

  const formattedTemplates = templates.docs.map(t => ({
    id: t.id,
    name: t.name,
    design: t.elements
  }))

  return (
    <div className="p-6">
      <BulkPrintNFCPage templates={formattedTemplates} />
    </div>
  )
}
