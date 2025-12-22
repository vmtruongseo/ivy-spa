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

export async function updateCategoryOrder(items: { id: string; order: number }[]) {
    try {
        const payload = await getPayloadClient();
        const errors: string[] = [];
        let updatedCount = 0;

        for (const item of items) {
            try {
                await payload.update({
                    collection: 'categories',
                    id: item.id,
                    data: {
                        order: item.order,
                    },
                });
                updatedCount++;
            } catch (error: any) {
                errors.push(`Failed to update order for ${item.id}: ${error.message}`);
            }
        }

        revalidatePath('/webapp/catalog/categories');

        if (errors.length > 0) {
            return {
                success: updatedCount > 0,
                message: `Updated ${updatedCount} items, ${errors.length} failed`,
                errors
            };
        }

        return { success: true, message: 'Category order updated' };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
}
