import { TemplatePreset, CARD_WIDTH, CARD_HEIGHT } from './types';

export const LEGACY_PRESETS: TemplatePreset[] = [
    {
        id: 'ivy-standard-member',
        name: 'Standard Member',
        description: 'Clean white design with Tiffany Blue accents',
        category: 'member',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background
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
                    fill: '#FFFAFB', // Snow White
                }
            },
            // Header Bar
            {
                id: 'header-bar',
                type: 'shape',
                x: 0,
                y: 0,
                width: CARD_WIDTH,
                height: 120,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: true,
                style: {
                    fill: '#0ABAB5', // Tiffany Blue
                }
            },
            // Logo Text
            {
                id: 'logo-text',
                type: 'text',
                x: 50,
                y: 40,
                width: 300,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'IVY BEAUTY & SPA',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 48,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'left'
                }
            },
            // Member Name Label
            {
                id: 'name-label',
                type: 'text',
                x: 50,
                y: 200,
                width: 200,
                height: 30,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'MEMBER NAME',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 24,
                    fontWeight: 'normal',
                    fill: '#0ABAB5',
                    letterSpacing: 2
                }
            },
            // Member Name Value
            {
                id: 'name-value',
                type: 'text',
                x: 50,
                y: 240,
                width: 600,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{customer.name}}',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 56,
                    fontWeight: 'bold',
                    fill: '#2B2C28'
                }
            },
            // Member ID
            {
                id: 'member-id',
                type: 'text',
                x: 50,
                y: 550,
                width: 300,
                height: 40,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'ID: {{customer.id}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 32,
                    fill: '#666666'
                }
            },
            // QR Code
            {
                id: 'qr-code',
                type: 'qr',
                x: 800,
                y: 450,
                width: 150,
                height: 150,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'https://ivyspa.vn/member/{{customer.id}}',
                style: {
                    fill: '#000000'
                }
            }
        ]
    },
    {
        id: 'ivy-vip-gold',
        name: 'VIP Gold Member',
        description: 'Luxurious black and gold design',
        category: 'vip',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background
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
                    fill: '#2B2C28', // Ink Black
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
            // Logo Text
            {
                id: 'logo-text',
                type: 'text',
                x: 0,
                y: 80,
                width: CARD_WIDTH,
                height: 80,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'IVY BEAUTY & SPA',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 64,
                    fontWeight: 'bold',
                    fill: '#BF9850',
                    textAlign: 'center',
                    letterSpacing: 4
                }
            },
            // VIP Badge
            {
                id: 'vip-badge',
                type: 'text',
                x: 0,
                y: 180,
                width: CARD_WIDTH,
                height: 50,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{custom.tierName}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 36,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'center',
                    letterSpacing: 8
                }
            },
            // Member Name
            {
                id: 'name-value',
                type: 'text',
                x: 0,
                y: 350,
                width: CARD_WIDTH,
                height: 70,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{customer.name}}',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 72,
                    fontWeight: 'bold',
                    fill: '#BF9850', // Gold
                    textAlign: 'center',
                    shadowColor: '#000000',
                    shadowBlur: 10
                }
            }
        ]
    },
    {
        id: 'ivy-staff-card',
        name: 'Staff ID Card',
        description: 'Professional ID with photo placeholder',
        category: 'staff',
        width: CARD_HEIGHT, // Vertical orientation usually
        height: CARD_WIDTH,
        elements: [
            // Background
            {
                id: 'bg',
                type: 'shape',
                x: 0,
                y: 0,
                width: CARD_HEIGHT,
                height: CARD_WIDTH,
                rotation: 0,
                zIndex: 0,
                visible: true,
                locked: true,
                style: {
                    fill: '#FFFFFF',
                }
            },
            // Top Bar
            {
                id: 'top-bar',
                type: 'shape',
                x: 0,
                y: 0,
                width: CARD_HEIGHT,
                height: 150,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: true,
                style: {
                    fill: '#2B2C28',
                }
            },
            // Logo
            {
                id: 'logo',
                type: 'text',
                x: 0,
                y: 50,
                width: CARD_HEIGHT,
                height: 50,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'IVY SPA',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 48,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'center'
                }
            },
            // Photo Placeholder
            {
                id: 'photo',
                type: 'image',
                x: (CARD_HEIGHT - 300) / 2,
                y: 200,
                width: 300,
                height: 400,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                src: '{{customer.avatarUrl}}',
                style: {
                    fill: '#E5E5E5',
                    stroke: '#0ABAB5',
                    strokeWidth: 2
                }
            },
            // Staff Name
            {
                id: 'staff-name',
                type: 'text',
                x: 0,
                y: 650,
                width: CARD_HEIGHT,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{customer.name}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 48,
                    fontWeight: 'bold',
                    fill: '#2B2C28',
                    textAlign: 'center'
                }
            },
            // Role
            {
                id: 'staff-role',
                type: 'text',
                x: 0,
                y: 720,
                width: CARD_HEIGHT,
                height: 40,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{custom.role}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 32,
                    fill: '#0ABAB5',
                    textAlign: 'center'
                }
            }
        ]
    },
    {
        id: 'ivy-gift-card',
        name: 'Luxury Gift Card',
        description: 'Elegant gift card design',
        category: 'gift',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background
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
            // Ribbon Effect (White Stripe)
            {
                id: 'ribbon',
                type: 'shape',
                x: 0,
                y: 200,
                width: CARD_WIDTH,
                height: 248,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: true,
                style: {
                    fill: '#FFFFFF',
                    opacity: 0.1
                }
            },
            // Gift Text
            {
                id: 'gift-text',
                type: 'text',
                x: 0,
                y: 240,
                width: CARD_WIDTH,
                height: 100,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{custom.message}}',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 80,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'center'
                }
            },
            // Value Placeholder
            {
                id: 'value-text',
                type: 'text',
                x: 0,
                y: 360,
                width: CARD_WIDTH,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{card.value}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 48,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'center'
                }
            },
            // Logo Small
            {
                id: 'logo-small',
                type: 'text',
                x: 0,
                y: 550,
                width: CARD_WIDTH,
                height: 30,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'IVY BEAUTY & SPA',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 24,
                    fill: '#FFFFFF',
                    textAlign: 'center',
                    letterSpacing: 4
                }
            }
        ]
    },
    {
        id: 'ivy-minimal-qr',
        name: 'Minimalist QR',
        description: 'Clean design focused on QR code',
        category: 'standard',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background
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
                }
            },
            // Large QR Code
            {
                id: 'qr-code',
                type: 'qr',
                x: (CARD_WIDTH - 300) / 2,
                y: (CARD_HEIGHT - 300) / 2 - 50,
                width: 300,
                height: 300,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'https://ivy.spa/card/{{card.id}}',
                style: {
                    fill: '#000000'
                }
            },
            // Scan Text
            {
                id: 'scan-text',
                type: 'text',
                x: 0,
                y: 500,
                width: CARD_WIDTH,
                height: 40,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'SCAN TO CONNECT',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 32,
                    fill: '#2B2C28',
                    textAlign: 'center',
                    letterSpacing: 4
                }
            },
            // Bottom Logo
            {
                id: 'logo-bottom',
                type: 'text',
                x: 0,
                y: 580,
                width: CARD_WIDTH,
                height: 30,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'IVY BEAUTY & SPA',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 24,
                    fontWeight: 'bold',
                    fill: '#0ABAB5',
                    textAlign: 'center'
                }
            }
        ]
    },
    {
        id: 'ivy-vip-silver',
        name: 'VIP Silver Member',
        description: 'Sleek silver design for tiered members',
        category: 'vip',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background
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
                    fill: '#F0F0F0', // Light Silver/Grey
                }
            },
            // Silver Gradient/Shape
            {
                id: 'silver-accent',
                type: 'shape',
                x: 0,
                y: 0,
                width: 300,
                height: CARD_HEIGHT,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: true,
                style: {
                    fill: '#D0D0D0',
                }
            },
            // Logo
            {
                id: 'logo',
                type: 'text',
                x: 350,
                y: 80,
                width: 600,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'IVY BEAUTY & SPA',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 48,
                    fontWeight: 'bold',
                    fill: '#2B2C28',
                    textAlign: 'left'
                }
            },
            // Member Name
            {
                id: 'member-name',
                type: 'text',
                x: 350,
                y: 250,
                width: 600,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{customer.name}}',
                style: {
                    fontFamily: 'Futura',
                    fontSize: 56,
                    fontWeight: 'bold',
                    fill: '#2B2C28',
                    textAlign: 'left'
                }
            },
            // Tier
            {
                id: 'tier-text',
                type: 'text',
                x: 350,
                y: 320,
                width: 600,
                height: 40,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{custom.tierName}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 32,
                    fill: '#888888',
                    textAlign: 'left',
                    letterSpacing: 4
                }
            },
            // QR Code
            {
                id: 'qr-code',
                type: 'qr',
                x: 50,
                y: 224, // Centered vertically in the grey bar (648-200)/2
                width: 200,
                height: 200,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'https://ivy.spa/card/{{card.id}}',
                style: {
                    fill: '#2B2C28'
                }
            }
        ]
    },
    {
        id: 'ivy-business-card',
        name: 'Digital Business Card',
        description: 'Professional networking layout',
        category: 'business',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background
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
                }
            },
            // Accent Line
            {
                id: 'accent-line',
                type: 'shape',
                x: 50,
                y: 150,
                width: 100,
                height: 4,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: true,
                style: {
                    fill: '#0ABAB5', // Tiffany Blue
                }
            },
            // Name
            {
                id: 'name',
                type: 'text',
                x: 50,
                y: 80,
                width: 600,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{customer.name}}',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 56,
                    fontWeight: 'bold',
                    fill: '#2B2C28',
                    textAlign: 'left'
                }
            },
            // Title
            {
                id: 'title',
                type: 'text',
                x: 50,
                y: 180,
                width: 600,
                height: 40,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{custom.title}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 28,
                    fill: '#666666',
                    textAlign: 'left',
                    letterSpacing: 2
                }
            },
            // Contact Info
            {
                id: 'contact-phone',
                type: 'text',
                x: 50,
                y: 450,
                width: 500,
                height: 30,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{customer.phone}}',
                style: {
                    fontFamily: 'Futura',
                    fontSize: 24,
                    fill: '#2B2C28',
                    textAlign: 'left'
                }
            },
            {
                id: 'contact-email',
                type: 'text',
                x: 50,
                y: 500,
                width: 500,
                height: 30,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{customer.email}}',
                style: {
                    fontFamily: 'Futura',
                    fontSize: 24,
                    fill: '#2B2C28',
                    textAlign: 'left'
                }
            },
            // QR Code (Right side)
            {
                id: 'qr-code',
                type: 'qr',
                x: 700,
                y: 174, // Centered vertically
                width: 250,
                height: 250,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'https://ivy.spa/card/{{card.id}}',
                style: {
                    fill: '#0ABAB5'
                }
            },
            // Scan Me
            {
                id: 'scan-me',
                type: 'text',
                x: 700,
                y: 450,
                width: 250,
                height: 30,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'SCAN TO SAVE CONTACT',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 18,
                    fill: '#999999',
                    textAlign: 'center'
                }
            }
        ]
    },
    {
        id: 'ivy-event-pass',
        name: 'Event Access Pass',
        description: 'Dark theme for exclusive events',
        category: 'event',
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        elements: [
            // Background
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
                    fill: '#111111', // Almost Black
                }
            },
            // Accent Circle
            {
                id: 'accent-circle',
                type: 'shape',
                x: 600,
                y: -100,
                width: 500,
                height: 500,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: true,
                style: {
                    fill: '#0ABAB5',
                    opacity: 0.2,
                    borderRadius: 250 // Circle attempt (though shape is rect usually, assuming renderer handles radius)
                }
            },
            // Event Name
            {
                id: 'event-name',
                type: 'text',
                x: 50,
                y: 100,
                width: 600,
                height: 80,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{custom.eventName}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 64,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'left'
                }
            },
            // Date
            {
                id: 'event-date',
                type: 'text',
                x: 50,
                y: 180,
                width: 600,
                height: 40,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{custom.date}}',
                style: {
                    fontFamily: 'Futura',
                    fontSize: 32,
                    fill: '#0ABAB5',
                    textAlign: 'left'
                }
            },
            // Access Level
            {
                id: 'access-level',
                type: 'text',
                x: 50,
                y: 450,
                width: 400,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{custom.accessLevel}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 48,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'left',
                    stroke: '#FFFFFF',
                    strokeWidth: 2
                }
            },
            // QR Code
            {
                id: 'qr-code',
                type: 'qr',
                x: 700,
                y: 350,
                width: 200,
                height: 200,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'https://ivy.spa/event/{{card.id}}',
                style: {
                    fill: '#FFFFFF'
                }
            }
        ]
    },
    {
        id: 'ivy-vertical-full-cover',
        name: 'Vertical Full Cover',
        description: 'Modern vertical design with full background image',
        category: 'vip',
        width: CARD_HEIGHT, // 648
        height: CARD_WIDTH, // 1016
        elements: [
            // Background Image Placeholder
            {
                id: 'bg-image',
                type: 'shape',
                x: 0,
                y: 0,
                width: CARD_HEIGHT,
                height: CARD_WIDTH,
                rotation: 0,
                zIndex: 0,
                visible: true,
                locked: true,
                style: {
                    fill: '#222222', // Dark placeholder
                }
            },
            // Overlay Gradient (simulated with semi-transparent rect)
            {
                id: 'overlay',
                type: 'shape',
                x: 0,
                y: CARD_WIDTH - 400,
                width: CARD_HEIGHT,
                height: 400,
                rotation: 0,
                zIndex: 1,
                visible: true,
                locked: true,
                style: {
                    fill: '#000000',
                    opacity: 0.7
                }
            },
            // Name
            {
                id: 'name',
                type: 'text',
                x: 40,
                y: CARD_WIDTH - 350,
                width: CARD_HEIGHT - 80,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{customer.name}}',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 56,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'center'
                }
            },
            // Title
            {
                id: 'title',
                type: 'text',
                x: 40,
                y: CARD_WIDTH - 280,
                width: CARD_HEIGHT - 80,
                height: 40,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{custom.title}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 28,
                    fill: '#0ABAB5', // Tiffany Blue
                    textAlign: 'center',
                    letterSpacing: 2
                }
            },
            // QR Code
            {
                id: 'qr-code',
                type: 'qr',
                x: (CARD_HEIGHT - 200) / 2,
                y: CARD_WIDTH - 220,
                width: 200,
                height: 200,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'https://ivy.spa/card/{{card.id}}',
                style: {
                    fill: '#FFFFFF'
                }
            }
        ]
    },
    {
        id: 'ivy-vertical-split',
        name: 'Vertical Split Portrait',
        description: 'Professional split layout for staff',
        category: 'staff',
        width: CARD_HEIGHT,
        height: CARD_WIDTH,
        elements: [
            // Top Half (Image Placeholder)
            {
                id: 'top-bg',
                type: 'shape',
                x: 0,
                y: 0,
                width: CARD_HEIGHT,
                height: CARD_WIDTH / 2,
                rotation: 0,
                zIndex: 0,
                visible: true,
                locked: true,
                style: {
                    fill: '#E5E5E5',
                }
            },
            // Bottom Half (Black)
            {
                id: 'bottom-bg',
                type: 'shape',
                x: 0,
                y: CARD_WIDTH / 2,
                width: CARD_HEIGHT,
                height: CARD_WIDTH / 2,
                rotation: 0,
                zIndex: 0,
                visible: true,
                locked: true,
                style: {
                    fill: '#1A1A1A',
                }
            },
            // Logo Circle
            {
                id: 'logo-circle',
                type: 'shape',
                x: (CARD_HEIGHT - 160) / 2,
                y: (CARD_WIDTH / 2) - 80,
                width: 160,
                height: 160,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: true,
                style: {
                    fill: '#0ABAB5',
                    stroke: '#FFFFFF',
                    strokeWidth: 4,
                    borderRadius: 80 // Circle
                }
            },
            // Name
            {
                id: 'name',
                type: 'text',
                x: 40,
                y: (CARD_WIDTH / 2) + 100,
                width: CARD_HEIGHT - 80,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{customer.name}}',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 48,
                    fontWeight: 'bold',
                    fill: '#FFFFFF',
                    textAlign: 'center',
                    letterSpacing: 2
                }
            },
            // Role
            {
                id: 'role',
                type: 'text',
                x: 40,
                y: (CARD_WIDTH / 2) + 160,
                width: CARD_HEIGHT - 80,
                height: 30,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{custom.role}}',
                style: {
                    fontFamily: 'Futura',
                    fontSize: 24,
                    fill: '#888888',
                    textAlign: 'center',
                    letterSpacing: 4
                }
            },
            // Contact Info
            {
                id: 'contact',
                type: 'text',
                x: 40,
                y: CARD_WIDTH - 150,
                width: CARD_HEIGHT - 80,
                height: 100,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: '{{customer.phone}}\n{{customer.email}}\n{{custom.website}}',
                style: {
                    fontFamily: 'Futura',
                    fontSize: 20,
                    fill: '#CCCCCC',
                    textAlign: 'center',
                    lineHeight: 1.5
                }
            }
        ]
    },
    {
        id: 'ivy-vertical-minimal',
        name: 'Vertical Minimalist',
        description: 'Clean vertical layout with large QR',
        category: 'standard',
        width: CARD_HEIGHT,
        height: CARD_WIDTH,
        elements: [
            // Background
            {
                id: 'bg',
                type: 'shape',
                x: 0,
                y: 0,
                width: CARD_HEIGHT,
                height: CARD_WIDTH,
                rotation: 0,
                zIndex: 0,
                visible: true,
                locked: true,
                style: {
                    fill: '#FFFFFF',
                }
            },
            // Top Logo
            {
                id: 'logo',
                type: 'text',
                x: 0,
                y: 100,
                width: CARD_HEIGHT,
                height: 60,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'IVY SPA',
                style: {
                    fontFamily: 'Playfair Display',
                    fontSize: 64,
                    fontWeight: 'bold',
                    fill: '#2B2C28',
                    textAlign: 'center'
                }
            },
            // QR Code
            {
                id: 'qr-code',
                type: 'qr',
                x: (CARD_HEIGHT - 400) / 2,
                y: (CARD_WIDTH - 400) / 2,
                width: 400,
                height: 400,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'https://ivy.spa/card/{{card.id}}',
                style: {
                    fill: '#000000'
                }
            },
            // Bottom Text
            {
                id: 'bottom-text',
                type: 'text',
                x: 0,
                y: CARD_WIDTH - 150,
                width: CARD_HEIGHT,
                height: 40,
                rotation: 0,
                zIndex: 2,
                visible: true,
                locked: false,
                text: 'SCAN ME',
                style: {
                    fontFamily: 'Montserrat',
                    fontSize: 32,
                    fontWeight: 'bold',
                    fill: '#0ABAB5',
                    textAlign: 'center',
                    letterSpacing: 8
                }
            }
        ]
    },
    {
        id: 'ivy-artist-portfolio',
        name: 'Artist Portfolio',
        description: 'Vertical design for artists and musicians',
        category: 'business',
        width: 648,
        height: 1016,
        elements: {
            front: [
                {
                    id: 'bg-front',
                    type: 'shape',
                    x: 0,
                    y: 0,
                    width: 648,
                    height: 1016,
                    rotation: 0,
                    zIndex: 0,
                    visible: true,
                    locked: true,
                    style: {
                        fill: '#1A1A1A'
                    }
                },
                {
                    id: 'photo',
                    type: 'shape',
                    x: 0,
                    y: 0,
                    width: 648,
                    height: 700,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: {
                        fill: '#333333'
                    }
                },
                {
                    id: 'overlay',
                    type: 'shape',
                    x: 0,
                    y: 550,
                    width: 648,
                    height: 150,
                    rotation: 0,
                    zIndex: 2,
                    visible: true,
                    locked: false,
                    style: {
                        fill: '#808080',
                        opacity: 0.9
                    }
                },
                {
                    id: 'name-front',
                    type: 'text',
                    x: 0,
                    y: 590,
                    width: 648,
                    height: 50,
                    rotation: 0,
                    zIndex: 3,
                    visible: true,
                    locked: false,
                    text: '{{customer.name}}',
                    style: {
                        fontFamily: 'Playfair Display',
                        fontSize: 40,
                        fontWeight: 'bold',
                        fill: '#FFFFFF',
                        textAlign: 'center',
                        letterSpacing: 2
                    }
                },
                {
                    id: 'title-front',
                    type: 'text',
                    x: 0,
                    y: 640,
                    width: 648,
                    height: 30,
                    rotation: 0,
                    zIndex: 3,
                    visible: true,
                    locked: false,
                    text: '{{custom.role}}',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 20,
                        fontWeight: 'normal',
                        fill: '#FFFFFF',
                        textAlign: 'center',
                        letterSpacing: 1
                    }
                }
            ],
            back: [
                {
                    id: 'bg-back',
                    type: 'shape',
                    x: 0,
                    y: 0,
                    width: 648,
                    height: 1016,
                    rotation: 0,
                    zIndex: 0,
                    visible: true,
                    locked: true,
                    style: {
                        fill: '#FFFFFF'
                    }
                },
                {
                    id: 'name-back',
                    type: 'text',
                    x: 0,
                    y: 100,
                    width: 648,
                    height: 50,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: '{{customer.name}}',
                    style: {
                        fontFamily: 'Playfair Display',
                        fontSize: 36,
                        fontWeight: 'bold',
                        fill: '#000000',
                        textAlign: 'center',
                        letterSpacing: 2
                    }
                },
                {
                    id: 'title-back',
                    type: 'text',
                    x: 0,
                    y: 150,
                    width: 648,
                    height: 30,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: '{{custom.role}}',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 18,
                        fontWeight: 'normal',
                        fill: '#000000',
                        textAlign: 'center',
                        letterSpacing: 1
                    }
                },
                {
                    id: 'qr-code',
                    type: 'qr',
                    x: 174,
                    y: 250,
                    width: 300,
                    height: 300,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'https://ivy.spa/card/{{card.id}}',
                    style: {
                        fill: '#000000'
                    }
                },
                {
                    id: 'contact',
                    type: 'text',
                    x: 0,
                    y: 600,
                    width: 648,
                    height: 100,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: '{{customer.phone}}\n{{customer.email}}\n{{custom.website}}',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 16,
                        fontWeight: 'normal',
                        fill: '#000000',
                        textAlign: 'center',
                        lineHeight: 1.8
                    }
                },
                {
                    id: 'social-header',
                    type: 'text',
                    x: 0,
                    y: 750,
                    width: 648,
                    height: 50,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'FOLLOW ME ON SOCIAL MEDIA\n{{custom.social_handle}}',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 14,
                        fontWeight: 'bold',
                        fill: '#000000',
                        textAlign: 'center',
                        lineHeight: 1.5
                    }
                },
                {
                    id: 'social-1',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 174,
                    y: 850,
                    width: 40,
                    height: 40,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#000000' }
                },
                {
                    id: 'social-2',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 234,
                    y: 850,
                    width: 40,
                    height: 40,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#000000' }
                },
                {
                    id: 'social-3',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 294,
                    y: 850,
                    width: 40,
                    height: 40,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#000000' }
                },
                {
                    id: 'social-4',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 354,
                    y: 850,
                    width: 40,
                    height: 40,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#000000' }
                },
                {
                    id: 'social-5',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 414,
                    y: 850,
                    width: 40,
                    height: 40,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#000000' }
                }
            ]
        }
    },
    {
        id: 'ivy-instagram-profile',
        name: 'Instagram Profile',
        description: 'Social media style profile with photo grid',
        category: 'business',
        width: 648,
        height: 1016,
        elements: {
            front: [
                {
                    id: 'bg-front',
                    type: 'shape',
                    x: 0,
                    y: 0,
                    width: 648,
                    height: 1016,
                    rotation: 0,
                    zIndex: 0,
                    visible: true,
                    locked: true,
                    style: {
                        fill: '#000000'
                    }
                },
                {
                    id: 'main-photo',
                    type: 'shape',
                    x: 0,
                    y: 0,
                    width: 648,
                    height: 600,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: {
                        fill: '#333333'
                    }
                },
                {
                    id: 'name-front',
                    type: 'text',
                    x: 0,
                    y: 620,
                    width: 648,
                    height: 40,
                    rotation: 0,
                    zIndex: 2,
                    visible: true,
                    locked: false,
                    text: '{{customer.name}}',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 24,
                        fontWeight: 'normal',
                        fill: '#FFFFFF',
                        textAlign: 'center',
                        letterSpacing: 4
                    }
                },
                {
                    id: 'title-front',
                    type: 'text',
                    x: 0,
                    y: 660,
                    width: 648,
                    height: 60,
                    rotation: 0,
                    zIndex: 2,
                    visible: true,
                    locked: false,
                    text: '{{custom.role}}',
                    style: {
                        fontFamily: 'Playfair Display',
                        fontSize: 48,
                        fontWeight: 'normal',
                        fill: '#FFFFFF',
                        textAlign: 'center',
                        letterSpacing: 2
                    }
                },
                {
                    id: 'qr-code',
                    type: 'qr',
                    x: 224,
                    y: 740,
                    width: 200,
                    height: 200,
                    rotation: 0,
                    zIndex: 2,
                    visible: true,
                    locked: false,
                    text: 'https://ivy.spa/card/{{card.id}}',
                    style: {
                        fill: '#FFFFFF',
                        stroke: '#FFFFFF',
                        strokeWidth: 4
                    }
                },
                {
                    id: 'cta-text',
                    type: 'text',
                    x: 0,
                    y: 960,
                    width: 648,
                    height: 30,
                    rotation: 0,
                    zIndex: 2,
                    visible: true,
                    locked: false,
                    text: 'BOOK YOUR APPOINTMENT TODAY',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 16,
                        fontWeight: 'normal',
                        fill: '#FFFFFF',
                        textAlign: 'center',
                        letterSpacing: 1
                    }
                }
            ],
            back: [
                {
                    id: 'bg-back',
                    type: 'shape',
                    x: 0,
                    y: 0,
                    width: 648,
                    height: 1016,
                    rotation: 0,
                    zIndex: 0,
                    visible: true,
                    locked: true,
                    style: {
                        fill: '#111111'
                    }
                },
                // Profile Header
                {
                    id: 'profile-pic',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 40,
                    y: 60,
                    width: 120,
                    height: 120,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: {
                        fill: '#333333',
                        stroke: '#FFFFFF',
                        strokeWidth: 2
                    }
                },
                {
                    id: 'stats-posts',
                    type: 'text',
                    x: 180,
                    y: 80,
                    width: 100,
                    height: 60,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: '{{custom.posts}}\nPOSTS',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 14,
                        fontWeight: 'bold',
                        fill: '#FFFFFF',
                        textAlign: 'center',
                        lineHeight: 1.4
                    }
                },
                {
                    id: 'stats-followers',
                    type: 'text',
                    x: 290,
                    y: 80,
                    width: 120,
                    height: 60,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: '{{custom.followers}}\nFOLLOWERS',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 14,
                        fontWeight: 'bold',
                        fill: '#FFFFFF',
                        textAlign: 'center',
                        lineHeight: 1.4
                    }
                },
                {
                    id: 'stats-following',
                    type: 'text',
                    x: 420,
                    y: 80,
                    width: 100,
                    height: 60,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: '{{custom.following}}\nFOLLOWING',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 14,
                        fontWeight: 'bold',
                        fill: '#FFFFFF',
                        textAlign: 'center',
                        lineHeight: 1.4
                    }
                },
                // Bio
                {
                    id: 'name-back',
                    type: 'text',
                    x: 40,
                    y: 200,
                    width: 568,
                    height: 30,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: '{{customer.name}}',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 18,
                        fontWeight: 'bold',
                        fill: '#FFFFFF',
                        textAlign: 'left',
                        letterSpacing: 1
                    }
                },
                {
                    id: 'bio-text',
                    type: 'text',
                    x: 40,
                    y: 240,
                    width: 568,
                    height: 100,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: '{{custom.bio}}\n{{customer.phone}}\n{{custom.website}}',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 14,
                        fontWeight: 'normal',
                        fill: '#CCCCCC',
                        textAlign: 'left',
                        lineHeight: 1.5
                    }
                },
                // Highlights
                {
                    id: 'highlight-1',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 60,
                    y: 360,
                    width: 80,
                    height: 80,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333', stroke: '#666666', strokeWidth: 1 }
                },
                {
                    id: 'highlight-text-1',
                    type: 'text',
                    x: 50,
                    y: 450,
                    width: 100,
                    height: 20,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'FAMILY',
                    style: { fontFamily: 'Montserrat', fontSize: 10, fill: '#FFFFFF', textAlign: 'center' }
                },
                {
                    id: 'highlight-2',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 190,
                    y: 360,
                    width: 80,
                    height: 80,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333', stroke: '#666666', strokeWidth: 1 }
                },
                {
                    id: 'highlight-text-2',
                    type: 'text',
                    x: 180,
                    y: 450,
                    width: 100,
                    height: 20,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'WEDDING',
                    style: { fontFamily: 'Montserrat', fontSize: 10, fill: '#FFFFFF', textAlign: 'center' }
                },
                {
                    id: 'highlight-3',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 320,
                    y: 360,
                    width: 80,
                    height: 80,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333', stroke: '#666666', strokeWidth: 1 }
                },
                {
                    id: 'highlight-text-3',
                    type: 'text',
                    x: 310,
                    y: 450,
                    width: 100,
                    height: 20,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'EVENT',
                    style: { fontFamily: 'Montserrat', fontSize: 10, fill: '#FFFFFF', textAlign: 'center' }
                },
                {
                    id: 'highlight-4',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 450,
                    y: 360,
                    width: 80,
                    height: 80,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333', stroke: '#666666', strokeWidth: 1 }
                },
                {
                    id: 'highlight-text-4',
                    type: 'text',
                    x: 440,
                    y: 450,
                    width: 100,
                    height: 20,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'GRADS',
                    style: { fontFamily: 'Montserrat', fontSize: 10, fill: '#FFFFFF', textAlign: 'center' }
                },
                // Grid
                {
                    id: 'grid-1',
                    type: 'shape',
                    x: 0,
                    y: 500,
                    width: 216,
                    height: 216,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333', stroke: '#000000', strokeWidth: 2 }
                },
                {
                    id: 'grid-2',
                    type: 'shape',
                    x: 216,
                    y: 500,
                    width: 216,
                    height: 216,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#444444', stroke: '#000000', strokeWidth: 2 }
                },
                {
                    id: 'grid-3',
                    type: 'shape',
                    x: 432,
                    y: 500,
                    width: 216,
                    height: 216,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333', stroke: '#000000', strokeWidth: 2 }
                },
                {
                    id: 'grid-4',
                    type: 'shape',
                    x: 0,
                    y: 716,
                    width: 216,
                    height: 216,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#444444', stroke: '#000000', strokeWidth: 2 }
                },
                {
                    id: 'grid-5',
                    type: 'shape',
                    x: 216,
                    y: 716,
                    width: 216,
                    height: 216,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333', stroke: '#000000', strokeWidth: 2 }
                },
                {
                    id: 'grid-6',
                    type: 'shape',
                    x: 432,
                    y: 716,
                    width: 216,
                    height: 216,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#444444', stroke: '#000000', strokeWidth: 2 }
                }
            ]
        }
    },
    {
        id: 'ivy-instagram-profile-pink',
        name: 'Instagram Profile (Pink)',
        description: 'Bold pink and black design for beauty professionals',
        category: 'business',
        width: 648,
        height: 1016,
        elements: {
            front: [
                {
                    id: 'bg-front',
                    type: 'shape',
                    x: 0,
                    y: 0,
                    width: 648,
                    height: 1016,
                    rotation: 0,
                    zIndex: 0,
                    visible: true,
                    locked: true,
                    style: {
                        fill: '#000000'
                    }
                },
                {
                    id: 'main-photo',
                    type: 'shape',
                    x: 0,
                    y: 0,
                    width: 648,
                    height: 600,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: {
                        fill: '#333333'
                    }
                },
                {
                    id: 'gradient-overlay',
                    type: 'shape',
                    x: 0,
                    y: 400,
                    width: 648,
                    height: 200,
                    rotation: 0,
                    zIndex: 2,
                    visible: true,
                    locked: false,
                    style: {
                        fill: 'transparent',
                        gradient: {
                            type: 'linear',
                            stops: [
                                { offset: 0, color: 'rgba(0,0,0,0)' },
                                { offset: 1, color: '#000000' }
                            ]
                        }
                    }
                },
                {
                    id: 'name-front',
                    type: 'text',
                    x: 0,
                    y: 580,
                    width: 648,
                    height: 80,
                    rotation: 0,
                    zIndex: 3,
                    visible: true,
                    locked: false,
                    text: '{{customer.name}}',
                    style: {
                        fontFamily: 'Playfair Display',
                        fontStyle: 'italic',
                        fontSize: 64,
                        fontWeight: 'normal',
                        fill: '#FF66CC',
                        textAlign: 'center',
                        letterSpacing: 0
                    }
                },
                {
                    id: 'title-front',
                    type: 'text',
                    x: 0,
                    y: 660,
                    width: 648,
                    height: 40,
                    rotation: 0,
                    zIndex: 3,
                    visible: true,
                    locked: false,
                    text: '{{custom.role}}',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 24,
                        fontWeight: 'normal',
                        fill: '#FFFFFF',
                        textAlign: 'center',
                        letterSpacing: 4
                    }
                },
                {
                    id: 'qr-code',
                    type: 'qr',
                    x: 224,
                    y: 720,
                    width: 200,
                    height: 200,
                    rotation: 0,
                    zIndex: 3,
                    visible: true,
                    locked: false,
                    text: 'https://ivy.spa/card/{{card.id}}',
                    style: {
                        fill: '#FF66CC',
                        stroke: '#FF66CC',
                        strokeWidth: 0
                    }
                },
                {
                    id: 'cta-text',
                    type: 'text',
                    x: 0,
                    y: 950,
                    width: 648,
                    height: 30,
                    rotation: 0,
                    zIndex: 3,
                    visible: true,
                    locked: false,
                    text: 'BOOK YOUR APPOINTMENT TODAY',
                    style: {
                        fontFamily: 'Montserrat',
                        fontSize: 14,
                        fontWeight: 'normal',
                        fill: '#FFFFFF',
                        textAlign: 'center',
                        letterSpacing: 1
                    }
                }
            ],
            back: [
                {
                    id: 'bg-back',
                    type: 'shape',
                    x: 0,
                    y: 0,
                    width: 648,
                    height: 1016,
                    rotation: 0,
                    zIndex: 0,
                    visible: true,
                    locked: true,
                    style: {
                        fill: '#111111'
                    }
                },
                {
                    id: 'profile-pic',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 40,
                    y: 60,
                    width: 120,
                    height: 120,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: {
                        fill: '#333333',
                        stroke: '#333333',
                        strokeWidth: 0
                    }
                },
                {
                    id: 'heart-1',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 230,
                    y: 70,
                    width: 30,
                    height: 30,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#FF66CC' }
                },
                {
                    id: 'heart-2',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 350,
                    y: 70,
                    width: 30,
                    height: 30,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#FF66CC' }
                },
                {
                    id: 'heart-3',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 470,
                    y: 70,
                    width: 30,
                    height: 30,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#FF66CC' }
                },
                {
                    id: 'stats-posts',
                    type: 'text',
                    x: 195,
                    y: 110,
                    width: 70,
                    height: 40,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'POSTS',
                    style: { fontFamily: 'Montserrat', fontSize: 10, fill: '#FFFFFF', textAlign: 'center' }
                },
                {
                    id: 'stats-followers',
                    type: 'text',
                    x: 315,
                    y: 110,
                    width: 70,
                    height: 40,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'FOLLOWERS',
                    style: { fontFamily: 'Montserrat', fontSize: 10, fill: '#FFFFFF', textAlign: 'center' }
                },
                {
                    id: 'stats-following',
                    type: 'text',
                    x: 435,
                    y: 110,
                    width: 70,
                    height: 40,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'FOLLOWING',
                    style: { fontFamily: 'Montserrat', fontSize: 10, fill: '#FFFFFF', textAlign: 'center' }
                },
                {
                    id: 'name-back',
                    type: 'text',
                    x: 40,
                    y: 200,
                    width: 568,
                    height: 30,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: '{{customer.name}}',
                    style: { fontFamily: 'Montserrat', fontSize: 18, fontWeight: 'normal', fill: '#FFFFFF', textAlign: 'left', letterSpacing: 2 }
                },
                {
                    id: 'bio-text',
                    type: 'text',
                    x: 40,
                    y: 240,
                    width: 568,
                    height: 100,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: '{{custom.bio}}\n{{customer.phone}}\n{{custom.website}}',
                    style: { fontFamily: 'Montserrat', fontSize: 14, fill: '#CCCCCC', textAlign: 'left', lineHeight: 1.5 }
                },
                {
                    id: 'highlight-1',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 60,
                    y: 360,
                    width: 80,
                    height: 80,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333' }
                },
                {
                    id: 'highlight-text-1',
                    type: 'text',
                    x: 50,
                    y: 450,
                    width: 100,
                    height: 20,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'HEADING 1',
                    style: { fontFamily: 'Montserrat', fontSize: 10, fill: '#FFFFFF', textAlign: 'center' }
                },
                {
                    id: 'highlight-2',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 190,
                    y: 360,
                    width: 80,
                    height: 80,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333' }
                },
                {
                    id: 'highlight-text-2',
                    type: 'text',
                    x: 180,
                    y: 450,
                    width: 100,
                    height: 20,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'HEADING 2',
                    style: { fontFamily: 'Montserrat', fontSize: 10, fill: '#FFFFFF', textAlign: 'center' }
                },
                {
                    id: 'highlight-3',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 320,
                    y: 360,
                    width: 80,
                    height: 80,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333' }
                },
                {
                    id: 'highlight-text-3',
                    type: 'text',
                    x: 310,
                    y: 450,
                    width: 100,
                    height: 20,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'HEADING 3',
                    style: { fontFamily: 'Montserrat', fontSize: 10, fill: '#FFFFFF', textAlign: 'center' }
                },
                {
                    id: 'highlight-4',
                    type: 'shape',
                    shapeType: 'circle',
                    x: 450,
                    y: 360,
                    width: 80,
                    height: 80,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333' }
                },
                {
                    id: 'highlight-text-4',
                    type: 'text',
                    x: 440,
                    y: 450,
                    width: 100,
                    height: 20,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    text: 'HEADING 4',
                    style: { fontFamily: 'Montserrat', fontSize: 10, fill: '#FFFFFF', textAlign: 'center' }
                },
                {
                    id: 'grid-1',
                    type: 'shape',
                    x: 0,
                    y: 500,
                    width: 216,
                    height: 216,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333', stroke: '#000000', strokeWidth: 2 }
                },
                {
                    id: 'grid-2',
                    type: 'shape',
                    x: 216,
                    y: 500,
                    width: 216,
                    height: 216,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#444444', stroke: '#000000', strokeWidth: 2 }
                },
                {
                    id: 'grid-3',
                    type: 'shape',
                    x: 432,
                    y: 500,
                    width: 216,
                    height: 216,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333', stroke: '#000000', strokeWidth: 2 }
                },
                {
                    id: 'grid-4',
                    type: 'shape',
                    x: 0,
                    y: 716,
                    width: 216,
                    height: 216,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#444444', stroke: '#000000', strokeWidth: 2 }
                },
                {
                    id: 'grid-5',
                    type: 'shape',
                    x: 216,
                    y: 716,
                    width: 216,
                    height: 216,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#333333', stroke: '#000000', strokeWidth: 2 }
                },
                {
                    id: 'grid-6',
                    type: 'shape',
                    x: 432,
                    y: 716,
                    width: 216,
                    height: 216,
                    rotation: 0,
                    zIndex: 1,
                    visible: true,
                    locked: false,
                    style: { fill: '#444444', stroke: '#000000', strokeWidth: 2 }
                }
            ]
        }
    }
];

