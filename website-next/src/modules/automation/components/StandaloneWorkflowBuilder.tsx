'use client'

import React, { useState, useEffect } from 'react'
import WorkflowBuilder from './WorkflowBuilder'

interface StandaloneWorkflowBuilderProps {
  initialData?: {
    nodes: any[]
    edges: any[]
  }
  onChange?: (data: { nodes: any[], edges: any[] }) => void
}

export default function StandaloneWorkflowBuilder({
  initialData,
  onChange
}: StandaloneWorkflowBuilderProps) {
  const [workflowData, setWorkflowData] = useState(initialData || { nodes: [], edges: [] })

  // Mock field hook for standalone usage
  const mockField = {
    value: workflowData,
    setValue: (value: any) => {
      setWorkflowData(value)
      onChange?.(value)
    }
  }

  return <WorkflowBuilder path="" />
}