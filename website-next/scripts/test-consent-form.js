import { getPayloadClient } from '../src/lib/payload.js';

async function test() {
  const payload = await getPayloadClient();

  const testForm = {
    title: { en: 'Test Form', vi: 'Biểu mẫu thử' },
    description: { en: 'Test description', vi: 'Mô tả thử' },
    mediaConsentScope: 'internal',
    content: { en: 'Test content', vi: 'Nội dung thử' },
    intakeFields: [
      {
        label: { en: 'Test Field', vi: 'Trường thử' },
        type: 'text',
        required: false,
        disabled: false,
        isInternal: false
      }
    ]
  };

  try {
    const result = await payload.create({
      collection: 'consent-forms',
      data: testForm
    });
    console.log('SUCCESS:', result.id);
  } catch (error) {
    console.log('ERROR:', error.message);
  }
}

test();