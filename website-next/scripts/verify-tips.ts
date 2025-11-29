import { getPayload } from 'payload';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const verifyTips = async () => {
  const { default: config } = await import('../payload.config');
  const payload = await getPayload({ config });

  console.log('Verifying Tip Records...');

  const tips = await payload.find({
    collection: 'tip-records',
    limit: 10,
  });

  console.log(`Found ${tips.totalDocs} tip records.`);
  
  for (const tip of tips.docs) {
    const staffIds = Array.isArray(tip.staff) ? tip.staff.map((s: any) => s.id || s) : [tip.staff];
    const staffDetails = await Promise.all(staffIds.map(async (id: string) => {
      try {
        const s = await payload.findByID({ collection: 'staff', id });
        return `${s.name} (${s.email || 'No Email'})`;
      } catch (e) {
        return `Unknown Staff (${id})`;
      }
    }));
    
    console.log(`- Tip ID: ${tip.id}, Amount: ${tip.amount}, Method: ${tip.method}, Staff: ${staffDetails.join(', ')}`);
  }

  process.exit(0);
};

verifyTips();
