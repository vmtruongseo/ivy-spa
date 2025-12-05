// Quick test to check if .env.local is loaded
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

console.log('\n🔍 Environment Variables Check:\n');
console.log('OPENAI_API_KEY exists:', !!process.env.OPENAI_API_KEY);
console.log('OPENAI_API_KEY length:', process.env.OPENAI_API_KEY?.length || 0);
console.log('Starts with sk-:', process.env.OPENAI_API_KEY?.startsWith('sk-'));
console.log('Contains your-:', process.env.OPENAI_API_KEY?.includes('your-'));
console.log('First 20 chars:', process.env.OPENAI_API_KEY?.substring(0, 20));
console.log('Last 10 chars:', process.env.OPENAI_API_KEY?.substring(process.env.OPENAI_API_KEY.length - 10));
