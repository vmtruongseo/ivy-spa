import { TemplatePreset, CARD_WIDTH, CARD_HEIGHT } from './types';

export const SEASONAL_PRESETS: TemplatePreset[] = [
    {
        id: 'ivy-holiday-2025',
        name: 'Holiday Gift Card 2025',
        description: 'Festive design for holiday season gifting',
        category: 'seasonal',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background - Red/Gold festive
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
                    fill: '#8B0000', // Dark Red
                }
            },
            // Gold Border
            {
                id: 'border',
                type: 'shape',
                x: 20,
                y: 20,
                width: CARD_WIDTH - 40,
                height: CARD_HEIGHT - 40,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: true,
                style: {
                    fill: 'transparent',
                    stroke: '#BF9850', // Gold
                    strokeWidth: 4
                }
            },
            // Title
            {
                id: 'title',
                type: 'text',
                x: CARD_WIDTH / 2 - 200,
                y: 100,
                width: 400,
                height: 80,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'HAPPY HOLIDAYS',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 60,
                    fontWeight: 'bold',
                    fill: '#BF9850', // Gold
                    textAlign: 'center'
                }
            },
            // Value
            {
                id: 'value',
                type: 'text',
                x: CARD_WIDTH / 2 - 150,
                y: 300,
                width: 300,
                height: 100,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{card.value}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 80,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'center'
                }
            }
        ]
    },
    {
        id: 'ivy-anniversary-vip',
        name: 'VIP Anniversary Coupon',
        description: 'Special anniversary reward for VIP members',
        category: 'seasonal',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background - Tiffany Blue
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
                    fill: '#0ABAB5', // Tiffany Blue
                }
            },
             // Decorative Circle
            {
                id: 'circle',
                type: 'shape',
                x: CARD_WIDTH - 300,
                y: -100,
                width: 400,
                height: 400,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: true,
                style: {
                    fill: '#FFFFFF',
                    opacity: 0.1,
                    borderRadius: 200
                }
            },
            // Title
            {
                id: 'title',
                type: 'text',
                x: 50,
                y: 50,
                width: 500,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'HAPPY ANNIVERSARY',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 48,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'left'
                }
            },
            // Offer
            {
                id: 'offer',
                type: 'text',
                x: 50,
                y: 200,
                width: 600,
                height: 150,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{card.value}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 72,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'left'
                }
            }
        ]
    },
    {
        id: 'ivy-lunar-new-year',
        name: 'Lunar New Year (Tet)',
        description: 'Traditional red and gold design for Tet holiday',
        category: 'seasonal',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background - Lucky Red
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
                    fill: '#D70018', // Vivid Red
                }
            },
            // Gold Circle (Sun/Moon)
            {
                id: 'sun',
                type: 'shape',
                x: CARD_WIDTH / 2 - 150,
                y: CARD_HEIGHT / 2 - 150,
                width: 300,
                height: 300,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: true,
                style: {
                    fill: '#FFD700', // Gold
                    opacity: 0.2,
                    borderRadius: 150
                }
            },
            // Greeting
            {
                id: 'greeting',
                type: 'text',
                x: CARD_WIDTH / 2 - 300,
                y: 150,
                width: 600,
                height: 100,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'CHÚC MỪNG\nNĂM MỚI',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 72,
                    fontWeight: 'bold',
                    fill: '#FFD700', // Gold
                    textAlign: 'center',
                    letterSpacing: 2
                }
            },
            // Year
            {
                id: 'year',
                type: 'text',
                x: CARD_WIDTH / 2 - 100,
                y: 350,
                width: 200,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{custom.year}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 48,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'center'
                }
            }
        ]
    },
    {
        id: 'ivy-womens-day',
        name: 'International Women\'s Day',
        description: 'Elegant floral theme for March 8th',
        category: 'seasonal',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background - Soft Pink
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
                    fill: '#FCE4EC', // Pink 50
                }
            },
            // Side Accent
            {
                id: 'accent',
                type: 'shape',
                x: 0,
                y: 0,
                width: 200,
                height: CARD_HEIGHT,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: true,
                style: {
                    fill: '#F48FB1', // Pink 200
                }
            },
            // Title
            {
                id: 'title',
                type: 'text',
                x: 250,
                y: 100,
                width: 600,
                height: 80,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'HAPPY WOMEN\'S DAY',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 56,
                    fontWeight: 'bold',
                    fill: '#880E4F', // Pink 900
                    textAlign: 'left'
                }
            },
            // Date
            {
                id: 'date',
                type: 'text',
                x: 250,
                y: 200,
                width: 300,
                height: 40,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'MARCH 8TH',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 32,
                    fontWeight: 'normal',
                    fill: '#AD1457', // Pink 800
                    textAlign: 'left',
                    letterSpacing: 4
                }
            }
        ]
    },
    {
        id: 'ivy-valentines',
        name: 'Valentine\'s Special',
        description: 'Romantic theme for couples',
        category: 'seasonal',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background - Deep Red Gradient (simulated with solid for now)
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
                    fill: '#B71C1C', // Red 900
                }
            },
            // Heart Shape (simulated with circle for now, or text)
            {
                id: 'heart-text',
                type: 'text',
                x: CARD_WIDTH / 2 - 100,
                y: 100,
                width: 200,
                height: 200,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: false,
                text: '♥',
                style: {
                    fontFamily: 'Arial',
                    fontSize: 200,
                    fontWeight: 'bold',
                    fill: '#FFCDD2', // Red 100
                    textAlign: 'center',
                    opacity: 0.2
                }
            },
            // Title
            {
                id: 'title',
                type: 'text',
                x: CARD_WIDTH / 2 - 300,
                y: 250,
                width: 600,
                height: 80,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'VALENTINE\'S DAY',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 60,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'center'
                }
            },
            // Subtitle
            {
                id: 'subtitle',
                type: 'text',
                x: CARD_WIDTH / 2 - 200,
                y: 350,
                width: 400,
                height: 50,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{card.value}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 30,
                    fontWeight: 'normal',
                    fill: '#FFCDD2',
                    textAlign: 'center',
                    letterSpacing: 2
                }
            }
        ]
    }
];
