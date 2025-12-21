'use server'

import { getPayloadClient } from '@/lib/payload';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

export async function uploadMedia(formData: FormData) {
    const session = await auth();
    if (!session?.user) {
        return { success: false, error: 'Unauthorized' };
    }

    const file = formData.get('file') as File;
    if (!file) {
        return { success: false, error: 'No file provided' };
    }

    const payload = await getPayloadClient();

    try {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const result = await payload.create({
            collection: 'media',
            data: {
                alt: file.name,
            },
            file: {
                data: buffer,
                name: file.name,
                mimetype: file.type,
                size: file.size,
            },
            // You can enforce access control here if needed, or trust the auth check above
            // overrideAccess: false, 
            // user: /* map session user to payload user if needed for access control */
        });

        revalidatePath('/webapp/content/media');
        return { success: true, data: result };
    } catch (error) {
        console.error('Error uploading media:', error);
        return { success: false, error: 'Failed to upload media' };
    }
}
