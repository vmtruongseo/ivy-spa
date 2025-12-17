import React from 'react'
import { DesignerEditor } from '@/modules/nfc/components/designer/DesignerEditor'
import { getPayloadClient } from '@/lib/payload'
import { TEMPLATE_PRESETS } from '@/modules/nfc/data/templatePresets'
import { checkPermission } from '@/lib/permissions'
import { NFC_PERMISSIONS } from '@/modules/nfc/permissions'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function DesignerPage({ searchParams }: PageProps) {
  const session = await auth()
  const currentUser = session?.user as any

  if (!checkPermission(currentUser, NFC_PERMISSIONS.TEMPLATES_MANAGE)) {
    redirect('/webapp/nfc/cards')
  }

  const resolvedSearchParams = await searchParams
  const payload = await getPayloadClient()
  const templateId = resolvedSearchParams?.template as string
  
  let initialTemplate = null

  // 1. Try to find in Presets first (if ID starts with 'ivy-')
  if (templateId && templateId.startsWith('ivy-')) {
    const preset = TEMPLATE_PRESETS.find(p => p.id === templateId)
    if (preset) {
      initialTemplate = {
        id: preset.id,
        name: preset.name,
        dimensions: { width: preset.width, height: preset.height },
        elements: preset.elements
      }
    }
  }

  // 2. If not found in presets, try DB
  if (!initialTemplate && templateId) {
    try {
      const template = await payload.findByID({
        collection: 'nfc-templates',
        id: templateId
      })
      if (template) {
        initialTemplate = template
      }
    } catch (e) {
      console.error('Template not found in DB', e)
    }
  }

  // 3. Fallback to default DB template or create new
  if (!initialTemplate) {
    const templates = await payload.find({
      collection: 'nfc-templates',
      limit: 1
    })

    if (templates.docs.length > 0) {
      initialTemplate = templates.docs[0]
    } else {
      // Create a default template if none exists
      const newTemplate = await payload.create({
          collection: 'nfc-templates',
          data: {
              name: 'Default Template',
              dimensions: { width: 1016, height: 648 },
              elements: [
                  {
                      id: '1',
                      type: 'text',
                      x: 50,
                      y: 50,
                      width: 300,
                      height: 50,
                      rotation: 0,
                      zIndex: 1,
                      text: 'IVY SPA MEMBER',
                      fontSize: 32,
                      fontWeight: 'bold',
                      fill: '#0ABAB5', // Tiffany Blue
                      isDynamic: false
                  },
                  {
                      id: '2',
                      type: 'text',
                      x: 50,
                      y: 120,
                      width: 300,
                      height: 40,
                      rotation: 0,
                      zIndex: 2,
                      text: '{{customerName}}',
                      fontSize: 24,
                      fill: '#000000',
                      isDynamic: true,
                      dataField: 'customerName'
                  }
              ]
          }
      })
      initialTemplate = newTemplate
    }
  }

  return (
    <div className="h-[calc(100vh-4rem)]">
      <DesignerEditor initialTemplate={initialTemplate as any} />
    </div>
  )
}
