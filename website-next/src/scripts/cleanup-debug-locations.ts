import { getPayloadClient } from '../../lib/payload';

async function cleanupDebugLocations() {
  console.log('🧹 Starting Cleanup of Debug Locations...');
  const payload = await getPayloadClient();

  try {
    const locations = await payload.find({
      collection: 'locations',
      where: {
        name: {
          contains: 'Debug'
        }
      },
      limit: 100
    });

    console.log(`Found ${locations.totalDocs} locations with "Debug" in name.`);

    for (const loc of locations.docs) {
      console.log(`Deleting location: ${loc.name} (${loc.id})`);
      await payload.delete({
        collection: 'locations',
        id: loc.id
      });
    }

    console.log('✅ Cleanup Complete.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error cleaning up:', error);
    process.exit(1);
  }
}

cleanupDebugLocations();
