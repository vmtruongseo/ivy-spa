import { getPayload } from 'payload'
import config from '../../payload.config'

async function debug() {
  const payload = await getPayload({ config })

  try {
    const email = 'ivy.nguyen@ivyspa.com';
    const existingStaff = await payload.find({ collection: 'staff', where: { email: { equals: email } } });
    
    if (existingStaff.docs.length > 0) {
        const id = existingStaff.docs[0].id;
        console.log('Updating staff:', id);
        
        await payload.update({
            collection: 'staff',
            id: id,
            data: {
                name: { vi: "Ivy Nguyễn Updated", en: "Ivy Nguyen Updated" }
            }
        });
        console.log('Update success');
    }
  } catch (e) {
      console.error('Update failed:', e);
  }
  process.exit(0);
}

debug();
