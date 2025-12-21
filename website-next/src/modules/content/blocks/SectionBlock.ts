import { Block } from 'payload';

export const SectionBlock: Block = {
    slug: 'section',
    labels: {
        singular: 'Section / Layout',
        plural: 'Sections',
    },
    fields: [
        {
            name: 'layout',
            type: 'select',
            defaultValue: '1',
            options: [
                { label: 'Single Column (100%)', value: '1' },
                { label: 'Two Columns (50/50)', value: '2' },
                { label: 'Three Columns (33/33/33)', value: '3' },
                { label: 'Four Columns (25/25/25/25)', value: '4' },
                { label: 'Left Sidebar (33/66)', value: '1-2' },
                { label: 'Right Sidebar (66/33)', value: '2-1' },
            ],
            admin: {
                width: '50%',
            },
        },
        {
            name: 'settings',
            type: 'group',
            admin: {
                width: '50%',
            },
            fields: [
                {
                    name: 'backgroundColor',
                    type: 'select',
                    options: [
                        { label: 'White', value: 'white' },
                        { label: 'Gray', value: 'gray' },
                        { label: 'Black', value: 'black' },
                        { label: 'Transparent', value: 'transparent' },
                    ],
                    defaultValue: 'transparent',
                },
                {
                    name: 'padding',
                    type: 'select',
                    options: [
                        { label: 'None', value: 'none' },
                        { label: 'Small', value: 'sm' },
                        { label: 'Medium', value: 'md' },
                        { label: 'Large', value: 'lg' },
                    ],
                    defaultValue: 'md',
                }
            ]
        },
        {
            name: 'columns',
            type: 'array',
            label: 'Columns',
            minRows: 1,
            maxRows: 4,
            fields: [
                {
                    name: 'content',
                    type: 'blocks',
                    blocks: [], // To be populated in registry.ts to avoid circular dependency
                    label: 'Column Content',
                },
            ],
        },
    ],
};
