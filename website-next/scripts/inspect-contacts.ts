
import dotenv from 'dotenv';
import path from 'path';

// Load .env from root
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { getPayloadClient } from '../lib/payload';

async function inspectContactSubmissions() {
  try {
    const payload = await getPayloadClient();
    console.log('--- Creating Dummy Submission ---');
    const newDoc = await payload.create({
      collection: 'contact-submissions',
      data: {
        name: 'Test User',
        email: 'test@example.com',
        phone: '123456789',
        message: 'This is a test message to verify DB connection.',
        status: 'new'
      }
    });
    console.log('Created:', newDoc.id);

    console.log('--- Fetching Contact Submissions ---');
    const result = await payload.find({
      collection: 'contact-submissions',
      limit: 10,
    });

    console.log(`Found ${result.totalDocs} documents.`);
    result.docs.forEach(doc => {
      console.log(`ID: ${doc.id}, Name: ${doc.name}, Status: ${doc.status}, CreatedAt: ${doc.createdAt}`);
    });

  } catch (error) {
    console.error('Error:', error);
  }
  process.exit(0);
}

inspectContactSubmissions();
