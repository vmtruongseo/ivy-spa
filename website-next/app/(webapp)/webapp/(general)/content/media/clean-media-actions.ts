'use server'

import { getPayloadClient } from '@/lib/payload';
import { revalidatePath } from 'next/cache';

interface CleanMediaResult {
    orphanedCount: number;
    duplicateCount: number;
    deletedIds: string[];
    errors: string[];
}

/**
 * Find orphaned media files (not referenced by any document)
 */
export async function findOrphanedMedia(): Promise<{ orphanedIds: string[]; error?: string }> {
    try {
        const payload = await getPayloadClient();

        // Get all media
        const allMedia = await payload.find({
            collection: 'media',
            limit: 1000,
            depth: 0,
        });

        // Collections that might reference media
        const collectionsToCheck = [
            'services',
            'products',
            'categories',
            'blogs',
            'videos',
            'galleries',
            'partners',
            'staff',
            'customers',
            'pages',
            'home-slider',
        ];

        const referencedMediaIds = new Set<string>();

        // Check each collection for media references
        for (const collectionName of collectionsToCheck) {
            try {
                const docs = await payload.find({
                    collection: collectionName as any,
                    limit: 1000,
                    depth: 1,
                });

                // Extract media IDs from documents
                docs.docs.forEach((doc: any) => {
                    extractMediaIds(doc, referencedMediaIds);
                });
            } catch (e) {
                // Collection might not exist, skip
                console.log(`Skipping collection ${collectionName}`);
            }
        }

        // Find orphaned media
        const orphanedIds = allMedia.docs
            .filter(media => !referencedMediaIds.has(media.id))
            .map(media => media.id);

        return { orphanedIds };
    } catch (error) {
        console.error('Error finding orphaned media:', error);
        return { orphanedIds: [], error: 'Failed to find orphaned media' };
    }
}

/**
 * Find duplicate media files (same filename)
 */
export async function findDuplicateMedia(): Promise<{ duplicateGroups: { filename: string; ids: string[] }[]; error?: string }> {
    try {
        const payload = await getPayloadClient();

        const allMedia = await payload.find({
            collection: 'media',
            limit: 1000,
            depth: 0,
        });

        // Group by filename
        const filenameMap = new Map<string, string[]>();

        allMedia.docs.forEach((media) => {
            const filename = media.filename || '';
            if (filename) {
                const existing = filenameMap.get(filename) || [];
                existing.push(media.id);
                filenameMap.set(filename, existing);
            }
        });

        // Find duplicates (more than one entry)
        const duplicateGroups: { filename: string; ids: string[] }[] = [];
        filenameMap.forEach((ids, filename) => {
            if (ids.length > 1) {
                duplicateGroups.push({ filename, ids });
            }
        });

        return { duplicateGroups };
    } catch (error) {
        console.error('Error finding duplicate media:', error);
        return { duplicateGroups: [], error: 'Failed to find duplicate media' };
    }
}

/**
 * Delete media files by IDs
 */
export async function deleteMediaByIds(ids: string[]): Promise<{ success: boolean; deletedCount: number; error?: string }> {
    try {
        const payload = await getPayloadClient();

        let deletedCount = 0;
        const errors: string[] = [];

        for (const id of ids) {
            try {
                await payload.delete({
                    collection: 'media',
                    id,
                });
                deletedCount++;
            } catch (e) {
                errors.push(`Failed to delete ${id}`);
            }
        }

        revalidatePath('/webapp/content/media');

        return {
            success: deletedCount > 0,
            deletedCount,
            error: errors.length > 0 ? errors.join(', ') : undefined
        };
    } catch (error) {
        console.error('Error deleting media:', error);
        return { success: false, deletedCount: 0, error: 'Failed to delete media' };
    }
}

/**
 * Clean orphaned and duplicate media
 */
export async function cleanMedia(options: {
    cleanOrphaned?: boolean;
    cleanDuplicates?: boolean;
    dryRun?: boolean;
}): Promise<CleanMediaResult> {
    const result: CleanMediaResult = {
        orphanedCount: 0,
        duplicateCount: 0,
        deletedIds: [],
        errors: [],
    };

    try {
        const idsToDelete: string[] = [];

        // Find orphaned media
        if (options.cleanOrphaned) {
            const { orphanedIds, error } = await findOrphanedMedia();
            if (error) {
                result.errors.push(error);
            } else {
                result.orphanedCount = orphanedIds.length;
                idsToDelete.push(...orphanedIds);
            }
        }

        // Find duplicate media
        if (options.cleanDuplicates) {
            const { duplicateGroups, error } = await findDuplicateMedia();
            if (error) {
                result.errors.push(error);
            } else {
                // For duplicates, keep the first one and delete the rest
                duplicateGroups.forEach(group => {
                    const toDelete = group.ids.slice(1); // Keep first, delete rest
                    result.duplicateCount += toDelete.length;
                    idsToDelete.push(...toDelete);
                });
            }
        }

        // Delete if not dry run
        if (!options.dryRun && idsToDelete.length > 0) {
            const { deletedCount, error } = await deleteMediaByIds(idsToDelete);
            result.deletedIds = idsToDelete.slice(0, deletedCount);
            if (error) {
                result.errors.push(error);
            }
        } else if (options.dryRun) {
            result.deletedIds = idsToDelete;
        }

        return result;
    } catch (error) {
        console.error('Error cleaning media:', error);
        result.errors.push('Failed to clean media');
        return result;
    }
}

// Helper function to recursively extract media IDs from a document
function extractMediaIds(obj: any, ids: Set<string>) {
    if (!obj || typeof obj !== 'object') return;

    // Check if it's a media reference
    if (obj.id && (obj.url || obj.filename || obj.mimeType)) {
        ids.add(obj.id);
        return;
    }

    // Check for direct ID reference
    if (typeof obj === 'string' && obj.length === 24) {
        // Could be an ObjectId, but we can't be sure
    }

    // Recursively check all properties
    for (const key of Object.keys(obj)) {
        if (key === '_id' || key === 'id') continue;
        extractMediaIds(obj[key], ids);
    }

    // Handle arrays
    if (Array.isArray(obj)) {
        obj.forEach(item => extractMediaIds(item, ids));
    }
}
