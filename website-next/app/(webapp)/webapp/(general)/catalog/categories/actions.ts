'use server'

import { getPayloadClient } from '@/lib/payload';
import { revalidatePath } from 'next/cache';

export async function bulkDeleteCategories(ids: string[]) {
    try {
        const payload = await getPayloadClient();

        let deletedCount = 0;
        const errors: string[] = [];

        for (const id of ids) {
            try {
                await payload.delete({
                    collection: 'categories',
                    id,
                });
                deletedCount++;
            } catch (error: any) {
                errors.push(`Failed to delete ${id}: ${error.message}`);
            }
        }

        revalidatePath('/webapp/catalog/categories');

        if (errors.length > 0 && deletedCount === 0) {
            return { success: false, message: errors.join(', '), deletedCount: 0 };
        }

        return {
            success: true,
            deletedCount,
            message: errors.length > 0 ? `Deleted ${deletedCount}, ${errors.length} failed` : undefined
        };
    } catch (error: any) {
        return { success: false, message: error.message || 'Failed to delete categories', deletedCount: 0 };
    }
}

export async function deleteCategory(id: string) {
    return bulkDeleteCategories([id]);
}
