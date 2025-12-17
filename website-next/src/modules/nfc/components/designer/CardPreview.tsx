'use client'

import React, { useMemo } from 'react'
import dynamic from 'next/dynamic'
import { NFCTemplate } from '../../types'

// Dynamically import CanvasRenderer to avoid SSR issues with Konva
const CanvasRenderer = dynamic(() => import('./CanvasRenderer'), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 w-full h-full rounded-lg" />
})

interface CardPreviewProps {
  template: NFCTemplate
  customer?: any // Replace with Customer type
  scale?: number
}

export const CardPreview: React.FC<CardPreviewProps> = ({
  template,
  customer,
  scale = 0.5
}) => {
  const processedElements = useMemo(() => {
    if (!customer) return template.elements

    return template.elements.map((el) => {
      if (el.isDynamic && el.dataField && el.type === 'text') {
        let text = el.text || ''
        
        switch (el.dataField) {
          case 'customerName':
            text = customer.fullName || 'Customer Name'
            break
          case 'customerCode':
            text = customer.code || 'IVY-0000'
            break
          case 'membershipTier':
            text = customer.membershipTier?.name || 'Member'
            break
        }
        
        return { ...el, text }
      }
      // TODO: Handle Dynamic QR Code
      return el
    })
  }, [template.elements, customer])

  return (
    <div className="border rounded-lg overflow-hidden shadow-sm inline-block">
      <CanvasRenderer
        elements={processedElements}
        width={template.dimensions?.width || 1016}
        height={template.dimensions?.height || 648}
        scale={scale}
        readOnly={true}
        backgroundImage={template.backgroundImage}
      />
    </div>
  )
}

