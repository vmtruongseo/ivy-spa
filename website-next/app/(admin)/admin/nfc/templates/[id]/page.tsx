import React from 'react'
import { getPayloadClient } from '@/lib/payload'
import { DesignerEditor } from '@/modules/nfc/components/designer/DesignerEditor'
import { NFCTemplate } from '@/modules/nfc/types'
import { notFound } from 'next/navigation'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function TemplateDesignerPage({ params }: PageProps) {
  const { id } = await params
  const payload = await getPayloadClient()

  let template: NFCTemplate | null = null

  if (id === 'new') {
    template = {
      id: 'new',
      name: 'New Template',
      width: 1016,
      height: 648,
      dimensions: { width: 1016, height: 648 },
      elements: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDefault: false
    }
  } else {
    try {
      const result = await payload.findByID({
        collection: 'nfc-templates',
        id: id,
      })
      
      if (result) {
        template = {
            id: result.id,
            name: result.name,
            width: result.dimensions?.width || 1016,
            height: result.dimensions?.height || 648,
            dimensions: {
                width: result.dimensions?.width || 1016,
                height: result.dimensions?.height || 648
            },
            elements: result.elements as any,
            backgroundImage: result.previewImage as string, // This might need adjustment based on media type
            createdAt: result.createdAt,
            updatedAt: result.updatedAt,
            isDefault: result.isDefault || false
        }
      }
    } catch (error) {
      console.error('Error fetching template:', error)
    }
  }

  if (!template) {
    notFound()
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      <DesignerEditor initialTemplate={template} />
    </div>
  )
}
