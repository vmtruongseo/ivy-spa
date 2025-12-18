
import { getPayloadClient } from '../src/lib/payload';

async function listConsentForms() {
    const payload = await getPayloadClient();
    console.log('🔍 Listing All Consent Forms (All Locales)...');

    // Find with locale 'all' to see all localized data
    const forms = await payload.find({
        collection: 'consent-forms',
        limit: 100,
        locale: 'all',
    });
    console.log(`\nFound ${forms.totalDocs} forms:`);

    forms.docs.forEach((f: any) => {
        console.log(`- [${f.id}]`);
        console.log(`  Title (en):`, f.title?.en);
        console.log(`  Title (vi):`, f.title?.vi);
        console.log(`  Debug Full Title:`, JSON.stringify(f.title));
    });

    process.exit(0);
}

listConsentForms().catch(console.error);
