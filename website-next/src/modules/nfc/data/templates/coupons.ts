import { TemplatePreset, CARD_WIDTH, CARD_HEIGHT } from './types';

export const COUPON_PRESETS: TemplatePreset[] = [
    {
        id: 'ivy-generic-coupon',
        name: 'Standard Coupon',
        description: 'Generic discount coupon',
        category: 'coupon',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background - White
            {
                id: 'bg',
                type: 'shape',
                x: 0,
                y: 0,
                width: CARD_WIDTH,
                height: CARD_HEIGHT,
                rotation: 0,
                zIndex: 0,
                visible: true,
                locked: true,
                style: {
                    fill: '#FFFFFF',
                    stroke: '#0ABAB5',
                    strokeWidth: 2
                }
            },
            // Dashed Line (Cut here)
            {
                id: 'cut-line',
                type: 'shape',
                x: CARD_WIDTH - 250,
                y: 20,
                width: 2,
                height: CARD_HEIGHT - 40,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: true,
                style: {
                    fill: 'transparent',
                    stroke: '#CCCCCC',
                    strokeWidth: 2,
                    // dashArray: [10, 10] // Assuming style supports this, if not, solid line
                }
            },
            // Discount Text
            {
                id: 'discount',
                type: 'text',
                x: 50,
                y: 150,
                width: 400,
                height: 100,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{card.value}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 96,
                    fontWeight: 'bold',
                    fill: '#0ABAB5',
                    textAlign: 'left'
                }
            }
        ]
    }
];
