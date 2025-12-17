import { CanvasElement } from '../../types/designer';

export interface TemplatePreset {
    id: string;
    name: string;
    description: string;
    category: 'member' | 'vip' | 'staff' | 'gift' | 'standard' | 'business' | 'event' | 'coupon' | 'seasonal';
    width: number;
    height: number;
    elements: CanvasElement[] | { front: CanvasElement[]; back: CanvasElement[] };
    thumbnail?: string;
}

export const CARD_WIDTH = 1016; // 85.6mm @ 300dpi
export const CARD_HEIGHT = 648; // 54mm @ 300dpi
