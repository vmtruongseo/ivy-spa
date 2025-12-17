export type ElementType = 'text' | 'image' | 'qr' | 'shape' | 'group';

export interface ElementStyle {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  borderRadius?: number;
  
  // Shadow
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;

  // Advanced Effects
  blur?: number;
  glassEffect?: boolean;
  neonEffect?: boolean;
  
  // Gradient
  gradientType?: 'linear' | 'radial' | 'none';
  gradientColors?: string[]; // [start, end] or more
  gradientDirection?: number; // angle in degrees

  // Text Specific
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string | number;
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline' | 'line-through';
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  lineHeight?: number;
  letterSpacing?: number;
}

export interface CanvasElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  visible: boolean;
  locked: boolean;
  groupId?: string;

  style: ElementStyle;

  // Content
  text?: string;
  src?: string; // For image
  shapeType?: 'rectangle' | 'circle' | 'triangle' | 'star' | 'line';
  
  // QR Specific
  qrData?: string;
  
  // Dynamic Data
  isDynamic?: boolean;
  dataField?: string; // e.g. 'customer.name', 'card.code'
}

export interface NFCTemplate {
  id: string;
  name: string;
  dimensions: {
    width: number;
    height: number;
  };
  elements: CanvasElement[] | { front: CanvasElement[]; back: CanvasElement[] };
  backgroundImage?: string;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

