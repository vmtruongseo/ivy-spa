import configPromise from '../../payload.config';
import { getPayload } from 'payload';

const pruneImages = async () => {
  const payload = await getPayload({ config: configPromise });

  payload.logger.info('Starting image prune check (Dry Run)...');

  try {
    // 1. Get all media
    const media = await payload.find({
      collection: 'media',
      limit: 5000,
      pagination: false,
    });

    const allMediaIds = new Set(media.docs.map((m) => m.id));
    const usedMediaIds = new Set<string>();

    // Helper to add ID
    const markUsed = (id: string | any) => {
      if (typeof id === 'string') usedMediaIds.add(id);
      else if (id && id.id) usedMediaIds.add(id.id);
    };

    // 2. Check Services
    const services = await payload.find({ collection: 'services', limit: 1000, pagination: false });
    services.docs.forEach((doc: any) => {
      if (doc.image) markUsed(doc.image);
    });

    // 3. Check Products
    const products = await payload.find({ collection: 'products', limit: 1000, pagination: false });
    products.docs.forEach((doc: any) => {
      if (doc.image) markUsed(doc.image);
      if (doc.gallery && Array.isArray(doc.gallery)) {
        doc.gallery.forEach((item: any) => markUsed(item.image));
      }
    });

    // 4. Check Blogs
    const blogs = await payload.find({ collection: 'posts', limit: 1000, pagination: false });
    blogs.docs.forEach((doc: any) => {
      if (doc.heroImage) markUsed(doc.heroImage);
      // Note: Images in RichText are harder to detect without parsing JSON
    });

    // 5. Check Staff
    const staff = await payload.find({ collection: 'staff', limit: 1000, pagination: false });
    staff.docs.forEach((doc: any) => {
      if (doc.photo) markUsed(doc.photo);
    });

    // Calculate unused
    const unusedIds = [...allMediaIds].filter(id => !usedMediaIds.has(id));

    payload.logger.info(`Total Media: ${allMediaIds.size}`);
    payload.logger.info(`Used Media: ${usedMediaIds.size}`);
    payload.logger.info(`Potentially Unused: ${unusedIds.length}`);
    
    if (unusedIds.length > 0) {
      payload.logger.info({ ids: unusedIds.slice(0, 5) }, 'Unused IDs (Sample)');
    }

    payload.logger.info('To enable deletion, update this script to call payload.delete() on unusedIds.');

  } catch (error) {
    payload.logger.error({ err: error }, 'Failed to prune images');
  }

  process.exit(0);
};

pruneImages();
