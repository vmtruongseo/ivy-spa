import { TemplatePreset } from '../data/templates/types';
import { CanvasElement } from '../types/designer';

export interface CustomerData {
    id: string;
    name: string;
    email?: string;
    phone?: string;
    tier?: 'standard' | 'vip' | 'business';
    points?: number;
    avatarUrl?: string;
}

export interface CardData {
    id: string;
    serialNumber: string;
    issueDate: string;
    expiryDate?: string;
    value?: string; // For gift cards
    currency?: string;
}

export interface DynamicData {
    customer?: CustomerData;
    card?: CardData;
    custom?: Record<string, string>;
}

/**
 * Replaces placeholders in a string with values from DynamicData
 * Format: {{customer.name}}, {{card.expiryDate}}, etc.
 */
export function replacePlaceholders(text: string, data: DynamicData): string {
    return text.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
        const path = key.trim().split('.');
        let current: any = data;
        
        for (const part of path) {
            if (current === undefined || current === null) return match;
            current = current[part];
        }
        
        return current !== undefined ? String(current) : match;
    });
}

/**
 * Hydrates a single element with dynamic data
 */
function hydrateElement(element: CanvasElement, data: DynamicData): CanvasElement {
    const newElement = { ...element };

    // Handle Text Elements
    if (newElement.type === 'text' && newElement.text) {
        newElement.text = replacePlaceholders(newElement.text, data);
    }

    // Handle Image Elements (Avatar)
    if (newElement.type === 'image' && newElement.src === '{{customer.avatarUrl}}') {
        if (data.customer?.avatarUrl) {
            newElement.src = data.customer.avatarUrl;
        } else {
            // Fallback or keep placeholder if no avatar
            // newElement.src = '/assets/images/default-avatar.png'; 
        }
    }

    // Handle QR Codes (Dynamic Content)
    if ((newElement.type === 'qr' || newElement.type === 'qrcode')) {
        if (newElement.text) {
            newElement.text = replacePlaceholders(newElement.text, data);
        }
        if (newElement.qrData) {
            newElement.qrData = replacePlaceholders(newElement.qrData, data);
        }
    }

    return newElement;
}

/**
 * Hydrates a full template with dynamic data
 * Returns a new TemplatePreset with substituted values
 */
export function hydrateTemplate(template: TemplatePreset, data: DynamicData): TemplatePreset {
    const newTemplate = { ...template };

    if (Array.isArray(newTemplate.elements)) {
        newTemplate.elements = newTemplate.elements.map(el => hydrateElement(el, data));
    } else {
        // Handle double-sided templates
        newTemplate.elements = {
            front: newTemplate.elements.front.map(el => hydrateElement(el, data)),
            back: newTemplate.elements.back.map(el => hydrateElement(el, data))
        };
    }

    return newTemplate;
}

/**
 * Generates NDEF records consistent with the visual template data
 */
export function generateNDEFData(data: DynamicData) {
    const records = [];

    // 1. Unique URL (Deep Link)
    if (data.card?.id) {
        records.push({
            recordType: 'url',
            data: `https://ivyspa.com/card/${data.card.id}`
        });
    }

    // 2. Application Record (JSON)
    const appData = {
        t: 'ivy-card', // Type
        v: '1.0',      // Version
        cid: data.card?.id,
        uid: data.customer?.id,
        tier: data.customer?.tier,
        exp: data.card?.expiryDate
    };

    records.push({
        recordType: 'json',
        data: JSON.stringify(appData)
    });

    return records;
}
