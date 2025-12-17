import WorkflowEditor from '@/modules/automation/components/WorkflowEditor'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Save, Play, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { toast } from 'sonner'

export default function NewWorkflowPage() {
  async function createWorkflow(formData: FormData) {
    'use server'

    // In a real app, you would create the workflow in your database here
    // For now, we'll just show a success message
    console.log('Creating workflow with data:', formData)
    // redirect('/webapp/automation')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/webapp/automation">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Workflows
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-playfair font-bold text-gray-900">Create New Workflow</h1>
              <p className="text-gray-500">Build your automated business process</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Play className="w-4 h-4 mr-2" />
              Test Run
            </Button>
            <form action={createWorkflow}>
              <Button size="sm" className="gap-2">
                <Save className="w-4 h-4" />
                Save Workflow
              </Button>
            </form>
          </div>
        </div>
      </div>

      <div className="p-6">
        <WorkflowEditor />
      </div>
    </div>
  )
}