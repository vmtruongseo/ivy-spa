import { getPayloadClient } from '@/lib/payload';
import { NextResponse } from 'next/server';

export async function GET() {
  const payload = await getPayloadClient();

  try {
    // 1. Get all services
    const { docs: services } = await payload.find({
      collection: 'services',
      limit: 5, // Limit to 5 for demo
    });

    if (services.length === 0) {
      return NextResponse.json({ message: 'No services found to seed instructions for.' });
    }

    const createdInstructions = [];

    // 2. Create instructions for each service
    for (const doc of services) {
      const service = doc as any;
      console.log('Seeding for service:', service.id, service.name);

      // Check if instructions already exist
      const existing = await payload.find({
        collection: 'instructions',
        where: {
          relatedServices: { equals: service.id },
        },
      });

      if (existing.docs.length > 0) {
        console.log(`Instructions already exist for ${typeof service.name === 'string' ? service.name : 'Service'}`);
        continue;
      }

      const serviceNameEn = typeof service.name === 'string' ? service.name : (service.name?.en || 'Service');
      const serviceNameVi = typeof service.name === 'string' ? service.name : (service.name?.vi || serviceNameEn);

      // Create Pre-Treatment (English first)
      try {
        const pre = await payload.create({
          collection: 'instructions',
          data: {
            title: `Pre-Treatment Guide: ${serviceNameEn}`,
            type: 'pre-treatment',
            applyTo: 'service',
            active: true,
            relatedServices: [service.id],
            content: {
                root: {
                type: 'root',
                children: [
                    {
                    type: 'paragraph',
                    children: [
                        {
                        type: 'text',
                        detail: 0,
                        format: 0,
                        mode: 'normal',
                        style: '',
                        text: 'Please arrive 15 minutes early. Avoid alcohol 24 hours before treatment.',
                        version: 1,
                        },
                    ],
                    direction: 'ltr',
                    format: '',
                    indent: 0,
                    textFormat: 0,
                    version: 1,
                    },
                ],
                direction: 'ltr',
                format: '',
                indent: 0,
                version: 1,
                },
            },
          },
          locale: 'en',
        });

        // Update with Vietnamese
        await payload.update({
          collection: 'instructions',
          id: pre.id,
          data: {
            title: `Hướng dẫn trước điều trị: ${serviceNameVi}`,
            content: {
                root: {
                type: 'root',
                children: [
                    {
                    type: 'paragraph',
                    children: [
                        {
                        type: 'text',
                        detail: 0,
                        format: 0,
                        mode: 'normal',
                        style: '',
                        text: 'Vui lòng đến sớm 15 phút. Tránh uống rượu bia 24 giờ trước khi điều trị.',
                        version: 1,
                        },
                    ],
                    direction: 'ltr',
                    format: '',
                    indent: 0,
                    textFormat: 0,
                    version: 1,
                    },
                ],
                direction: 'ltr',
                format: '',
                indent: 0,
                version: 1,
                },
            },
            // description: {
            //     root: {
            //     type: 'root',
            //     children: [
            //         {
            //         type: 'paragraph',
            //         children: [
            //             {
            //             type: 'text',
            //             detail: 0,
            //             format: 0,
            //             mode: 'normal',
            //             style: '',
            //             text: 'Vui lòng đến sớm 15 phút. Tránh uống rượu bia 24 giờ trước khi điều trị.',
            //             version: 1,
            //             },
            //         ],
            //         direction: 'ltr',
            //         format: '',
            //         indent: 0,
            //         textFormat: 0,
            //         version: 1,
            //         },
            //     ],
            //     direction: 'ltr',
            //     format: '',
            //     indent: 0,
            //     version: 1,
            //     },
            // },            //             style: '',
            //             text: 'Vui lòng đến sớm 15 phút. Tránh uống rượu bia 24 giờ trước khi điều trị.',
            //             version: 1,
            //             },
            //         ],
            //         direction: 'ltr',
            //         format: '',
            //         indent: 0,
            //         textFormat: 0,
            //         version: 1,
            //         },
            //     ],
            //     direction: 'ltr',
            //     format: '',
            //     indent: 0,
            //     version: 1,
            //     },
            // },
          },
          locale: 'vi',
        });
        createdInstructions.push(pre);
      } catch (err: any) {
        console.error('Error creating Pre-Treatment for', service.id, err);
        throw err; // Re-throw to see the error in response
      }

      // Create After-Care (English first)
      try {
        const post = await payload.create({
          collection: 'instructions',
          data: {
            title: `Aftercare Guide: ${serviceNameEn}`,
            type: 'post-treatment',
            applyTo: 'service',
            active: true,
            relatedServices: [service.id],
            content: {
                root: {
                type: 'root',
                children: [
                    {
                    type: 'paragraph',
                    children: [
                        {
                        type: 'text',
                        detail: 0,
                        format: 0,
                        mode: 'normal',
                        style: '',
                        text: 'Keep the area clean and dry. Avoid direct sunlight for 48 hours.',
                        version: 1,
                        },
                    ],
                    direction: 'ltr',
                    format: '',
                    indent: 0,
                    textFormat: 0,
                    version: 1,
                    },
                ],
                direction: 'ltr',
                format: '',
                indent: 0,
                version: 1,
                },
            },
            // description: {
            //     root: {
            //     type: 'root',
            //     children: [
            //         {
            //         type: 'paragraph',
            //         children: [
            //             {
            //             type: 'text',
            //             detail: 0,
            //             format: 0,
            //             mode: 'normal',
            //             style: '',
            //             text: 'Keep the area clean and dry. Avoid direct sunlight for 48 hours.',
            //             version: 1,
            //             },
            //         ],
            //         direction: 'ltr',
            //         format: '',
            //         indent: 0,
            //         textFormat: 0,
            //         version: 1,
            //         },
            //     ],
            //     direction: 'ltr',
            //     format: '',
            //     indent: 0,
            //     version: 1,
            //     },
            // },
          },
          locale: 'en',
        });

        // Update with Vietnamese
        await payload.update({
          collection: 'instructions',
          id: post.id,
          data: {
            title: `Hướng dẫn chăm sóc sau điều trị: ${serviceNameVi}`,
            content: {
                root: {
                type: 'root',
                children: [
                    {
                    type: 'paragraph',
                    children: [
                        {
                        type: 'text',
                        detail: 0,
                        format: 0,
                        mode: 'normal',
                        style: '',
                        text: 'Giữ vùng điều trị sạch sẽ và khô ráo. Tránh ánh nắng trực tiếp trong 48 giờ.',
                        version: 1,
                        },
                    ],
                    direction: 'ltr',
                    format: '',
                    indent: 0,
                    textFormat: 0,
                    version: 1,
                    },
                ],
                direction: 'ltr',
                format: '',
                indent: 0,
                version: 1,
                },
            },
            // description: {
            //     root: {
            //     type: 'root',
            //     children: [
            //         {
            //         type: 'paragraph',
            //         children: [
            //             {
            //             type: 'text',
            //             detail: 0,
            //             format: 0,
            //             mode: 'normal',
            //             style: '',
            //             text: 'Giữ vùng điều trị sạch sẽ và khô ráo. Tránh ánh nắng trực tiếp trong 48 giờ.',
            //             version: 1,
            //             },
            //         ],
            //         direction: 'ltr',
            //         format: '',
            //         indent: 0,
            //         textFormat: 0,
            //         version: 1,
            //         },
            //     ],
            //     direction: 'ltr',
            //     format: '',
            //     indent: 0,
            //     version: 1,
            //     },
            // },
          },
          locale: 'vi',
        });
        createdInstructions.push(post);
      } catch (err: any) {
        console.error('Error creating After-Care for', service.id, err);
        throw err;
      }
    }

    return NextResponse.json({ 
      message: 'Seeding complete', 
      count: createdInstructions.length,
      instructions: createdInstructions 
    });

  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
