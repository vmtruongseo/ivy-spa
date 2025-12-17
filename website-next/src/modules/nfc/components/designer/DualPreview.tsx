import React from 'react'
import { CanvasElement, CanvasPage } from '../../types/designer'
import dynamic from 'next/dynamic'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const CanvasRenderer = dynamic(() => import('./CanvasRenderer'), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 w-full h-full rounded-lg" />
})

interface DualPreviewProps {
    frontPage: CanvasPage
    backPage: CanvasPage
    width: number
    height: number
    scale?: number
}

export const DualPreview: React.FC<DualPreviewProps> = ({ 
    frontPage, 
    backPage, 
    width, 
    height,
    scale = 0.5 
}) => {
    return (
        <div className="flex gap-8 justify-center p-6 bg-gray-50 rounded-lg border">
            <div className="flex flex-col items-center gap-2">
                <Badge variant="outline" className="mb-2">Front Side</Badge>
                <Card className="overflow-hidden shadow-lg" style={{ width: width * scale, height: height * scale }}>
                    <CanvasRenderer
                        elements={frontPage.elements}
                        width={width}
                        height={height}
                        scale={scale}
                        readOnly={true}
                        backgroundColor={frontPage.backgroundColor}
                        backgroundImage={frontPage.backgroundImage}
                    />
                </Card>
            </div>

            <div className="flex flex-col items-center gap-2">
                <Badge variant="outline" className="mb-2">Back Side</Badge>
                <Card className="overflow-hidden shadow-lg" style={{ width: width * scale, height: height * scale }}>
                    <CanvasRenderer
                        elements={backPage.elements}
                        width={width}
                        height={height}
                        scale={scale}
                        readOnly={true}
                        backgroundColor={backPage.backgroundColor}
                        backgroundImage={backPage.backgroundImage}
                    />
                </Card>
            </div>
        </div>
    )
}

