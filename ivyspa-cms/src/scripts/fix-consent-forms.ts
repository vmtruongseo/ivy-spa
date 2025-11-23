import payload from 'payload';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const fixConsentForms = async () => {
  await payload.init({
    secret: process.env.PAYLOAD_SECRET || 'YOUR_SECRET_KEY',
    local: true,
  });

  console.log('Starting Consent Forms fix...');

  const forms = await payload.find({
    collection: 'consent-forms',
    limit: 100,
    locale: 'all' // Get all locales
  });

  console.log(`Found ${forms.totalDocs} forms.`);

  for (const form of forms.docs) {
    let needsUpdate = false;
    const updateData: any = {};

    // Check description (en)
    if (isInvalidRichText(form.description)) {
        console.log(`Fixing description (en) for form: ${form.title}`);
        updateData.description = [{ children: [{ text: '' }] }];
        needsUpdate = true;
    }

    // Check content (en)
    if (isInvalidRichText(form.content)) {
        console.log(`Fixing content (en) for form: ${form.title}`);
        updateData.content = [{ children: [{ text: 'Content placeholder' }] }];
        needsUpdate = true;
    }

    if (needsUpdate) {
      await payload.update({
        collection: 'consent-forms',
        id: form.id,
        data: updateData,
      });
      console.log(`Updated form: ${form.title}`);
    }
  }

  console.log('Fix complete.');
  process.exit(0);
};

const isInvalidRichText = (field: any) => {
    if (!Array.isArray(field)) return true;
    if (field.length === 0) return true;
    const firstNode = field[0];
    if (!firstNode.children || !Array.isArray(firstNode.children)) return true;
    const firstChild = firstNode.children[0];
    // Check if child is empty object or missing text property for leaf nodes
    if (Object.keys(firstChild).length === 0) return true;
    if (!('text' in firstChild) && !('children' in firstChild) && !('type' in firstChild)) return true;
    
    return false;
};

fixConsentForms();
