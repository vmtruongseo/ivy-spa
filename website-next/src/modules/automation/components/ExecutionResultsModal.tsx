'use client'

import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { CheckCircle, XCircle, Clock, AlertCircle, Copy, Download } from 'lucide-react'
import { toast } from 'sonner'

interface ExecutionResult {
  executionId: string
  status: 'running' | 'completed' | 'failed' | 'cancelled'
  startedAt: string
  completedAt?: string
  result?: any
  error?: any
  logs?: Array<{
    timestamp: string
    stepId?: string
    message: string
    level: 'info' | 'warn' | 'error'
    details?: any
  }>
  debug?: {
    input?: any
    processing?: Array<{
      step: string
      timestamp: string
      input: any
      output: any
      duration: number
    }>
    output?: any
    outcome?: {
      success: boolean
      message: string
      data?: any
    }
  }
}

interface ExecutionResultsModalProps {
  isOpen: boolean
  onClose: () => void
  execution: ExecutionResult | null
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'completed':
      return <CheckCircle className="w-5 h-5 text-green-500" />
    case 'failed':
      return <XCircle className="w-5 h-5 text-red-500" />
    case 'running':
      return <Clock className="w-5 h-5 text-blue-500" />
    case 'cancelled':
      return <AlertCircle className="w-5 h-5 text-gray-500" />
    default:
      return <Clock className="w-5 h-5 text-gray-500" />
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800'
    case 'failed':
      return 'bg-red-100 text-red-800'
    case 'running':
      return 'bg-blue-100 text-blue-800'
    case 'cancelled':
      return 'bg-gray-100 text-gray-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

export default function ExecutionResultsModal({
  isOpen,
  onClose,
  execution
}: ExecutionResultsModalProps) {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  const downloadResults = () => {
    if (!execution) return

    const dataStr = JSON.stringify(execution, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)

    const exportFileDefaultName = `workflow-execution-${execution.executionId}.json`

    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  if (!execution) {
    return null
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getStatusIcon(execution.status)}
            Workflow Execution Results
            <Badge className={getStatusColor(execution.status)}>
              {execution.status.toUpperCase()}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Execution ID: {execution.executionId}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Execution Summary */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <label className="text-sm font-medium text-gray-600">Started At</label>
              <p className="text-sm">{new Date(execution.startedAt).toLocaleString()}</p>
            </div>
            {execution.completedAt && (
              <div>
                <label className="text-sm font-medium text-gray-600">Completed At</label>
                <p className="text-sm">{new Date(execution.completedAt).toLocaleString()}</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(execution.executionId)}
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy ID
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadResults}
            >
              <Download className="w-4 h-4 mr-2" />
              Download JSON
            </Button>
          </div>

          {/* Execution Logs */}
          {execution.logs && execution.logs.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Execution Logs</h3>
              <ScrollArea className="h-48 w-full border rounded-md p-4">
                <div className="space-y-2">
                  {execution.logs.map((log, index) => (
                    <div key={index} className="flex gap-2 text-sm">
                      <span className="text-gray-500 min-w-[100px]">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                      <Badge
                        variant={log.level === 'error' ? 'destructive' : 'secondary'}
                        className="min-w-[60px] justify-center"
                      >
                        {log.level}
                      </Badge>
                      {log.stepId && (
                        <span className="text-blue-600 font-mono text-xs">
                          [{log.stepId}]
                        </span>
                      )}
                      <span className="flex-1">{log.message}</span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* Debug Information */}
          {execution.debug && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Debug Information</h3>

              {/* Input Section */}
              {execution.debug.input && (
                <div>
                  <h4 className="text-md font-medium mb-2 text-blue-600">📥 Input Data</h4>
                  <ScrollArea className="h-32 w-full border rounded-md">
                    <pre className="p-4 text-sm bg-blue-50 overflow-auto">
                      {JSON.stringify(execution.debug.input, null, 2)}
                    </pre>
                  </ScrollArea>
                </div>
              )}

              {/* Processing Steps */}
              {execution.debug.processing && execution.debug.processing.length > 0 && (
                <div>
                  <h4 className="text-md font-medium mb-2 text-orange-600">⚙️ Processing Steps</h4>
                  <div className="space-y-3">
                    {execution.debug.processing.map((step, index) => (
                      <div key={index} className="border rounded-md p-3 bg-orange-50">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-sm">{step.step}</span>
                          <span className="text-xs text-gray-500">
                            {step.duration}ms • {new Date(step.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-gray-600">Input:</span>
                            <pre className="mt-1 p-2 bg-white rounded text-xs overflow-auto max-h-20">
                              {JSON.stringify(step.input, null, 2)}
                            </pre>
                          </div>
                          <div>
                            <span className="text-gray-600">Output:</span>
                            <pre className="mt-1 p-2 bg-white rounded text-xs overflow-auto max-h-20">
                              {JSON.stringify(step.output, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Output Section */}
              {execution.debug.output && (
                <div>
                  <h4 className="text-md font-medium mb-2 text-green-600">📤 Output Data</h4>
                  <ScrollArea className="h-32 w-full border rounded-md">
                    <pre className="p-4 text-sm bg-green-50 overflow-auto">
                      {JSON.stringify(execution.debug.output, null, 2)}
                    </pre>
                  </ScrollArea>
                </div>
              )}

              {/* Outcome Section */}
              {execution.debug.outcome && (
                <div>
                  <h4 className="text-md font-medium mb-2 text-purple-600">🎯 Final Outcome</h4>
                  <div className={`p-4 rounded-md ${execution.debug.outcome.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} border`}>
                    <div className="flex items-center gap-2 mb-2">
                      {execution.debug.outcome.success ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                      <span className="font-medium">
                        {execution.debug.outcome.success ? 'Success' : 'Failed'}
                      </span>
                    </div>
                    <p className="text-sm mb-2">{execution.debug.outcome.message}</p>
                    {execution.debug.outcome.data && (
                      <pre className="text-xs bg-white p-2 rounded overflow-auto max-h-20">
                        {JSON.stringify(execution.debug.outcome.data, null, 2)}
                      </pre>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Execution Result */}
          {execution.result && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Execution Result</h3>
              <ScrollArea className="h-48 w-full border rounded-md">
                <pre className="p-4 text-sm bg-gray-50 overflow-auto">
                  {JSON.stringify(execution.result, null, 2)}
                </pre>
              </ScrollArea>
            </div>
          )}

          {/* Error Details */}
          {execution.error && (
            <div>
              <h3 className="text-lg font-semibold mb-2 text-red-600">Error Details</h3>
              <div className="p-4 border border-red-200 rounded-md bg-red-50">
                <pre className="text-sm text-red-800 whitespace-pre-wrap">
                  {JSON.stringify(execution.error, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}