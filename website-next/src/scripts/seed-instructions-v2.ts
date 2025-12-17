
import { getPayloadClient } from '../../lib/payload';

async function seedInstructions() {
  const payload = await getPayloadClient();

  const instructionsData = [
    {
      title: 'Facial Treatment Aftercare',
      type: 'post-treatment',
      categoryName: 'Facial', // Partial match
      content: [
        'Avoid sun exposure and wear SPF 30+ daily',
        'Refrain from makeup and harsh cleansers for 24–48 hours'
      ]
    },
    {
      title: 'Body Massage Aftercare',
      type: 'post-treatment',
      categoryName: 'Massage',
      content: [
        'Drink plenty of water to help with detoxification',
        'Avoid hot showers and vigorous exercise for the next 4–6 hours',
        'Rest and relax to let your body fully benefit from the treatment'
      ]
    },
    {
      title: 'Skin Treatment Aftercare',
      type: 'post-treatment',
      categoryName: 'Skin', // Or 'Advanced'
      content: [
        'Strictly avoid sun exposure and apply SPF 30+ daily',
        'Do not use hot water or exfoliate for 5 days',
        'Keep skin moisturized and avoid makeup for 24–48 hours'
      ]
    },
    {
      title: 'Hair Removal Aftercare',
      type: 'post-treatment',
      categoryName: 'Hair Removal',
      content: [
        'Avoid sun, heat, workouts, or sauna for 24–48 hours',
        'Do not exfoliate, wax, or use strong skincare for 5–7 days',
        'Apply soothing moisturizer and avoid scratching the treated area'
      ]
    },
    {
      title: 'XERF Face Lifting Aftercare',
      type: 'post-treatment',
      serviceName: 'XERF', // Specific service
      content: [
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

    // Construct Lexical JSON for content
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
                    text: `• ${text}`,
                    version: 1
                }]
            }))
        }
    };

    try {
        // Determine applyTo
        let applyTo: 'category' | 'service' | 'global' = 'global';
        if (categoryIds.length > 0) applyTo = 'category';
        if (serviceIds.length > 0) applyTo = 'service';

        // Create with English
        const result = await payload.create({
            collection: 'instructions',
            data: {
                title: data.title, 
                type: data.type as any,
                applyTo: applyTo,
                content: lexicalContent,
                relatedCategories: categoryIds.length > 0 ? categoryIds : undefined,
                relatedServices: serviceIds.length > 0 ? serviceIds : undefined,
                active: true
            },
            locale: 'en'
        });
        
        // Update with Vietnamese (using same content for now)
        await payload.update({
            collection: 'instructions',
            id: result.id,
            data: {
                title: data.title,
                content: lexicalContent
            },
            locale: 'vi'
        });

        console.log(`Created instruction: ${data.title} (ID: ${result.id})`);
    } catch (error) {
        console.error(`Error creating instruction ${data.title}:`, error);
    }
  }

  console.log('Seeding complete.');
  process.exit(0);
}

seedInstructions();
