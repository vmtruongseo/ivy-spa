/**
 * Automation Page - List and manage workflow templates
 *
 * Created: 2025-12-17
 * @module automation/page
 */

import { getPayloadClient } from '@/lib/payload'
import AutomationPageClient from './AutomationPageClient'

interface Workflow {
  id: string;
  name: string;
  description?: string;
  category?: string;
  tags?: string[];
  isActive?: boolean;
  updatedAt: string;
  trigger?: { type: string };
}

export default async function AutomationPage() {
  // Fetch workflows on the server side
  const payload = await getPayloadClient()
  const workflowsResult = await payload.find({
    collection: 'workflows',
    limit: 100,
    sort: '-updatedAt'
  })

  const workflows: Workflow[] = workflowsResult.docs.map((doc: any) => ({
    id: doc.id,
    name: doc.name || 'Unnamed Workflow',
    description: doc.description || undefined,
    category: doc.category || undefined,
    tags: doc.tags || [],
    isActive: doc.isActive || false,
    updatedAt: doc.updatedAt,
    trigger: doc.trigger || undefined
  }))

  // Get unique categories and tags for filtering
  const categories = [...new Set(workflows.map(w => w.category).filter((c): c is string => c !== undefined))]
  const allTags = [...new Set(workflows.flatMap(w => w.tags || []))]

  return (
    <AutomationPageClient
      initialWorkflows={workflows}
      categories={categories}
      allTags={allTags}
    />
  )
}
