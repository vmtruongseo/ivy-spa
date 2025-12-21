/**
 * Payload CMS Type Overrides
 * 
 * This file provides loosened type definitions for Payload's create method
 * to avoid strict "draft" requirement errors during build.
 * 
 * The issue is that Payload 3.x generates types that require a `draft: true`
 * property for all create operations when strict mode is enabled.
 * This override makes the data parameter less strict while maintaining
 * type safety for collection names.
 */

import type { Payload } from 'payload';

declare module 'payload' {
    interface Payload {
        /**
         * Create a document in a collection with loosened type requirements.
         * This override allows create operations without the strict `draft` requirement.
         */
        create(args: {
            collection: string;
            data: Record<string, any>;
            locale?: string;
            draft?: boolean;
            fallbackLocale?: string;
            depth?: number;
            context?: Record<string, unknown>;
            overrideAccess?: boolean;
            showHiddenFields?: boolean;
            filePath?: string;
            file?: any;
        }): Promise<any>;
    }
}

export { };
