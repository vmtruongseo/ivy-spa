
import { getPayloadClient } from '../src/lib/payload';

async function listConsentForms() {
    const payload = await getPayloadClient();
    console.log('🔍 Listing All Consent Forms...');

    const forms = await payload.find({ collection: 'consent-forms', limit: 100 });
    console.log(`\nFound ${forms.totalDocs} forms:`);

    forms.docs.forEach((f: any) => {
        console.log(`- [${f.id}] Title (en):`, f.title?.en || 'N/A', '| Title (vi):', f.title?.vi || 'N/A');
        console.log(`  Versions: ${f.version}, Updated: ${f.updatedAt}`);
    });

    process.exit(0);
}

listConsentForms().catch(console.error);
