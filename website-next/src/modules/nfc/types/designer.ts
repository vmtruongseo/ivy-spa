export type ElementType = 'text' | 'image' | 'qr' | 'qrcode' | 'shape' | 'group';

export interface GradientStop {
  offset: number;
  color: string;
}

export interface Gradient {
  type: 'linear' | 'radial';
  angle?: number;
  stops: GradientStop[];
}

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
  
  // New Advanced Effects
  meshGradient?: {
      enabled: boolean;
      color1: string;
      color2: string;
      color3: string;
      color4: string;
      speed: number;
  } | string;
  glassmorphism?: {
      enabled: boolean;
      blur: number;
      opacity: number;
      saturation: number;
  } | string;
  neonGlow?: {
      enabled: boolean;
      color: string;
      intensity: number;
  } | string;
  pattern?: {
      enabled: boolean;
      type: 'dots' | 'grid' | 'waves';
      color: string;
      opacity: number;
      scale: number;
  } | string;
  overlayPattern?: string; // For presets like 'dots', 'grid'
  maskImage?: string;
  blendMode?: string;
  filter?: string; // CSS filter string
  borderGradient?: string;

  // Gradient
  gradient?: Gradient | string; // Allow string for presets
  gradientType?: 'linear' | 'radial' | 'none'; // Legacy support
  gradientColors?: string[]; // Legacy support
  gradientDirection?: number; // Legacy support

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
  rotation?: number;
  zIndex?: number;
  visible?: boolean;
  locked?: boolean;
  groupId?: string;

  style?: ElementStyle;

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

export interface CanvasPage {
  id: string;
  name: string; // 'Front' | 'Back'
  elements: CanvasElement[];
  backgroundColor: string;
  backgroundImage?: string;
}

export interface DesignerState {
  pages: CanvasPage[];
  activePageId: string;
  selectedIds: string[];
  scale: number;
  history: CanvasPage[][]; // Array of page states
  historyIndex: number;
  clipboard: CanvasElement[];
  isDragging: boolean;
  isResizing: boolean;
  isRotating: boolean;
}

