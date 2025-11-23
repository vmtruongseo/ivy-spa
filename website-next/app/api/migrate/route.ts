import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { convertHtmlToLexical } from '@/lib/html-to-lexical';

export const dynamic = 'force-dynamic';

function isSlate(data: any): boolean {
  return Array.isArray(data);
}

function isLexical(data: any): boolean {
  return data && typeof data === 'object' && data.root;
}

function convertSlateToLexical(slateData: any[]): any {
  // Fallback for Slate: Extract text (better than nothing, but ideally should map nodes)
  // For now, we focus on HTML migration as requested.
  let textContent = '';
  
  if (slateData && Array.isArray(slateData)) {
    textContent = slateData.map((node: any) => {
      if (node.children) {
        return node.children.map((child: any) => child.text || '').join('');
      }
      return '';
    }).join('\n\n');
  }

  if (!textContent || textContent.trim() === '') {
    textContent = ' ';
  }

  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      children: [
        {
          type: 'paragraph',
          format: '',
          indent: 0,
          version: 1,
          children: [
            {
              type: 'text',
              format: 0,
              detail: 0,
              mode: 'normal',
              style: '',
              text: textContent,
              version: 1
            }
          ],
          direction: 'ltr'
        }
      ],
      direction: 'ltr'
    }
  };
}

async function migrateCollection(payload: any, collection: string, fields: string[]) {
  const results = { migrated: 0, skipped: 0, errors: 0 };
  
  try {
    const { docs } = await payload.find({
      collection,
      limit: 1000,
      locale: 'all',
    });

    for (const doc of docs) {
      const updatesByLocale: Record<string, any> = {};
      let hasUpdates = false;

      for (const field of fields) {
        const fieldData = doc[field];
        
        // Handle localized fields (object with locale keys)
        if (fieldData && typeof fieldData === 'object' && !Array.isArray(fieldData) && !fieldData.root) {
          for (const [locale, data] of Object.entries(fieldData)) {
            if (isLexical(data)) continue; // Already migrated

            if (typeof data === 'string') {
               if (!updatesByLocale[locale]) updatesByLocale[locale] = {};
               updatesByLocale[locale][field] = convertHtmlToLexical(data as string);
               hasUpdates = true;
            } else if (isSlate(data)) {
              if (!updatesByLocale[locale]) updatesByLocale[locale] = {};
              updatesByLocale[locale][field] = convertSlateToLexical(data as any[]);
              hasUpdates = true;
            }
          }
        } 
        // Handle non-localized fields (direct data)
        else {
            if (isLexical(fieldData)) continue; // Already migrated

            if (typeof fieldData === 'string') {
                if (!updatesByLocale['default']) updatesByLocale['default'] = {};
                updatesByLocale['default'][field] = convertHtmlToLexical(fieldData as string);
                hasUpdates = true;
            } else if (isSlate(fieldData)) {
                if (!updatesByLocale['default']) updatesByLocale['default'] = {};
                updatesByLocale['default'][field] = convertSlateToLexical(fieldData as any[]);
                hasUpdates = true;
            }
        }
      }

      if (hasUpdates) {
        for (const [locale, data] of Object.entries(updatesByLocale)) {
          try {
            await payload.update({
              collection,
              id: doc.id,
              data,
              locale: locale === 'default' ? undefined : locale
            });
            results.migrated++;
          } catch (err) {
            console.error(`Error updating ${collection} ${doc.id} locale ${locale}:`, err);
            results.errors++;
          }
        }
      } else {
        results.skipped++;
      }
    }
  } catch (err) {
    console.error(`Error finding ${collection}:`, err);
    results.errors++;
  }

  return results;
}

export async function GET() {
  const payload = await getPayloadClient();
  const results: any = {};

  // Define collections and their rich text fields to migrate
  const collectionsToMigrate = [
      { slug: 'services', fields: ['description'] },
      { slug: 'blogs', fields: ['content'] },
      { slug: 'consent-forms', fields: ['description', 'content'] },
      { slug: 'products', fields: ['description'] },
      { slug: 'staff', fields: ['bio'] },
      { slug: 'beauty-journeys', fields: ['outcome'] },
      { slug: 'aftercare', fields: ['description', 'emergencyContact'] }
  ];

  for (const { slug, fields } of collectionsToMigrate) {
      results[slug] = await migrateCollection(payload, slug, fields);
  }

  return NextResponse.json(results);
}
