'use client'

import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react'
import { Stage, Layer, Text, Image as KonvaImage, Rect, Circle, Group, Transformer, Line } from 'react-konva'
import useImage from 'use-image'
import { CanvasElement, ElementStyle } from '../../types/designer'
import Konva from 'konva'
import { useState } from 'react'

interface CanvasRendererProps {
  elements: CanvasElement[]
  selectedIds?: string[]
  width: number
  height: number
  scale: number
  onSelect?: (id: string, multi: boolean) => void
  onChange?: (id: string, newAttrs: Partial<CanvasElement>) => void
  readOnly?: boolean
  backgroundImage?: string
  backgroundColor?: string
}

export interface CanvasRendererRef {
    getStage: () => Konva.Stage | null;
}

const URLImage = ({ src, ...props }: any) => {
  const [image] = useImage(src)
  return <KonvaImage image={image} {...props} />
}

const mapStyleToKonva = (style: ElementStyle, width: number, height: number) => {
  const base: any = {
    fill: style.fill,
    stroke: style.stroke,
    strokeWidth: style.strokeWidth,
    opacity: style.opacity,
    cornerRadius: style.borderRadius,
    shadowColor: style.shadowColor,
    shadowBlur: style.shadowBlur,
    shadowOffsetX: style.shadowOffsetX,
    shadowOffsetY: style.shadowOffsetY,
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontStyle: `${style.fontWeight || ''} ${style.fontStyle || ''}`.trim(),
    textDecoration: style.textDecoration,
    align: style.textAlign,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
  }

  // Handle legacy gradient properties
  if (style.gradientType === 'linear' && style.gradientColors && style.gradientColors.length >= 2) {
      const stops: any[] = [];
      style.gradientColors.forEach((color, index) => {
          stops.push(index / (style.gradientColors!.length - 1));
          stops.push(color);
      });

      base.fillPriority = 'linear-gradient';
      base.fillLinearGradientColorStops = stops;
      
      // Default horizontal
      base.fillLinearGradientStartPoint = { x: 0, y: 0 };
      base.fillLinearGradientEndPoint = { x: width, y: 0 };

      if (style.gradientDirection === 90) {
          base.fillLinearGradientEndPoint = { x: 0, y: height };
      }
  }

  // Handle new advanced gradient object
  if (style.gradient && typeof style.gradient === 'object') {
      const { type, angle, stops } = style.gradient as any;
      
      if (type === 'linear') {
          base.fillPriority = 'linear-gradient';
          
          const colorStops: any[] = [];
          if (Array.isArray(stops)) {
            stops.forEach((stop: any) => {
                colorStops.push(stop.offset);
                colorStops.push(stop.color);
            });
          }
          base.fillLinearGradientColorStops = colorStops;

          // Calculate start/end points based on angle
          const rad = ((angle || 0) * Math.PI) / 180;
          // Center of the rectangle
          const cx = width / 2;
          const cy = height / 2;
          // Diagonal length / 2 (radius of bounding circle)
          const r = Math.sqrt(width * width + height * height) / 2;
          
          // Calculate points on the bounding circle
          // Note: Konva gradient coordinates are relative to the shape's top-left (0,0)
          // We need to map angle to start/end points
          // 0 deg = Left to Right (Start: Left, End: Right)
          
          // Simplified logic:
          // Start point is "behind" the center in the direction of angle + 180
          // End point is "ahead" of the center in the direction of angle
          
          base.fillLinearGradientStartPoint = { 
              x: cx - r * Math.cos(rad), 
              y: cy - r * Math.sin(rad) 
          };
          base.fillLinearGradientEndPoint = { 
              x: cx + r * Math.cos(rad), 
              y: cy + r * Math.sin(rad) 
          };

      } else if (type === 'radial') {
          base.fillPriority = 'radial-gradient';
          const colorStops: any[] = [];
          if (Array.isArray(stops)) {
            stops.forEach((stop: any) => {
                colorStops.push(stop.offset);
                colorStops.push(stop.color);
            });
          }
          base.fillRadialGradientColorStops = colorStops;
          base.fillRadialGradientStartPoint = { x: width/2, y: height/2 };
          base.fillRadialGradientEndPoint = { x: width/2, y: height/2 };
          base.fillRadialGradientStartRadius = 0;
          base.fillRadialGradientEndRadius = Math.max(width, height) / 2;
      }
  }

  // Handle blendMode
  if (style.blendMode) {
      base.globalCompositeOperation = style.blendMode;
  }

  return base;
}

const RenderElement = ({ element, isSelected, onSelect, onChange, onDragMove, onDragEnd, readOnly }: any) => {
  const shapeRef = useRef<any>(null)
  const konvaStyle = mapStyleToKonva(element.style || {}, element.width, element.height)

  const commonProps = {
    id: element.id,
    name: 'object',
    ...element,
    ...konvaStyle,
    draggable: !readOnly && !element.locked,
    onClick: (e: any) => {
      if (readOnly) return
      e.cancelBubble = true
      onSelect?.(element.id, e.evt.shiftKey || e.evt.ctrlKey)
    },
    onTap: (e: any) => {
      if (readOnly) return
      e.cancelBubble = true
      onSelect?.(element.id, false)
    },
    onDragMove: (e: any) => {
        if (readOnly) return
        onDragMove?.(e)
    },
    onDragEnd: (e: any) => {
      if (readOnly) return
      onDragEnd?.(e)
      onChange?.(element.id, {
        x: e.target.x(),
        y: e.target.y(),
      })
    },
    onTransformEnd: (e: any) => {
      if (readOnly) return
      const node = shapeRef.current
      const scaleX = node.scaleX()
      const scaleY = node.scaleY()

      // Reset scale and update width/height/fontSize
      node.scaleX(1)
      node.scaleY(1)

      const updates: any = {
        x: node.x(),
        y: node.y(),
        rotation: node.rotation(),
        width: Math.max(5, node.width() * scaleX),
        height: Math.max(5, node.height() * scaleY),
      }

      if (element.type === 'text') {
        updates.style = {
            ...element.style,
            fontSize: (element.style?.fontSize || 16) * scaleY
        }
        updates.width = Math.max(5, node.width() * scaleX)
      }

      onChange?.(element.id, updates)
    },
  }

  if (element.type === 'text') {
    return <Text ref={shapeRef} text={element.text} {...commonProps} />
  }

  if (element.type === 'image') {
    return <URLImage ref={shapeRef} src={element.src} {...commonProps} />
  }

  if (element.type === 'shape') {
    if (element.shapeType === 'circle') {
        return <Circle ref={shapeRef} radius={element.width / 2} {...commonProps} />
    }
    return <Rect ref={shapeRef} {...commonProps} />
  }

  if (element.type === 'qr') {
      return (
          <Group ref={shapeRef} {...commonProps}>
              <Rect width={element.width} height={element.height} fill="#ffffff" stroke="#000000" />
              <Text text="QR Code" width={element.width} height={element.height} align="center" verticalAlign="middle" />
          </Group>
      )
  }

  return null
}

const CanvasRenderer = forwardRef<CanvasRendererRef, CanvasRendererProps>(({
  elements,
  selectedIds = [],
  width,
  height,
  scale,
  onSelect,
  onChange,
  readOnly = false,
  backgroundImage,
  backgroundColor = '#ffffff'
}, ref) => {
  const stageRef = useRef<any>(null)
  const trRef = useRef<any>(null)
  const layerRef = useRef<any>(null)
  const [guides, setGuides] = useState<any[]>([])

  useImperativeHandle(ref, () => ({
      getStage: () => stageRef.current
  }));

  useEffect(() => {
    if (trRef.current && stageRef.current) {
      const nodes = selectedIds
        .map((id) => stageRef.current.findOne('#' + id))
        .filter((node) => node !== undefined)
      
      trRef.current.nodes(nodes)
      trRef.current.getLayer().batchDraw()
    }
  }, [selectedIds, elements])

  const getLineGuideStops = (skipShape: any) => {
    const stage = stageRef.current;
    if (!stage) return { vertical: [], horizontal: [] };

    // Snap to stage edges and center
    const vertical = [0, (width * scale) / 2, width * scale];
    const horizontal = [0, (height * scale) / 2, height * scale];

    // Snap to other objects
    stage.find('.object').forEach((guideItem: any) => {
      if (guideItem === skipShape) return;
      const box = guideItem.getClientRect();
      vertical.push(box.x, box.x + box.width, box.x + box.width / 2);
      horizontal.push(box.y, box.y + box.height, box.y + box.height / 2);
    });
    return {
      vertical: vertical.flat(),
      horizontal: horizontal.flat(),
    };
  };

  const getObjectSnappingEdges = (node: any) => {
    const box = node.getClientRect();
    const absPos = node.absolutePosition();

    return {
      vertical: [
        { guide: Math.round(box.x), offset: Math.round(absPos.x - box.x), snap: 'start' },
        { guide: Math.round(box.x + box.width / 2), offset: Math.round(absPos.x - box.x - box.width / 2), snap: 'center' },
        { guide: Math.round(box.x + box.width), offset: Math.round(absPos.x - box.x - box.width), snap: 'end' },
      ],
      horizontal: [
        { guide: Math.round(box.y), offset: Math.round(absPos.y - box.y), snap: 'start' },
        { guide: Math.round(box.y + box.height / 2), offset: Math.round(absPos.y - box.y - box.height / 2), snap: 'center' },
        { guide: Math.round(box.y + box.height), offset: Math.round(absPos.y - box.y - box.height), snap: 'end' },
      ],
    };
  };

  const getGuides = (lineGuideStops: any, itemBounds: any) => {
    const resultV: any[] = [];
    const resultH: any[] = [];
    const GUIDELINE_OFFSET = 5;

    lineGuideStops.vertical.forEach((lineGuide: number) => {
      itemBounds.vertical.forEach((itemBound: any) => {
        const diff = Math.abs(lineGuide - itemBound.guide);
        if (diff < GUIDELINE_OFFSET) {
          resultV.push({ lineGuide: lineGuide, diff: diff, snap: itemBound.snap, offset: itemBound.offset });
        }
      });
    });

    lineGuideStops.horizontal.forEach((lineGuide: number) => {
      itemBounds.horizontal.forEach((itemBound: any) => {
        const diff = Math.abs(lineGuide - itemBound.guide);
        if (diff < GUIDELINE_OFFSET) {
          resultH.push({ lineGuide: lineGuide, diff: diff, snap: itemBound.snap, offset: itemBound.offset });
        }
      });
    });

    const guides: any[] = [];

    const minV = resultV.sort((a, b) => a.diff - b.diff)[0];
    if (minV) {
      guides.push({ lineGuide: minV.lineGuide, offset: minV.offset, orientation: 'V', snap: minV.snap });
    }

    const minH = resultH.sort((a, b) => a.diff - b.diff)[0];
    if (minH) {
      guides.push({ lineGuide: minH.lineGuide, offset: minH.offset, orientation: 'H', snap: minH.snap });
    }

    return guides;
  };

  const handleDragMove = (e: any) => {
    const layer = layerRef.current;
    const stage = stageRef.current;
    if (!layer || !stage) return;

    // clear all previous lines on the screen
    setGuides([]);

    const node = e.target;
    
    // find possible snapping lines
    const lineGuideStops = getLineGuideStops(node);
    const itemBounds = getObjectSnappingEdges(node);

    // find snapping points of current object
    const newGuides = getGuides(lineGuideStops, itemBounds);

    if (newGuides.length === 0) return;

    const absPos = node.absolutePosition();
    
    newGuides.forEach((lg) => {
      if (lg.orientation === 'V') {
        absPos.x = lg.lineGuide + lg.offset;
      } else if (lg.orientation === 'H') {
        absPos.y = lg.lineGuide + lg.offset;
      }
    });

    node.absolutePosition(absPos);
    setGuides(newGuides);
  };

  const handleDragEnd = (e: any) => {
    setGuides([]);
  };

  return (
    <Stage
        ref={stageRef}
        width={width * scale}
        height={height * scale}
        scaleX={scale}
        scaleY={scale}
        onMouseDown={(e) => {
            if (e.target === e.target.getStage()) {
                onSelect?.('', false)
            }
        }}
    >
      <Layer ref={layerRef}>
        <Rect width={width} height={height} fill={backgroundColor} />
        {backgroundImage && (
            <URLImage src={backgroundImage} width={width} height={height} />
        )}

        {elements.map((element) => (
            <RenderElement
                key={element.id}
                element={element}
                isSelected={selectedIds.includes(element.id)}
                onSelect={onSelect}
                onChange={onChange}
                onDragMove={handleDragMove}
                onDragEnd={handleDragEnd}
                readOnly={readOnly}
            />
        ))}

        {guides.map((guide, i) => {
            if (guide.orientation === 'V') {
                return (
                    <Line
                        key={i}
                        points={[guide.lineGuide / scale, 0, guide.lineGuide / scale, height]}
                        stroke="rgb(0, 161, 255)"
                        strokeWidth={1 / scale}
                        dash={[4 / scale, 6 / scale]}
                    />
                )
            } else {
                return (
                    <Line
                        key={i}
                        points={[0, guide.lineGuide / scale, width, guide.lineGuide / scale]}
                        stroke="rgb(0, 161, 255)"
                        strokeWidth={1 / scale}
                        dash={[4 / scale, 6 / scale]}
                    />
                )
            }
        })}

        {!readOnly && (
            <Transformer
                ref={trRef}
                boundBoxFunc={(oldBox, newBox) => {
                    if (newBox.width < 5 || newBox.height < 5) {
                        return oldBox
                    }
                    return newBox
                }}
            />
        )}
      </Layer>
    </Stage>
  )
})

export default CanvasRenderer


