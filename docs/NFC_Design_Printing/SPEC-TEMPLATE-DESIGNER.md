# Technical Specification: NFC Template Designer & Printing Engine

**Module:** `NFC-D` (Design & Printing)
**Status:** Draft
**Date:** 2025-12-15

## 1. Overview

The **NFC Template Designer** is a WYSIWYG (What You See Is What You Get) editor that allows administrators to design the visual layout of NFC membership cards. It uses `react-konva` for canvas rendering and `jspdf` for generating print-ready PDF files.

## 2. Data Structure (`nfc-templates`)

The template layout is stored as a JSON object in the `elements` field of the `nfc-templates` collection in PayloadCMS.

### 2.1. Canvas Element Schema

```typescript
type ElementType = 'text' | 'image' | 'qr_code' | 'shape';

interface CanvasElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  
  // Style Properties
  opacity?: number;
  fill?: string; // Hex color
  stroke?: string;
  strokeWidth?: number;
  
  // Text Specific
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  align?: 'left' | 'center' | 'right';
  
  // Image Specific
  src?: string; // URL to Media collection
  
  // Dynamic Data Binding
  isDynamic?: boolean;
  dataField?: 'customerName' | 'customerCode' | 'membershipTier' | 'qrCode';
}
```

### 2.2. Template Configuration

```typescript
interface NFCTemplate {
  id: string;
  name: string;
  dimensions: {
    width: number; // e.g., 1016px (86mm @ 300dpi)
    height: number; // e.g., 638px (54mm @ 300dpi)
  };
  elements: CanvasElement[];
  backgroundImage?: string; // URL
  isDefault: boolean;
}
```

## 3. Component Architecture

### 3.1. `DesignerEditor.tsx` (Main Component)

The main editor layout using `shadcn/ui` Resizable Panels.

-   **Left Sidebar (`Toolbox`):** Draggable items (Text, Image, QR).
-   **Center (`CanvasWorkspace`):** The `react-konva` stage. Handles drag-and-drop, resizing, and selection.
-   **Right Sidebar (`PropertiesPanel`):** Edit properties of the selected element (Color, Font, Data Binding).

### 3.2. `CanvasRenderer.tsx` (Core Logic)

A pure presentation component that renders the `Stage` and `Layer`. It is used in both the Editor and the Preview mode.

```tsx
// Props
interface CanvasRendererProps {
  elements: CanvasElement[];
  width: number;
  height: number;
  scale: number;
  onSelect?: (id: string) => void;
  onChange?: (newAttrs: CanvasElement) => void;
  readOnly?: boolean;
}
```

### 3.3. `CardPreview.tsx`

A wrapper around `CanvasRenderer` that injects mock data or real customer data into dynamic fields.

-   **Input:** `template` (JSON), `customer` (Object).
-   **Logic:** Replaces `{{customerName}}` with `customer.name`, generates QR code data URL for `{{qrCode}}`.

## 4. Printing Engine (`CardPrintService.ts`)

Handles the generation of high-resolution PDFs for printing.

### 4.1. Dependencies
-   `jspdf`: PDF generation.
-   `html2canvas` (optional): If rasterization is needed, but direct drawing commands to PDF is preferred for vector text.

### 4.2. Workflow

1.  **Load Template:** Fetch the JSON layout.
2.  **Load Data:** Fetch the list of selected customers.
3.  **Batch Processing:**
    -   For each customer, clone the template elements.
    -   Substitute dynamic fields with customer data.
    -   Generate QR Code (using `qrcode` lib) as a base64 image.
4.  **PDF Layout (Imposition):**
    -   Paper Size: A4 or A3.
    -   Grid: Calculate rows and columns based on card size (CR80: 85.60 × 53.98 mm).
    -   Margins & Bleed: Add crop marks.
5.  **Render:**
    -   Draw background image.
    -   Draw text elements (using `doc.text`).
    -   Draw images/QR (using `doc.addImage`).
6.  **Download:** Trigger browser download of `IVY_Cards_Batch_[Date].pdf`.

## 5. Migration Steps

1.  **Install Libraries:** `npm install react-konva konva jspdf qrcode`.
2.  **Port `EnhancedNFCTemplateDesigner.tsx`:**
    -   Replace Headless UI with Shadcn/UI.
    -   Update state management to use React Context or Zustand (if complex).
3.  **Implement `CardPrintService`:**
    -   Ensure 300 DPI calculation: `mm * 11.81 = pixels`.
    -   Test with Vietnamese characters (requires loading custom font into jsPDF).

## 6. UI/UX Requirements

-   **Tiffany Style:** The editor UI should be clean, using white backgrounds and Tiffany Blue accents for active states.
-   **Feedback:** Show a "Saving..." toast when auto-saving changes.
-   **Undo/Redo:** Implement history stack for canvas actions.
