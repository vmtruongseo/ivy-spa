import jsPDF from 'jspdf';
import Konva from 'konva';

export interface ExportOptions {
    format: 'png' | 'jpeg' | 'pdf';
    quality?: number;
    pixelRatio?: number;
    fileName?: string;
}

export const exportCanvas = async (stage: Konva.Stage, options: ExportOptions) => {
    const pixelRatio = options.pixelRatio || 2; // High resolution
    
    if (options.format === 'pdf') {
        const pdf = new jsPDF({
            orientation: stage.width() > stage.height() ? 'l' : 'p',
            unit: 'px',
            format: [stage.width(), stage.height()]
        });

        const dataUrl = stage.toDataURL({ pixelRatio });
        pdf.addImage(dataUrl, 'PNG', 0, 0, stage.width(), stage.height());
        pdf.save(options.fileName || 'design.pdf');
    } else {
        const dataUrl = stage.toDataURL({
            pixelRatio,
            mimeType: options.format === 'jpeg' ? 'image/jpeg' : 'image/png',
            quality: options.quality || 1
        });
        
        const link = document.createElement('a');
        link.download = options.fileName || `design.${options.format}`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

