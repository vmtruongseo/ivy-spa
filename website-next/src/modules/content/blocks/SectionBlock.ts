import { Block } from 'payload';
import { baseBlockSettings } from '../fields/baseBlockSettings';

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
        baseBlockSettings,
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
