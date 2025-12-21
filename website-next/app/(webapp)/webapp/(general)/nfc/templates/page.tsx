'use client'

import React from 'react'
import { TemplateBrowser } from '@/modules/nfc/components/designer/TemplateBrowser'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const dynamic = 'force-dynamic'

export default function NFCTemplatesPage() {
  const handleSelectTemplate = (template: any) => {
    // Navigate to designer with this template
    window.location.href = `/webapp/nfc/designer?template=${template.id}`
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">NFC Templates</h1>
        <p className="text-muted-foreground">
          Browse and manage design templates for NFC cards.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Templates</CardTitle>
        </CardHeader>
        <CardContent>
          <TemplateBrowser onSelect={handleSelectTemplate} variant="full" />
        </CardContent>
      </Card>
    </div>
  )
}
