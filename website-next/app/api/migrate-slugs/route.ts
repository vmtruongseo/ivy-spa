import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD') // Split accented characters
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/\-\-+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start
    .replace(/-+$/, ''); // Trim - from end
}

export async function GET() {
  try {
    const payload = await getPayloadClient();
    const { docs: categories } = await payload.find({
      collection: 'categories',
      limit: 100,
      locale: 'all'
    });

    const updates = [];

    for (const cat of categories) {
      // Check if slug is missing or looks like an ID (24 hex chars)
      const isIdSlug = cat.slug && /^[0-9a-fA-F]{24}$/.test(cat.slug);
      
      if (!cat.slug || isIdSlug) {
        const name = (cat.name as any)?.vi || (cat.name as any)?.en || 'category';
        let newSlug = slugify(name);
        
        // Ensure uniqueness (simple check)
        const existing = await payload.find({
          collection: 'categories',
          where: { slug: { equals: newSlug } }
        });
        
        if (existing.docs.length > 0 && existing.docs[0].id !== cat.id) {
          newSlug = `${newSlug}-${cat.id.substring(0, 4)}`;
        }

        await payload.update({
          collection: 'categories',
          id: cat.id,
          data: {
            slug: newSlug
          }
        });
        updates.push({ id: cat.id, name, oldSlug: cat.slug, newSlug });
      }
    }

    return NextResponse.json({ success: true, count: updates.length, updates });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}