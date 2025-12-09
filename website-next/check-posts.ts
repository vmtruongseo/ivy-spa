import 'dotenv/config';

import { getPayloadClient } from './lib/payload';

async function checkPosts() {
  const payload = await getPayloadClient();
  const posts = await payload.find({
    collection: 'posts',
    limit: 10,
  });
  console.log('Total posts:', posts.totalDocs);
  console.log('Docs:', JSON.stringify(posts.docs, null, 2));
  process.exit(0);
}

checkPosts();
