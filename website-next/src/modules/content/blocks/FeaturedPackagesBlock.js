"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeaturedPackagesBlock = void 0;
exports.FeaturedPackagesBlock = {
    slug: 'featured-packages',
    labels: {
        singular: 'Featured Packages',
        plural: 'Featured Packages',
    },
    fields: [
        {
            name: 'title',
            type: 'text',
            localized: true,
            defaultValue: 'Exclusive Treatment Packages',
        },
        {
            name: 'subtitle',
            type: 'textarea',
            localized: true,
            defaultValue: 'Commit to your beauty journey with our curated packages. Save up to 30% and enjoy priority booking.',
        },
        {
            name: 'packages',
            type: 'relationship',
            relationTo: 'packages',
            hasMany: true,
        },
    ],
};
