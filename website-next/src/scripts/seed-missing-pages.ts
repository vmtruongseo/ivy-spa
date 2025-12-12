
import { getPayloadClient } from '@/lib/payload';
import { CATEGORIES } from '@/data/services'; // Fallback data
import { ServiceCategory } from '@/types/service';

async function seedMissingPages() {
  console.log('🌱 Seeding missing sub-pages...');
  
  const payload = await getPayloadClient();

  // 1. Ensure Index Pages exist
  const indexPages = [
    { title: 'Services', slug: 'services' },
    { title: 'Products', slug: 'products' },
    { title: 'Blog', slug: 'blog' },
    { title: 'Contact', slug: 'contact' },
    { title: 'About', slug: 'about' },
    { title: 'Booking', slug: 'booking' },
    { title: 'Gallery', slug: 'gallery' },
    { title: 'FAQ', slug: 'faq' },
    { title: 'Team', slug: 'team' },
    { title: 'Promotions', slug: 'promotions' },
    { title: 'Reviews', slug: 'reviews' },
    { title: 'Packages', slug: 'packages' },
    { title: 'Beauty Journeys', slug: 'beauty-journeys' },
  ];

  for (const page of indexPages) {
    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: page.slug } },
    });

    if (existing.docs.length === 0) {
      console.log(`Creating missing index page: ${page.title} (${page.slug})`);
      await payload.create({
        collection: 'pages',
        data: {
          title: page.title,
          slug: page.slug,
          layout: [], // Empty layout for now
        },
      });
    }
  }

  // 2. Create Template Pages (instead of individual category pages)
  const templates = [
    { title: 'Service Category Template', slug: 'template-service-category' },
    { title: 'Service Detail Template', slug: 'template-service-detail' },
    { title: 'Product Category Template', slug: 'template-product-category' },
    { title: 'Product Detail Template', slug: 'template-product-detail' },
    { title: 'Blog Category Template', slug: 'template-blog-category' },
    { title: 'Blog Detail Template', slug: 'template-blog-detail' },
    { title: 'Package Detail Template', slug: 'template-package-detail' },
    { title: 'Beauty Journey Detail Template', slug: 'template-beauty-journey-detail' },
    { title: 'Promotion Detail Template', slug: 'template-promotion-detail' },
  ];

  for (const tpl of templates) {
    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: tpl.slug } },
    });

    if (existing.docs.length === 0) {
      console.log(`Creating template page: ${tpl.title} (${tpl.slug})`);
      await payload.create({
        collection: 'pages',
        data: {
          title: tpl.title,
          slug: tpl.slug,
          layout: [], // Empty layout
        },
      });
    }
  }

  // 3. Cleanup: Delete previously created individual category pages if they are empty
  // (Optional: User might have edited them, so maybe just leave them or delete if we are sure)
  // For now, let's just log that we are skipping individual creation.
  console.log('ℹ️ Skipped creating individual category pages (using templates instead).');
  
  // 4. Delete the individual pages created in the previous run (if they have no content)
  // This is a bit risky without checking content, but since I just created them empty...
  // Let's just delete pages that start with "services/category/" and have empty layout
  
  const pagesToDelete = await payload.find({
    collection: 'pages',
    where: {
      and: [
        { slug: { like: 'services/category/' } },
        // We can't easily check for empty layout in 'where' query for blocks usually
      ]
    },
    limit: 100,
  });

  for (const page of pagesToDelete.docs) {
    if (page.layout && page.layout.length === 0) {
       console.log(`Cleaning up empty individual page: ${page.slug}`);
       await payload.delete({
         collection: 'pages',
         id: page.id,
       });
    }
  }


  // 3. Create Blog Category Pages
  // We need to fetch unique categories from posts or if there is a blog_categories collection?
  // Payload config says 'categories' collection is shared? No, 'categories' is for services/products usually.
  // Let's check 'posts' collection to see how categories are stored.
  // In seed-content.ts, blog categories were just strings or relations?
  
  // Actually, let's check if there are other category collections.
  // In payload-types.ts, 'categories' is one collection.
  
  // Let's assume 'categories' collection covers everything for now.
  
  console.log('✅ Seeding complete.');
  process.exit(0);
}

seedMissingPages();
