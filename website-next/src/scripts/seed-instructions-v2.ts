
import { getPayloadClient } from '../../lib/payload';

async function seedInstructions() {
  const payload = await getPayloadClient();

  const instructionsData = [
    // 1. Appointment Confirmation
    {
      title: 'Appointment Confirmation Message',
      type: 'general',
      isGlobal: true,
      content: [
        'Date: [dd/mm/yyyy]',
        'Time: [hh:mm]',
        'Service: [Service Name]',
        'If you need to reschedule, please notify us **at least 48 hours in advance** so we can accommodate our team accordingly.'
      ]
    },
    // 2. Reminder 24h
    {
      title: 'Appointment Reminder – 24 Hours Prior',
      type: 'general',
      isGlobal: true,
      content: [
        'This is a friendly reminder of your upcoming appointment:',
        'Date: [dd/mm/yyyy]',
        'Time: [hh:mm]',
        'Service: [Service Name]',
        'Should you need to reschedule, kindly let us know as soon as possible.'
      ]
    },
    // 3. Reminder 3h
    {
      title: 'Appointment Reminder – 3 Hours Prior',
      type: 'general',
      isGlobal: true,
      content: [
        'Your appointment is just a few hours away:',
        'Date: [dd/mm/yyyy]',
        'Time: [hh:mm]',
        'Service: [Service Name]',
        'Our team is ready to welcome you with care and attention. See you soon at IVY Beauty & Spa! 💖'
      ]
    },
    // 4. Facial Aftercare
    {
      title: 'Facial Treatment Aftercare',
      type: 'post-treatment',
      isGlobal: false,
      categoryName: 'Facial Care', // Updated from 'Facial'
      content: [
        '💡 Post-care tips:',
        'Avoid sun exposure and wear SPF 30+ daily',
        'Refrain from makeup and harsh cleansers for 24–48 hours',
        'If you experience any unusual skin reactions, please contact us immediately.'
      ]
    },
    // 5. Body Massage Aftercare
    {
      title: 'Body Massage Aftercare', // Title change to match seed
      type: 'post-treatment',
      isGlobal: false,
      categoryName: 'Body Care', // broad match for Massage? OR 'Full Body Massage' is a service.
      serviceName: 'Full Body Massage', // Let's target the service to be safe if category is vague
      content: [
        '💡 Post-care tips:',
        'Drink plenty of water to help with detoxification',
        'Avoid hot showers and vigorous exercise for the next 4–6 hours',
        'Rest and relax to let your body fully benefit from the treatment'
      ]
    },
    // 6. Skin Treatment
    {
      title: 'Skin Treatment Aftercare',
      type: 'post-treatment',
      isGlobal: false,
      categoryName: 'Skin Treatment', // Exact match from seed log
      content: [
        '💡 Post-care instructions:',
        'Strictly avoid sun exposure and apply SPF 30+ daily',
        'Do not use hot water or exfoliate for 5 days',
        'Keep skin moisturized and avoid makeup for 24–48 hours',
        'Please contact us if you notice any unusual reactions.'
      ]
    },
    // 7. Hair Removal
    {
      title: 'Hair Removal Aftercare', // Title
      type: 'post-treatment',
      isGlobal: false,
      categoryName: 'Full Body', // 'Full Body' usually has waxing? Or specific services.
      // Let's use service names for better targeting
      // Need to find 'Waxing' or 'Laser'. Seed had 'Bikini Line', 'Full Legs', etc.
      // There is no explicit 'Hair Removal' category in the log.
      // Let's try to map to multiple services?
      // For now, let's target 'Full Body' category or skip links if not sure.
      content: [
        '💡 Aftercare recommendations:',
        'Avoid sun, heat, workouts, or sauna for 24–48 hours',
        'Do not exfoliate, wax, or use strong skincare for 5–7 days',
        'Apply soothing moisturizer and avoid scratching the treated area',
        'Should you experience extended redness or irritation, feel free to reach out.'
      ]
    },
    // 8. XERF Face Lifting
    {
      title: 'After XERF Face Lifting Treatment',
      type: 'post-treatment',
      isGlobal: false,
      serviceName: 'XERF',
      content: [
        '💡 Post-treatment care:',
        'Avoid hot water and facial massage for 24 hours',
        'Skip makeup for 12–24 hours to allow optimal recovery',
        'Stay hydrated and get good rest to enhance collagen stimulation',
        'Visible improvements occur within 7–14 days. Next session after 4 weeks are highly recommended for long-term results'
      ]
    }
  ];

  console.log('Starting to seed instructions...');

  for (const data of instructionsData) {
    let categoryIds: string[] = [];
    let serviceIds: string[] = [];

    // Find Categories
    if (data.categoryName) {
      const cats = await payload.find({
        collection: 'categories',
        where: {
          'name.en': { like: data.categoryName }
        }
      });
      if (cats.docs.length > 0) {
        categoryIds = cats.docs.map(c => c.id);
        console.log(`Found categories for ${data.categoryName}: ${categoryIds.length}`);
      } else {
        console.log(`No categories found for ${data.categoryName}`);
      }
    }

    // Find Services
    if (data.serviceName) {
      const servs = await payload.find({
        collection: 'services',
        where: {
          'name.en': { like: data.serviceName }
        }
      });
      if (servs.docs.length > 0) {
        serviceIds = servs.docs.map(s => s.id);
        console.log(`Found services for ${data.serviceName}: ${serviceIds.length}`);
      } else {
        console.log(`No services found for ${data.serviceName}`);
      }
    }

    // Determine final global status (override if intended, but respect logic)
    // If explicit global=true, it is global.
    // If specific targets found, ensure global=false.
    let isGlobal = data.isGlobal;
    if (!isGlobal && categoryIds.length === 0 && serviceIds.length === 0 && data.type !== 'general') {
      // If intended specific, but targets missing, what to do?
      // For safety, maybe keep it global=true or just log warning.
      console.warn(`Warning: Instruction '${data.title}' has no targets found. defaulting to non-global but empty targets.`);
    }

    // Construct Lexical JSON
    const lexicalContent = {
      root: {
        type: 'root',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        children: data.content.map(text => ({
          type: 'paragraph',
          format: '' as const,
          indent: 0,
          version: 1,
          children: [{
            type: 'text',
            format: 0,
            detail: 0,
            style: '',
            mode: 'normal',
            text: text.startsWith('•') ? text : `• ${text}`, // Add bullet if missing for consistency
            version: 1
          }]
        }))
      }
    };

    try {
      const existing = await payload.find({
        collection: 'instructions',
        where: {
          'title.en': { equals: data.title }
        }
      });

      if (existing.docs.length > 0) {
        // Update
        const id = existing.docs[0].id;
        await payload.update({
          collection: 'instructions',
          id: id,
          data: {
            type: data.type as any,
            isGlobal: isGlobal,
            relatedCategories: categoryIds.length > 0 ? categoryIds : undefined,
            relatedServices: serviceIds.length > 0 ? serviceIds : undefined,
            content: lexicalContent,
            active: true
          },
          locale: 'en'
        });
        // Update VI locale
        await payload.update({
          collection: 'instructions',
          id: id,
          data: {
            title: data.title, // Keep title same for now or map if we had VI titles
            content: lexicalContent
          },
          locale: 'vi'
        });
        console.log(`Updated instruction: ${data.title}`);
      } else {
        // Create
        const result = await payload.create({
          collection: 'instructions',
          data: {
            title: data.title,
            type: data.type as any,
            isGlobal: isGlobal,
            relatedCategories: categoryIds.length > 0 ? categoryIds : undefined,
            relatedServices: serviceIds.length > 0 ? serviceIds : undefined,
            content: lexicalContent,
            active: true
          },
          locale: 'en'
        });
        await payload.update({
          collection: 'instructions',
          id: result.id,
          data: {
            title: data.title,
            content: lexicalContent
          },
          locale: 'vi'
        });
        console.log(`Created instruction: ${data.title}`);
      }

    } catch (error) {
      console.error(`Error processing instruction ${data.title}:`, error);
    }
  }

  console.log('Seeding complete.');
  process.exit(0);
}

seedInstructions();
