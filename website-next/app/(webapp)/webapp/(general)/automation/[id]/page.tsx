import { getPayloadClient } from '@/lib/payload'
import { notFound } from 'next/navigation'
import WorkflowPageClient from './WorkflowPageClient'

export default async function WorkflowEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params
  const payload = await getPayloadClient()
  
  let workflow = null
  if (resolvedParams.id !== 'new') {
    try {
        workflow = await payload.findByID({
            collection: 'workflows',
            id: resolvedParams.id,
        })
    } catch (e) {
        notFound()
    }
  }

  return <WorkflowPageClient id={resolvedParams.id} initialData={workflow} />
}
