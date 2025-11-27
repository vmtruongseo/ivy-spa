import { TaskConfig } from 'payload';

export const cleanupOrphanedMediaTask: TaskConfig = {
  slug: 'cleanup-orphaned-media' as any, // Cast to any until types are generated
  handler: async (args) => {
    const { payload } = args as any;
    try {
      // 1. Get all Media IDs
      const allMedia = await payload.find({
        collection: 'media',
        limit: 5000, // Adjust limit as needed
        pagination: false,
        depth: 0,
      });
      
      const allMediaIds = new Set(allMedia.docs.map((doc: any) => doc.id));
      const usedMediaIds = new Set<string>();

      // Helper to add ID
      const addId = (id: any) => {
        if (!id) return;
        usedMediaIds.add(typeof id === 'object' ? id.id : id);
      };

      // 2. Scan Products
      const products = await payload.find({
        collection: 'products',
        limit: 5000,
        pagination: false,
        depth: 0,
      });
      
      products.docs.forEach((doc: any) => {
        addId(doc.image);
        if (doc.images) {
          doc.images.forEach((item: any) => {
            addId(item.image);
          });
        }
      });

      // 3. Scan Services
      const services = await payload.find({
        collection: 'services',
        limit: 5000,
        pagination: false,
        depth: 0,
      });
      
      services.docs.forEach((doc: any) => {
        addId(doc.image);
      });

      // 4. Scan Blogs
      const blogs = await payload.find({
        collection: 'blogs',
        limit: 5000,
        pagination: false,
        depth: 0,
      });
      
      blogs.docs.forEach((doc: any) => {
        addId(doc.image);
      });

      // 5. Scan Staff
      const staff = await payload.find({
        collection: 'staff',
        limit: 5000,
        pagination: false,
        depth: 0,
      });
      
      staff.docs.forEach((doc: any) => {
        addId(doc.image);
      });

      // 6. Identify Orphans
      const orphanedIds = Array.from(allMediaIds).filter((id: unknown) => !usedMediaIds.has(id as string));

      // 7. Mark Orphans
      if (orphanedIds.length > 0) {
        let markedCount = 0;
        for (const id of orphanedIds) {
            // Check if already marked to avoid redundant updates
            const mediaDoc = allMedia.docs.find((d: any) => d.id === id);
            // @ts-ignore
            if (mediaDoc && !mediaDoc.markedForDeletion) {
                await payload.update({
                    collection: 'media',
                    id,
                    data: {
                        markedForDeletion: true,
                        markedForDeletionAt: new Date().toISOString(),
                    }
                });
                markedCount++;
            }
        }

        return {
            output: {
                message: `Scan complete. Found ${orphanedIds.length} orphans. Marked ${markedCount} new items for deletion.`,
                orphanedCount: orphanedIds.length,
                markedCount,
            }
        };
      }

      return {
        output: {
          message: 'Scan complete. No orphans found.',
          orphanedCount: 0,
        },
      };

    } catch (error: any) {
      throw new Error(`Failed to cleanup orphaned media: ${error.message}`);
    }
  },
};
