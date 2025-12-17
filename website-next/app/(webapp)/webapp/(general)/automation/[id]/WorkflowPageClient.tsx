'use client'

import React, { useState } from 'react'
import WorkflowEditor from '@/modules/automation/components/WorkflowEditor'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Save, Play, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface WorkflowPageClientProps {
    id: string
    initialData: any
}

export default function WorkflowPageClient({ id, initialData }: WorkflowPageClientProps) {
    const router = useRouter()
    const [workflowData, setWorkflowData] = useState<{ nodes: any[], edges: any[] }>({
        nodes: initialData?.definition?.nodes || [{ id: '1', position: { x: 0, y: 0 }, data: { label: 'Start Trigger' }, type: 'input' }],
        edges: initialData?.definition?.edges || []
    })
    const [isSaving, setIsSaving] = useState(false)
    const [isTesting, setIsTesting] = useState(false)

    const handleSave = async () => {
        setIsSaving(true)
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000))
            
            // In a real app, you would call an API route here to save the workflow
            // await fetch(`/api/workflows/${id}`, { method: 'PUT', body: JSON.stringify(workflowData) })
            
            toast.success('Workflow saved successfully')
        } catch (error) {
            toast.error('Failed to save workflow')
        } finally {
            setIsSaving(false)
        }
    }

    const handleTestRun = async () => {
        setIsTesting(true)
        try {
            // Simulate test execution
            toast.info('Starting test run...')
            await new Promise(resolve => setTimeout(resolve, 2000))
            toast.success('Test run completed successfully')
        } catch (error) {
            toast.error('Test run failed')
        } finally {
            setIsTesting(false)
        }
    }

    return (
        <div className="space-y-4 h-[calc(100vh-100px)] flex flex-col">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/webapp/automation">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold">
                            {id === 'new' ? 'New Workflow' : `Edit: ${initialData?.name || 'Workflow'}`}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {id === 'new' ? 'Create a new automation workflow' : 'Edit workflow logic and configuration'}
                        </p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button 
                        variant="outline" 
                        className="gap-2" 
                        onClick={handleTestRun}
                        disabled={isTesting}
                    >
                        {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                        Test Run
                    </Button>
                    <Button 
                        className="gap-2" 
                        onClick={handleSave}
                        disabled={isSaving}
                    >
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save
                    </Button>
                </div>
            </div>

            <div className="flex-1 border rounded-lg overflow-hidden bg-background">
                <WorkflowEditor 
                    initialNodes={workflowData.nodes} 
                    initialEdges={workflowData.edges} 
                    onChange={(data) => setWorkflowData(data)}
                />
            </div>
        </div>
    )
}
