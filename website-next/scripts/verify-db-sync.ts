
import { getPayloadClient } from '../src/lib/payload';

async function verifyDbSync() {
    const payload = await getPayloadClient();
    console.log('🔍 Verifying Database Content (Atlas)...');

    // 1. Check Products
    const products = await payload.find({ collection: 'products', limit: 100 });
    console.log(`\n📦 Products: ${products.totalDocs} found`);
    const haSerum = products.docs.find(p => p.name.en === 'HA Serum');
    if (haSerum) {
        console.log(`   ✅ Found "HA Serum" - Price: $${haSerum.price} ${haSerum.currency}`);
    } else {
        console.log(`   ❌ "HA Serum" NOT found`);
    }

    // 2. Check Services
    const services = await payload.find({ collection: 'services', limit: 1 });
    console.log(`\n💆‍♀️ Services: ${services.totalDocs} found`);

    // 3. Check Packages
    const packages = await payload.find({ collection: 'packages', limit: 1 });
    console.log(`\n📦 Packages: ${packages.totalDocs} found`);

    // 4. Check Instructions
    const instructions = await payload.find({ collection: 'instructions', limit: 1 });
    console.log(`\n📝 Instructions: ${instructions.totalDocs} found`);

    // 5. Check Consent Forms
    const consentForms = await payload.find({ collection: 'consent-forms', limit: 100 });
    console.log(`\n📄 Consent Forms: ${consentForms.totalDocs} found`);
    const acneForm = consentForms.docs.find(f => (f.title as any)?.en?.includes('Acne Treatment'));
    if (acneForm) {
        console.log(`   ✅ Found "Acne Treatment" form`);
    } else {
        console.log(`   ❌ "Acne Treatment" form NOT found`);
    }

    process.exit(0);
}

verifyDbSync().catch(console.error);
