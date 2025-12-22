import { Field } from 'payload';

export const baseBlockSettings: Field = {
    name: 'settings',
    type: 'group',
    admin: {
        description: 'Universal settings for this block (padding, background, ID)',
    },
    fields: [
        {
            name: 'id',
            type: 'text',
            label: 'Block ID (for anchors)',
        },
        {
            name: 'className',
            type: 'text',
            label: 'Custom Class Name',
        },
        {
            type: 'row',
            fields: [
                {
                    name: 'itemOffset',
                    type: 'number',
                    label: 'Item Offset',
                }
            ]
        },
        {
            type: 'row',
            fields: [
                {
                    name: 'paddingTop',
                    type: 'select',
                    options: [
                        { label: 'None', value: 'none' },
                        { label: 'Small', value: 'sm' },
                        { label: 'Medium', value: 'md' },
                        { label: 'Large', value: 'lg' },
                        { label: 'Extra Large', value: 'xl' },
                    ],
                    defaultValue: 'md',
                },
                {
                    name: 'paddingBottom',
                    type: 'select',
                    options: [
                        { label: 'None', value: 'none' },
                        { label: 'Small', value: 'sm' },
                        { label: 'Medium', value: 'md' },
                        { label: 'Large', value: 'lg' },
                        { label: 'Extra Large', value: 'xl' },
                    ],
                    defaultValue: 'md',
                },
            ],
        },
        {
            type: 'row',
            fields: [
                {
                    name: 'backgroundColor',
                    type: 'select',
                    options: [
                        { label: 'Transparent', value: 'transparent' },
                        { label: 'White', value: 'white' },
                        { label: 'Gray (Light)', value: 'gray' },
                        { label: 'Black (Dark)', value: 'black' },
                        { label: 'Primary Brand Color', value: 'primary' },
                    ],
                    defaultValue: 'transparent',
                },
                {
                    name: 'theme',
                    type: 'select',
                    options: [
                        { label: 'Light Mode', value: 'light' },
                        { label: 'Dark Mode', value: 'dark' },
                    ],
                    defaultValue: 'light',
                },
            ],
        },
    ],
};
