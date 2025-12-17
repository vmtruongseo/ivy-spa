import React from 'react'
import { getPayloadClient } from '@/lib/payload'
import { DesignerEditor } from './DesignerEditor'
import { notFound } from 'next/navigation'

interface DesignerEditorWrapperProps {
  params: Promise<{
    id: string
  }>
}

export default async function DesignerEditorWrapper({ params }: DesignerEditorWrapperProps) {
  const resolvedParams = await params
  const { id } = resolvedParams

  if (!id) return null

  const payload = await getPayloadClient()

  try {
    const template = await payload.findByID({
      collection: 'nfc-templates',
      id,
    })

    if (!template) return notFound()

    // Cast to any because the template type might not match exactly with what DesignerEditor expects
    // (e.g. Payload adds createdAt, updatedAt, etc.)
    return <DesignerEditor initialTemplate={template as any} />
  } catch (error) {
    console.error('Error loading template:', error)
    return (
        <div className="flex items-center justify-center h-screen">
            <div className="text-center">
                <h1 className="text-2xl font-bold text-red-500">Error Loading Template</h1>
                <p className="text-gray-500">Could not find template with ID: {id}</p>
            </div>
        </div>
    )
  }
}
